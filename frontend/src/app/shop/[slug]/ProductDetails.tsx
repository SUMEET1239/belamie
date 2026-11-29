"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ApiProduct } from "@/lib/api";

type CartItem = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
};

type Review = {
  _id: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  order: string | { _id: string };
};

type ReviewOrder = {
  _id: string;
  orderStatus: string;
  items: {
    product: string | { _id: string };
  }[];
};

export default function ProductDetails({ product }: { product: ApiProduct }) {
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] ?? "");

  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] ?? "");

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [message, setMessage] = useState("");
  const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "https://belamie-api.onrender.com/api"
  ).replace(/\/$/, "");

  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [reviewOrders, setReviewOrders] = useState<ReviewOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  const [reviewMessage, setReviewMessage] = useState("");

  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const images = (product.images || []).slice(0, 5);
  const variants = product.variants || [];

  // Find stock for the selected size + color.
  const selectedVariant = useMemo(
    () =>
      variants.find(
        (variant) =>
          variant.size === selectedSize && variant.color === selectedColor,
      ),
    [variants, selectedSize, selectedColor],
  );

  // Legacy products without variants use their common stock.
  const hasVariants = variants.length > 0;

  const availableStock = hasVariants
    ? (selectedVariant?.stock ?? 0)
    : (product.stock ?? 0);

  const isAvailable = availableStock > 0;

  // Stock for a size under the currently selected color.
  const getSizeStock = (size: string) => {
    if (!hasVariants) return product.stock ?? 0;

    return (
      variants.find(
        (variant) => variant.size === size && variant.color === selectedColor,
      )?.stock ?? 0
    );
  };

  // Stock for a color under the currently selected size.
  const getColorStock = (color: string) => {
    if (!hasVariants) return product.stock ?? 0;

    return (
      variants.find(
        (variant) => variant.size === selectedSize && variant.color === color,
      )?.stock ?? 0
    );
  };

  function changeSize(size: string) {
    setSelectedSize(size);
    setQuantity(1);
    setMessage("");
  }

  function changeColor(color: string) {
    setSelectedColor(color);
    setQuantity(1);
    setMessage("");
  }

  function addToCart() {
    setMessage("");

    if (product.sizes?.length && !selectedSize) {
      setMessage("Please select a size.");
      return;
    }

    if (product.colors?.length && !selectedColor) {
      setMessage("Please select a color.");
      return;
    }

    if (availableStock <= 0) {
      setMessage("Sorry, this size and color combination is out of stock.");
      return;
    }

    if (quantity > availableStock) {
      setMessage(`Only ${availableStock} pieces are available.`);
      setQuantity(Math.max(1, availableStock));
      return;
    }

    const cartItem: CartItem = {
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: images[0] ?? "",
      size: selectedSize,
      color: selectedColor,
      quantity,
    };

    try {
      const existingCart = JSON.parse(
        localStorage.getItem("bealme-cart") || "[]",
      );

      if (!Array.isArray(existingCart)) {
        throw new Error("Invalid cart data");
      }

      const existingIndex = existingCart.findIndex(
        (item: CartItem) =>
          item.productId === cartItem.productId &&
          item.size === cartItem.size &&
          item.color === cartItem.color,
      );

      const existingQuantity =
        existingIndex >= 0
          ? Number(existingCart[existingIndex].quantity || 0)
          : 0;

      if (existingQuantity + quantity > availableStock) {
        setMessage(
          `You already have ${existingQuantity} in your cart. Only ${availableStock} pieces are available in total.`,
        );
        return;
      }

      if (existingIndex >= 0) {
        existingCart[existingIndex].quantity = existingQuantity + quantity;
      } else {
        existingCart.push(cartItem);
      }

      localStorage.setItem("bealme-cart", JSON.stringify(existingCart));

      window.dispatchEvent(new Event("cart-updated"));

      setMessage("Added to cart successfully!");
    } catch {
      setMessage("Could not update your cart. Please try again.");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      try {
        const response = await fetch(`${API_URL}/reviews/${product._id}`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load reviews.");
        }

        if (!cancelled) {
          setReviews(data.reviews || []);
          setAverageRating(data.averageRating || 0);
          setTotalReviews(data.totalReviews || 0);
        }
      } catch (error) {
        console.error("Reviews fetch error:", error);
      }
    }

    async function loadEligibleOrders() {
      const token = localStorage.getItem("bealme-user-token");

      if (!token) {
        if (!cancelled) setIsLoggedIn(false);
        return;
      }

      if (!cancelled) setIsLoggedIn(true);

      try {
        const response = await fetch(`${API_URL}/orders/my-orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load orders.");
        }

        const orders: ReviewOrder[] = Array.isArray(data)
          ? data
          : data.orders || data.data || [];

        const eligibleOrders = orders.filter((order) => {
          const isDelivered = order.orderStatus === "delivered";

          const containsProduct = order.items?.some((item) => {
            const purchasedProduct =
              typeof item.product === "string"
                ? item.product
                : item.product?._id;

            return purchasedProduct === product._id;
          });

          return isDelivered && containsProduct;
        });

        if (!cancelled) {
          setReviewOrders(eligibleOrders);

          if (eligibleOrders.length > 0) {
            setSelectedOrderId(eligibleOrders[0]._id);
          }
        }
      } catch (error) {
        console.error("Eligible orders fetch error:", error);
      }
    }

    loadReviews();
    loadEligibleOrders();

    return () => {
      cancelled = true;
    };
  }, [API_URL, product._id]);

  async function submitReview() {
    setReviewMessage("");

    if (!isLoggedIn) {
      setReviewMessage("Please login to submit a review.");
      return;
    }

    if (!selectedOrderId) {
      setReviewMessage("You need a delivered order to review this product.");
      return;
    }

    if (!reviewTitle.trim() || !reviewComment.trim()) {
      setReviewMessage("Please enter a review title and comment.");
      return;
    }

    const token = localStorage.getItem("bealme-user-token");

    if (!token) {
      setReviewMessage("Please login again to continue.");
      return;
    }

    setReviewSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product._id,
          orderId: selectedOrderId,
          rating: reviewRating,
          title: reviewTitle.trim(),
          comment: reviewComment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit review.");
      }

      setReviewMessage("Your review has been published successfully!");
      setReviewTitle("");
      setReviewComment("");
      setReviewRating(5);

      // Refresh the public reviews list.
      const reviewsResponse = await fetch(`${API_URL}/reviews/${product._id}`);

      const reviewsData = await reviewsResponse.json();

      if (reviewsResponse.ok) {
        setReviews(reviewsData.reviews || []);
        setAverageRating(reviewsData.averageRating || 0);
        setTotalReviews(reviewsData.totalReviews || 0);
      }
    } catch (error) {
      setReviewMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fcf9f6] px-4 py-8 text-[#382a2b] sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/shop"
          className="group mb-8 inline-flex items-center gap-1 text-sm text-[#7d5158] transition-colors duration-300 hover:text-[#684149]"
        >
          <span className="transition-transform duration-300 ease-out group-hover:-translate-x-1">
            ←
          </span>
          Back to shop
        </Link>

        <div className="grid gap-10 md:grid-cols-2 md:gap-14">
          {/* Product Images */}
          <div>
            {/* Main Product Image */}
            <div className="relative w-full aspect-[3/4] overflow-hidden bg-white">
              {images.length > 0 ? (
                <Image
                  src={images[selectedImage]}
                  alt={`${product.name} - Image ${selectedImage + 1}`}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-contain"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#806d63]">
                  Image coming soon
                </div>
              )}
            </div>

            {/* Product Image Thumbnails */}
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`relative aspect-square overflow-hidden border-2 bg-[#f0e3d8] ${
                      selectedImage === index
                        ? "border-[#7d5158]"
                        : "border-transparent"
                    }`}
                    aria-label={`View product image ${index + 1}`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      fill
                      unoptimized
                      sizes="100px"
                      className="object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#806d63]">
              {product.category}
            </p>

            <h1 className="text-3xl font-medium sm:text-4xl">{product.name}</h1>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-xl">
                ₹{product.price.toLocaleString("en-IN")}
              </span>

              {product.compareAtPrice != null &&
                product.compareAtPrice > product.price && (
                  <>
                    <span className="text-sm text-[#9b8980] line-through">
                      ₹{product.compareAtPrice.toLocaleString("en-IN")}
                    </span>

                    <span className="text-sm text-[#6d263f]">
                      {Math.round(
                        ((product.compareAtPrice - product.price) /
                          product.compareAtPrice) *
                          100,
                      )}
                      % OFF
                    </span>
                  </>
                )}
            </div>

            <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[#806d63]">
              {product.description || "Made for your everyday comfort."}
            </p>

            {/* Size Selection */}
            {product.sizes?.length > 0 && (
              <div className="mt-7">
                <p className="mb-3 text-sm font-medium">
                  Select size: {selectedSize}
                </p>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const stock = getSizeStock(size);
                    const unavailable = hasVariants && stock <= 0;

                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={unavailable}
                        onClick={() => changeSize(size)}
                        className={`min-w-14 border px-3 py-3 text-sm ${
                          selectedSize === size
                            ? "border-[#7d5158] bg-[#7d5158] text-white"
                            : "border-[#dfd1c8] hover:border-[#6d263f]"
                        } disabled:cursor-not-allowed disabled:opacity-40`}
                      >
                        <span>{size}</span>

                        {hasVariants && (
                          <span className="block text-[10px] mt-1">
                            {stock > 0 ? `${stock} left` : "Sold out"}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {product.colors?.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-medium">
                  Color: {selectedColor}
                </p>

                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const stock = getColorStock(color);
                    const unavailable = hasVariants && stock <= 0;

                    return (
                      <button
                        key={color}
                        type="button"
                        disabled={unavailable}
                        onClick={() => changeColor(color)}
                        className={`border px-4 py-2 text-sm ${
                          selectedColor === color
                            ? "border-[#7d5158] bg-[#7d5158] text-white"
                            : "border-[#dfd1c8] hover:border-[#6d263f]"
                        } disabled:cursor-not-allowed disabled:opacity-40`}
                      >
                        {color}
                        {hasVariants && (
                          <span className="ml-2 text-xs">({stock})</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected Variant Stock */}
            <div className="mt-7">
              {isAvailable ? (
                <div className="flex items-center gap-2 text-sm text-green-700">
                  <span className="h-2 w-2 rounded-full bg-green-600" />
                  {availableStock} pieces available
                </div>
              ) : (
                <p className="text-sm text-red-700">Currently out of stock</p>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            <div className="mt-4 flex items-center gap-4">
              <div className="flex items-center border border-[#7d5158]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!isAvailable || quantity <= 1}
                  className="px-4 py-3 disabled:opacity-40"
                >
                  −
                </button>

                <span className="min-w-8 text-center text-sm">{quantity}</span>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity((q) => Math.min(availableStock, q + 1))
                  }
                  disabled={!isAvailable || quantity >= availableStock}
                  className="px-4 py-3 disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={addToCart}
                disabled={!isAvailable}
                className="flex-1 bg-[#7d5158] px-5 py-4 text-sm text-white transition-colors duration-300 hover:bg-[#684149] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAvailable ? "Add to Cart" : "Sold Out"}
              </button>
            </div>

            {message && (
              <p role="status" className="mt-4 text-sm text-[#6d263f]">
                {message}
              </p>
            )}

            <p className="mt-5 text-xs leading-6 text-[#806d63]">
              Designed for comfort. Please check your selected size and color
              before adding this item to your cart.
            </p>
          </div>
        </div>
        {/* Customer Reviews */}
        <section className="mt-20 border-t border-[#eadbd5] pt-12">
          <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
            {/* Rating Summary */}
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#806d63]">
                Customer Love
              </p>

              <h2 className="mt-3 text-3xl font-medium">Customer Reviews</h2>

              <div className="mt-5 flex items-center gap-3">
                <span className="text-4xl font-medium">
                  {averageRating.toFixed(1)}
                </span>

                <div>
                  <div className="text-lg tracking-wider text-[#b77b45]">
                    {"★".repeat(Math.round(averageRating))}
                    {"☆".repeat(5 - Math.round(averageRating))}
                  </div>

                  <p className="text-sm text-[#806d63]">
                    Based on {totalReviews}{" "}
                    {totalReviews === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>
            </div>

            {/* Review Form */}
            <div className="bg-white p-6 sm:p-8">
              <h3 className="text-xl font-medium">Share your experience</h3>

              {!isLoggedIn ? (
                <p className="mt-4 text-sm text-[#806d63]">
                  Please{" "}
                  <Link
                    href="/login"
                    className="font-medium text-[#6d263f] underline"
                  >
                    login
                  </Link>{" "}
                  to write a review.
                </p>
              ) : reviewOrders.length === 0 ? (
                <p className="mt-4 text-sm leading-7 text-[#806d63]">
                  Only customers with a delivered order containing this product
                  can write a review.
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  {reviewOrders.length > 1 && (
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Select delivered order
                      </label>

                      <select
                        value={selectedOrderId}
                        onChange={(e) => setSelectedOrderId(e.target.value)}
                        className="w-full border border-[#dfd1c8] bg-white px-4 py-3 text-sm outline-none focus:border-[#6d263f]"
                      >
                        {reviewOrders.map((order) => (
                          <option key={order._id} value={order._id}>
                            Order #{order._id.slice(-6).toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Your rating
                    </label>

                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} out of 5`}
                          className={`text-3xl ${
                            star <= reviewRating
                              ? "text-[#b77b45]"
                              : "text-[#dfd1c8]"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Review title
                    </label>

                    <input
                      type="text"
                      maxLength={100}
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="How was your experience?"
                      className="w-full border border-[#dfd1c8] px-4 py-3 text-sm outline-none focus:border-[#6d263f]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Your review
                    </label>

                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Tell us what you loved about this product..."
                      className="w-full resize-none border border-[#dfd1c8] px-4 py-3 text-sm outline-none focus:border-[#6d263f]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={submitReview}
                    disabled={reviewSubmitting}
                    className="w-full bg-[#6d263f] px-6 py-4 text-sm text-white transition hover:bg-[#542033] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewSubmitting ? "Publishing..." : "Submit Review"}
                  </button>

                  {reviewMessage && (
                    <p role="status" className="text-sm text-[#6d263f]">
                      {reviewMessage}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Published Reviews */}
          <div className="mt-12">
            <h3 className="mb-6 text-xl font-medium">What our customers say</h3>

            {reviews.length === 0 ? (
              <p className="text-sm text-[#806d63]">
                No reviews yet. Be the first to share your experience!
              </p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="border border-[#eadbd5] bg-white p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-lg tracking-wider text-[#b77b45]">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </div>

                      {review.verifiedPurchase && (
                        <span className="text-xs text-green-700">
                          ✓ Verified Purchase
                        </span>
                      )}
                    </div>

                    <h4 className="mt-4 font-medium">{review.title}</h4>

                    <p className="mt-2 text-sm leading-7 text-[#806d63]">
                      {review.comment}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#eadbd5] pt-4">
                      <p className="text-sm font-medium">
                        {review.customerName}
                      </p>

                      <p className="text-xs text-[#9b8980]">
                        {new Date(review.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
