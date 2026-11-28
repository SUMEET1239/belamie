const express = require("express");
const Product = require("../models/Product");
const protectAdmin = require("../middleware/adminAuth");
const upload = require("../middleware/upload");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const router = express.Router();

// Helpers
const parseArray = (value) => {
  if (value === undefined || value === null || value === "") return [];
  return Array.isArray(value) ? value : JSON.parse(value);
};

const prepareVariants = (value) => {
  const variants = parseArray(value);

  if (!Array.isArray(variants)) {
    throw new Error("Variants must be an array");
  }

  for (const variant of variants) {
    const stock = Number(variant.stock);

    if (
      !variant.size ||
      !variant.color ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      throw new Error("Invalid size, color or variant stock");
    }

    variant.stock = stock;
  }

  return variants;
};

const uploadImages = async (files = []) => {
  const images = [];

  for (const file of files) {
    const uploaded = await uploadToCloudinary(file.buffer);
    images.push(uploaded.url);
  }

  return images;
};

// Public: GET all active products
router.get("/", async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const filter = { active: true };

    if (category) filter.category = category.toLowerCase();
    if (featured === "true") filter.featured = true;

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
});

// Admin: get all products
router.get("/manage", protectAdmin, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch admin products",
    });
  }
});

// Public: GET one active product by slug
router.get("/:slug", async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug.toLowerCase(),
      active: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
});

// Admin: create product
router.post("/", protectAdmin, upload.array("images", 5), async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      category,
      price,
      compareAtPrice,
      sizes,
      colors,
      stock,
      featured,
      variants: variantsInput,
    } = req.body;

    if (!name || !slug || !description || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, slug, description, category and price are required",
      });
    }

    const existing = await Product.findOne({
      slug: slug.toLowerCase().trim(),
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This product slug already exists",
      });
    }

    const parsedVariants = prepareVariants(variantsInput);

    const totalStock =
      parsedVariants.length > 0
        ? parsedVariants.reduce((total, variant) => total + variant.stock, 0)
        : Number(stock || 0);

    if (!Number.isSafeInteger(totalStock) || totalStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product stock",
      });
    }

    const images = await uploadImages(req.files);

    const product = await Product.create({
      name: name.trim(),
      slug: slug.toLowerCase().trim(),
      description,
      category: category.toLowerCase(),
      price: Number(price),
      compareAtPrice:
        compareAtPrice === "" || compareAtPrice === undefined
          ? null
          : Number(compareAtPrice),
      sizes: parseArray(sizes),
      colors: parseArray(colors),
      stock: totalStock,
      featured: featured === "true" || featured === true,
      variants: parsedVariants,
      images,
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create product",
    });
  }
});

// Admin: update product
router.put(
  "/:id",
  protectAdmin,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const product = await Product.findById(req.params.id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      const updates = { ...req.body };

      // Protect internal fields
      delete updates._id;
      delete updates.__v;
      delete updates.createdAt;
      delete updates.updatedAt;

      if (updates.slug) {
        updates.slug = updates.slug.toLowerCase().trim();

        const existing = await Product.findOne({
          slug: updates.slug,
          _id: { $ne: product._id },
        });

        if (existing) {
          return res.status(409).json({
            success: false,
            message: "This product slug already exists",
          });
        }
      }

      if (updates.price !== undefined) {
        updates.price = Number(updates.price);
      }

      if (updates.compareAtPrice !== undefined) {
        updates.compareAtPrice =
          updates.compareAtPrice === "" ? null : Number(updates.compareAtPrice);
      }

      for (const field of ["sizes", "colors"]) {
        if (updates[field] !== undefined) {
          updates[field] = parseArray(updates[field]);
        }
      }

      if (updates.variants !== undefined) {
        updates.variants = prepareVariants(updates.variants);

        updates.stock = updates.variants.reduce(
          (total, variant) => total + variant.stock,
          0,
        );
      } else if (updates.stock !== undefined) {
        updates.stock = Number(updates.stock);
      }

      for (const field of ["featured", "active"]) {
        if (updates[field] !== undefined) {
          updates[field] = updates[field] === true || updates[field] === "true";
        }
      }

      // Upload newly selected images and append them
      if (req.files && req.files.length > 0) {
        if (product.images.length + req.files.length > 5) {
          return res.status(400).json({
            success: false,
            message: "A product can have a maximum of 5 images",
          });
        }

        const newImages = await uploadImages(req.files);
        product.images = [...product.images, ...newImages];
      }

      Object.assign(product, updates);

      await product.save();

      res.json({ success: true, product });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to update product",
      });
    }
  },
);

// Admin: delete product
router.delete("/:id", protectAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to delete product",
    });
  }
});

module.exports = router;
