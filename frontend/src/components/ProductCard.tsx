"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/lib/products";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

const WISHLIST_KEY = "belamie-wishlist";

export default function ProductCard({ product }: { product: Product }) {
  const [liked, setLiked] = useState(false);
  const [added, setAdded] = useState(false);

  // Check existing wishlist
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");

      setLiked(
        Array.isArray(saved) &&
          saved.some((item: Product) => item.id === product.id),
      );
    } catch {
      setLiked(false);
    }
  }, [product.id]);

  // Add or remove wishlist item
  function toggleWishlist() {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");

      const wishlist: Product[] = Array.isArray(saved) ? saved : [];

      const alreadyExists = wishlist.some((item) => item.id === product.id);

      const updatedWishlist = alreadyExists
        ? wishlist.filter((item) => item.id !== product.id)
        : [...wishlist, product];

      localStorage.setItem(WISHLIST_KEY, JSON.stringify(updatedWishlist));

      setLiked(!alreadyExists);

      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error) {
      console.error("Wishlist error:", error);
    }
  }

  return (
    <article className="product-card group min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f5efeb]">
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 280px"
          className="product-image object-cover"
        />

        {product.badge && (
          <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[9px] tracking-[0.12em] sm:left-3 sm:top-3">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={liked}
          onClick={toggleWishlist}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D8CDC7] bg-white shadow-md transition hover:scale-110"
        >
          <Heart
            size={21}
            strokeWidth={2}
            fill={liked ? "#a65d67" : "none"}
            color={liked ? "#a65d67" : "#292321"}
          />
        </button>

        <button
          type="button"
          onClick={() => setAdded(true)}
          className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-2 bg-white/95 py-3 text-[10px] tracking-[0.12em] transition hover:bg-[#302724] hover:text-white sm:inset-x-3 sm:bottom-3 sm:text-xs"
        >
          <ShoppingBag size={15} />
          {added ? "ADDED (DEMO)" : "ADD TO BAG"}
        </button>
      </div>

      <div className="pt-3">
        <p className="text-[9px] uppercase tracking-[0.16em] text-[#927d73]">
          {product.category}
        </p>

        <h3 className="mt-1 text-xs font-medium leading-5 sm:text-sm">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium">{formatPrice(product.price)}</span>

          {product.originalPrice && (
            <span className="text-[#a89a93] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1 text-[10px] text-[#927d73]">
          <Star size={12} fill="#c58b57" color="#c58b57" />
          <span>{product.rating}</span>
          <span>· Customer rating (demo)</span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {product.colors.map((color) => (
            <span
              key={color}
              title={color}
              className="h-4 w-4 rounded-full border border-black/10"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
