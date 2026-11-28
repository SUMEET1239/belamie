"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import type { ApiProduct } from "@/lib/api";

const WISHLIST_KEY = "belamie-wishlist";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<ApiProduct[]>([]);
  const [loaded, setLoaded] = useState(false);

  const loadWishlist = useCallback(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");

      const validProducts = Array.isArray(saved)
        ? saved.filter(
            (item): item is ApiProduct =>
              item &&
              typeof item._id === "string" &&
              typeof item.name === "string",
          )
        : [];

      setWishlist(validProducts);
    } catch (error) {
      console.error("Wishlist loading error:", error);
      setWishlist([]);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    loadWishlist();

    window.addEventListener("wishlist-updated", loadWishlist);

    return () => {
      window.removeEventListener("wishlist-updated", loadWishlist);
    };
  }, [loadWishlist]);

  function removeFromWishlist(productId: string) {
    const updated = wishlist.filter((product) => product._id !== productId);

    localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));

    setWishlist(updated);

    window.dispatchEvent(new Event("wishlist-updated"));
  }

  return (
    <main className="min-h-screen bg-[#fffdfb]">
      {/* Hero */}
      <section className="bg-[#f8e9e9] px-5 py-14 text-center sm:py-20">
        <div className="flex justify-center">
          <Heart size={30} strokeWidth={1.4} color="#a65d67" />
        </div>

        <p className="mt-4 text-[10px] font-semibold tracking-[0.3em] text-[#c9232c]">
          YOUR PERSONAL COLLECTION
        </p>

        <h1 className="mt-3 font-serif text-4xl text-[#68464b] sm:text-6xl">
          My Wishlist
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#806b67]">
          Your favourite essentials, all in one place. Save the pieces you love
          and come back anytime.
        </p>
      </section>

      {/* Wishlist Products */}
      <section className="container-width px-4 py-12 sm:py-16">
        {!loaded ? (
          <div className="py-20 text-center text-sm text-[#806b67]">
            Loading your wishlist...
          </div>
        ) : wishlist.length === 0 ? (
          /* Empty Wishlist */
          <div className="mx-auto max-w-lg py-16 text-center sm:py-24">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f8e9e9]">
              <Heart size={34} strokeWidth={1.3} color="#a65d67" />
            </div>

            <h2 className="mt-7 font-serif text-3xl text-[#68464b]">
              Your wishlist is waiting
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#806b67]">
              You haven't saved anything yet. Explore our collection and add
              your favourite essentials here.
            </p>

            <Link
              href="/shop"
              className="mt-8 inline-flex items-center gap-3 bg-[#68464b] px-8 py-4 text-xs tracking-[0.15em] text-white transition hover:bg-[#c9232c]"
            >
              EXPLORE COLLECTION
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            {/* Wishlist Header */}
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl text-[#68464b]">
                  Your Saved Pieces
                </h2>

                <p className="mt-2 text-xs text-[#806b67]">
                  {wishlist.length}{" "}
                  {wishlist.length === 1 ? "product" : "products"} saved
                </p>
              </div>

              <Link
                href="/shop"
                className="flex items-center gap-2 text-xs font-medium text-[#a65d67] transition hover:text-[#68464b]"
              >
                Continue Shopping
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
              {wishlist.map((product) => (
                <article key={product._id} className="group min-w-0">
                  {/* Product Image */}
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#f8e9e9]">
                    <Link
                      href={`/shop/${product.slug}`}
                      className="block h-full w-full"
                    >
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-[#a65d67]">
                          Belamie
                        </div>
                      )}
                    </Link>

                    {/* Remove Heart */}
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product._id)}
                      aria-label="Remove from wishlist"
                      className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#ead7d5] bg-white shadow-md transition hover:scale-110"
                    >
                      <Heart size={21} color="#c9232c" fill="#c9232c" />
                    </button>

                    {product.featured && (
                      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[9px] font-semibold tracking-wider text-[#68464b]">
                        BESTSELLER
                      </span>
                    )}
                  </div>

                  {/* Product Details */}
                  <Link href={`/shop/${product.slug}`} className="block">
                    <div className="pt-4">
                      <p className="text-[10px] uppercase tracking-wider text-[#a65d67]">
                        {product.category}
                      </p>

                      <h3 className="mt-1 text-sm font-medium text-[#68464b] transition group-hover:text-[#c9232c]">
                        {product.name}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#68464b]">
                          {formatPrice(product.price)}
                        </span>

                        {product.compareAtPrice &&
                          product.compareAtPrice > product.price && (
                            <span className="text-xs text-gray-400 line-through">
                              {formatPrice(product.compareAtPrice)}
                            </span>
                          )}
                      </div>
                    </div>
                  </Link>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(product._id)}
                    className="mt-4 w-full border border-[#ead7d5] py-3 text-[10px] font-medium tracking-[0.12em] text-[#68464b] transition hover:border-[#68464b] hover:bg-[#68464b] hover:text-white"
                  >
                    REMOVE FROM WISHLIST
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
