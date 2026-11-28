const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const adminAuth = require("../middleware/adminAuth");
const Product = require("../models/Product");
const Order = require("../models/Order");
const optionalUserAuth = require("../middleware/optionalUserAuth");

const router = express.Router();
const Razorpay = require("razorpay");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Place a Cash on Delivery order
router.post("/", optionalUserAuth, async (req, res) => {
  try {
    const { customer, shippingAddress, items, paymentMethod } = req.body;

    // Validate customer and delivery details
    if (
      !customer?.fullName?.trim() ||
      !/^[6-9]\d{9}$/.test(customer?.phone || "") ||
      !shippingAddress?.address?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.state?.trim() ||
      !/^\d{6}$/.test(shippingAddress?.pincode || "")
    ) {
      return res.status(400).json({
        message: "Please provide valid customer and delivery details.",
      });
    }

    // Validate email if provided
    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    // Only COD is currently supported
    if (paymentMethod !== "cod") {
      return res.status(400).json({
        message: "Only Cash on Delivery is currently supported.",
      });
    }

    // Validate cart
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({
        message: "Your cart is empty or contains too many items.",
      });
    }

    const quantitiesByProduct = new Map();

    for (const item of items) {
      if (
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20 ||
        typeof item.size !== "string" ||
        typeof item.color !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid cart item.",
        });
      }

      const key = item.productId;

      quantitiesByProduct.set(
        key,
        (quantitiesByProduct.get(key) || 0) + item.quantity,
      );
    }

    // Fetch products from MongoDB
    const productIds = [...quantitiesByProduct.keys()];

    const products = await Product.find({
      _id: { $in: productIds },
      active: true,
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        message: "One or more products are unavailable.",
      });
    }

    const orderItems = [];

    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.productId);

      if (!product) {
        return res.status(400).json({
          message: "Product not found.",
        });
      }

      // Check available stock
      const totalRequested = quantitiesByProduct.get(item.productId);

      if (product.stock < totalRequested) {
        return res.status(400).json({
          message: `${product.name} does not have enough stock.`,
        });
      }

      // Validate selected size and color
      if (
        (product.sizes?.length && !product.sizes.includes(item.size)) ||
        (product.colors?.length && !product.colors.includes(item.color))
      ) {
        return res.status(400).json({
          message: `Invalid size or color for ${product.name}.`,
        });
      }

      // Use trusted product details from the database
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      });
    }

    // Calculate total on the server
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    // Create order
    const order = await Order.create({
      orderNumber: `BEA-${crypto.randomBytes(5).toString("hex").toUpperCase()}`,

      user: req.user?._id || null,
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone,
        email: customer.email?.trim() || "",
      },

      shippingAddress: {
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        pincode: shippingAddress.pincode,
      },

      items: orderItems,
      subtotal,
      shippingFee: 0,
      totalAmount: subtotal,
      paymentMethod: "cod",
      paymentStatus: "pending",
      orderStatus: "placed",
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        orderStatus: order.orderStatus,
        paymentMethod: order.paymentMethod,
      },
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      message: "Unable to place your order. Please try again.",
    });
  }
});

// CREATE RAZORPAY ORDER
router.post("/razorpay/create", optionalUserAuth, async (req, res) => {
  try {
    const { customer, shippingAddress, items } = req.body;

    // Validate customer and delivery details
    if (
      !customer?.fullName?.trim() ||
      !/^[6-9]\d{9}$/.test(customer?.phone || "") ||
      !shippingAddress?.address?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.state?.trim() ||
      !/^\d{6}$/.test(shippingAddress?.pincode || "")
    ) {
      return res.status(400).json({
        message: "Please provide valid customer and delivery details.",
      });
    }

    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({
        message: "Your cart is empty or contains too many items.",
      });
    }

    // Validate cart and calculate quantities
    const quantitiesByProduct = new Map();
    const quantitiesByVariant = new Map();

    for (const item of items) {
      if (
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20 ||
        typeof item.size !== "string" ||
        typeof item.color !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid cart item.",
        });
      }

      quantitiesByProduct.set(
        item.productId,
        (quantitiesByProduct.get(item.productId) || 0) + item.quantity,
      );

      const variantKey = `${item.productId}_${item.size}_${item.color}`;

      quantitiesByVariant.set(
        variantKey,
        (quantitiesByVariant.get(variantKey) || 0) + item.quantity,
      );
    }

    const products = await Product.find({
      _id: { $in: [...quantitiesByProduct.keys()] },
      active: true,
    });

    if (products.length !== quantitiesByProduct.size) {
      return res.status(400).json({
        message: "One or more products are unavailable.",
      });
    }

    const orderItems = [];

    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.productId);

      if (!product) {
        return res.status(400).json({
          message: "Product not found.",
        });
      }

      if (product.stock < quantitiesByProduct.get(item.productId)) {
        return res.status(400).json({
          message: `${product.name} does not have enough stock.`,
        });
      }

      if (
        (product.sizes?.length && !product.sizes.includes(item.size)) ||
        (product.colors?.length && !product.colors.includes(item.color))
      ) {
        return res.status(400).json({
          message: `Invalid size or color for ${product.name}.`,
        });
      }

      // Validate exact size + color variant
      if (product.variants?.length) {
        const variant = product.variants.find(
          (v) => v.size === item.size && v.color === item.color,
        );

        const variantKey = `${item.productId}_${item.size}_${item.color}`;
        const requestedQuantity = quantitiesByVariant.get(variantKey);

        if (!variant || variant.stock < requestedQuantity) {
          return res.status(400).json({
            message: `${product.name} (${item.size}, ${item.color}) is out of stock.`,
          });
        }
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      });
    }

    // Calculate amount using trusted database prices
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const amountInPaise = Math.round(subtotal * 100);

    if (!Number.isSafeInteger(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({
        message: "Order amount must be at least ₹1.",
      });
    }

    // Create Razorpay order
    const orderNumber = `BEA-${crypto
      .randomBytes(5)
      .toString("hex")
      .toUpperCase()}`;

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: orderNumber,
    });

    // Save pending order in MongoDB
    const order = await Order.create({
      orderNumber,
      user: req.user?._id || null,

      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone,
        email: customer.email?.trim() || "",
      },

      shippingAddress: {
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        pincode: shippingAddress.pincode,
      },

      items: orderItems,
      subtotal,
      shippingFee: 0,
      totalAmount: subtotal,

      paymentMethod: "razorpay",
      paymentStatus: "pending",
      orderStatus: "placed",

      razorpayOrderId: razorpayOrder.id,
    });

    return res.status(201).json({
      success: true,
      message: "Razorpay order created successfully.",

      keyId: process.env.RAZORPAY_KEY_ID,

      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },

      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
      },
    });
  } catch (error) {
    console.error("Razorpay create order error:", error);

    return res.status(500).json({
      message: "Unable to initialize online payment.",
    });
  }
});

// VERIFY RAZORPAY PAYMENT
router.post("/razorpay/verify", optionalUserAuth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        message: "Payment verification details are missing.",
      });
    }

    // Find pending order
    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      paymentMethod: "razorpay",
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    // Allow only the owner of this order, or guest checkout
    if (
      order.user &&
      (!req.user || order.user.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        message: "You are not authorized to verify this order.",
      });
    }

    // Idempotent response for an already verified payment
    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        order,
      });
    }

    // Verify Razorpay signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(razorpay_signature);

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        message: "Invalid payment signature.",
      });
    }

    // Fetch payment from Razorpay and confirm it is captured
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        message: "Payment is not successfully captured.",
      });
    }

    // Deduct stock only after successful payment
    const deductedItems = [];
    let stockAvailable = true;

    for (const item of order.items) {
      const product = await Product.findById(item.product);

      if (!product || !product.active) {
        stockAvailable = false;
        break;
      }

      let updatedProduct;

      if (product.variants?.length) {
        updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            active: true,
            stock: { $gte: item.quantity },
            variants: {
              $elemMatch: {
                size: item.size,
                color: item.color,
                stock: { $gte: item.quantity },
              },
            },
          },
          {
            $inc: {
              stock: -item.quantity,
              "variants.$.stock": -item.quantity,
            },
          },
          { new: true },
        );
      } else {
        updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            active: true,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          { new: true },
        );
      }

      if (!updatedProduct) {
        stockAvailable = false;
        break;
      }

      deductedItems.push(item);
    }

    // If any stock update fails, undo previous stock deductions
    if (!stockAvailable) {
      for (const item of deductedItems) {
        const product = await Product.findById(item.product);

        if (product?.variants?.length) {
          await Product.updateOne(
            {
              _id: item.product,
              variants: {
                $elemMatch: {
                  size: item.size,
                  color: item.color,
                },
              },
            },
            {
              $inc: {
                stock: item.quantity,
                "variants.$.stock": item.quantity,
              },
            },
          );
        } else {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
          );
        }
      }
    }

    // Payment is genuinely captured, so record it even if stock needs review
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paymentStatus = "paid";

    if (stockAvailable) {
      order.orderStatus = "confirmed";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: stockAvailable
        ? "Payment verified and order confirmed successfully."
        : "Payment received, but stock needs manual review. Please contact support.",
      inventoryIssue: !stockAvailable,
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        orderStatus: order.orderStatus,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    console.error("Razorpay verification error:", error);

    return res.status(500).json({
      message:
        "Unable to verify payment. Please contact support if money was deducted.",
    });
  }
});

// GET ALL ORDERS - ADMIN ONLY
router.get("/", adminAuth, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Fetch orders error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
});

// UPDATE ORDER STATUS - ADMIN ONLY
router.patch("/:id/status", adminAuth, async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;

    const allowedOrderStatuses = [
      "placed",
      "confirmed",
      "shipped",
      "delivered",
      "cancelled",
    ];

    const allowedPaymentStatuses = ["pending", "paid", "failed"];

    const updates = {};

    if (orderStatus !== undefined) {
      if (!allowedOrderStatuses.includes(orderStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
        });
      }

      updates.orderStatus = orderStatus;
    }

    if (paymentStatus !== undefined) {
      if (!allowedPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }

      updates.paymentStatus = paymentStatus;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No status provided",
      });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update order error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update order",
    });
  }
});

// CUSTOMER'S OWN ORDERS
router.get(
  "/my-orders",
  require("../middleware/userAuth"),
  async (req, res) => {
    try {
      const orders = await Order.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .lean();

      res.json({
        success: true,
        count: orders.length,
        orders,
      });
    } catch (error) {
      console.error("Customer orders error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to fetch your orders.",
      });
    }
  },
);

module.exports = router;
