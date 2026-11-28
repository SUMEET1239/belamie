const express = require("express");
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");
const userAuth = require("../middleware/userAuth");

const router = express.Router();

// POST: Submit a verified product review
router.post("/", userAuth, async (req, res) => {
  try {
    const { productId, orderId, rating, title, comment } = req.body;

    // Validate IDs
    if (
      !mongoose.isValidObjectId(productId) ||
      !mongoose.isValidObjectId(orderId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or order ID.",
      });
    }

    // Validate rating
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    // Validate review text
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 100 ||
      typeof comment !== "string" ||
      !comment.trim() ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid review title and comment.",
      });
    }

    // Verify product exists
    const product = await Product.findOne({
      _id: productId,
      active: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Verify this delivered order belongs to logged-in customer
    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      orderStatus: "delivered",
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message: "Only customers with a delivered order can review.",
      });
    }

    // Verify product was included in that order
    const purchasedItem = order.items.find(
      (item) => item.product.toString() === productId,
    );

    if (!purchasedItem) {
      return res.status(403).json({
        success: false,
        message: "This product was not included in your order.",
      });
    }

    // Prevent duplicate review for this order and product
    const existingReview = await Review.findOne({
      product: productId,
      user: req.user._id,
      order: orderId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product for this order.",
      });
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      order: orderId,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      verifiedPurchase: true,
      customerName: order.customer.fullName,
    });

    return res.status(201).json({
      success: true,
      message: "Your review has been published successfully!",
      review,
    });
  } catch (error) {
    // Handle duplicate unique-index error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product for this order.",
      });
    }

    console.error("Submit review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit review.",
    });
  }
});

// GET: Fetch reviews for a product
router.get("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const reviews = await Review.find({ product: productId })
      .populate("user", "fullName name")
      .sort({ createdAt: -1 })
      .lean();

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, review) => sum + review.rating, 0) /
              totalReviews
            ).toFixed(1),
          )
        : 0;

    return res.json({
      success: true,
      totalReviews,
      averageRating,
      reviews,
    });
  } catch (error) {
    console.error("Fetch reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product reviews.",
    });
  }
});

module.exports = router;
