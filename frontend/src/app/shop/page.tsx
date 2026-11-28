"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, Heart } from "lucide-react";
import { getProducts, type ApiProduct } from "@/lib/api";

const categories = [
  "All Products",
  "T-shirt Bras",
  "Hipster Panties",
  "Period Panties",
  "Women's Boxers",
  "Sleepwear",
];

function matchesCategory(product: ApiProduct, selected: string) {
  if (selected === "All Products") return true;

  const name = product.name.toLowerCase();
  const category = product.category.toLowerCase();
  const value = `${name} ${category}`;

  switch (selected) {
    case "T-shirt Bras":
      return value.includes("bra");

    case "Hipster Panties":
      return value.includes("hipster");

    case "Period Panties":
      return value.includes("period");

    case "Women's Boxers":
      return value.includes("boxer");

    case "Sleepwear":
      return value.includes("sleepwear");

    default:
      return true;
  }
}

export default function ShopPage() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All Products");

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("belamie-wishlist") || "[]",
      );

      if (Array.isArray(saved)) {
        setWishlist(
          saved.map((item: any) => item._id || item.id).filter(Boolean),
        );
      }
    } catch {
      setWishlist([]);
    }
  }, []);

  function toggleWishlist(product: ApiProduct) {
    try {
      const saved = JSON.parse(
        localStorage.getItem("belamie-wishlist") || "[]",
      );

      const current: ApiProduct[] = Array.isArray(saved) ? saved : [];

      const exists = current.some((item) => item._id === product._id);

      const updated = exists
        ? current.filter((item) => item._id !== product._id)
        : [...current, product];

      localStorage.setItem("belamie-wishlist", JSON.stringify(updated));

      setWishlist(updated.map((item) => item._id));

      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error) {
      console.error("Wishlist error:", error);
    }
  }
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("belamie-wishlist") || "[]",
      );

      if (Array.isArray(saved)) {
        setWishlist(saved.map((item: ApiProduct) => item._id).filter(Boolean));
      }
    } catch {
      setWishlist([]);
    }
  }, []);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        console.error("Products loading error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSelectedCategory = matchesCategory(
        product,
        selectedCategory,
      );

      const searchValue = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(searchValue) ||
        product.category.toLowerCase().includes(searchValue);

      return matchesSelectedCategory && matchesSearch;
    });

    if (sort === "low-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high-low") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "featured") {
      result.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return result;
  }, [products, selectedCategory, search, sort]);

  return (
    <main className="min-h-screen bg-[#fffdfb]">
      {/* Shop Hero */}
      <section className="bg-[#f8e9e9] px-5 py-14 text-center sm:py-20">
        <p className="text-[10px] font-semibold tracking-[0.3em] text-[#c9232c]">
          THE BELAMIE COLLECTION
        </p>

        <h1 className="mt-4 font-serif text-4xl text-[#68464b] sm:text-6xl">
          Shop All
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#806b67]">
          Discover everyday comfort with thoughtfully designed essentials made
          to care for you.
        </p>
      </section>

      {/* Shop Products */}
      <section className="container-width px-4 py-12 sm:py-16">
        {/* Search and Sort */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#806b67]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your essentials..."
              className="w-full rounded-full border border-[#ead7d5] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#c9232c]"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal size={17} className="text-[#806b67]" />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-[#ead7d5] bg-white px-4 py-3 text-xs text-[#68464b] outline-none"
            >
              <option value="featured">Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-10 flex gap-3 overflow-x-auto pb-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-xs transition ${
                selectedCategory === category
                  ? "border-[#68464b] bg-[#68464b] text-white"
                  : "border-[#ead7d5] bg-white text-[#68464b] hover:border-[#68464b]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Product Count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-[#806b67]">
            Showing {filteredProducts.length} products
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[3/4] rounded-xl bg-[#f4e8e6]" />
                <div className="mt-4 h-3 w-2/3 rounded bg-[#f4e8e6]" />
                <div className="mt-3 h-3 w-1/3 rounded bg-[#f4e8e6]" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-20 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-[#68464b] px-6 py-3 text-xs text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlist.includes(product._id);

              return (
                <div key={product._id} className="group min-w-0">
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

                    {product.featured && (
                      <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1.5 text-[9px] font-semibold tracking-wider text-[#68464b]">
                        BESTSELLER
                      </span>
                    )}

                    {/* Wishlist Heart */}
                    <button
                      type="button"
                      aria-label={
                        isWishlisted
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      aria-pressed={isWishlisted}
                      onClick={() => toggleWishlist(product)}
                      className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#ead7d5] bg-white shadow-lg"
                    >
                      <Heart
                        size={22}
                        strokeWidth={2}
                        color={isWishlisted ? "#c9232c" : "#68464b"}
                        fill={isWishlisted ? "#c9232c" : "none"}
                      />
                    </button>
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
                          ₹{product.price}
                        </span>

                        {product.compareAtPrice &&
                          product.compareAtPrice > product.price && (
                            <span className="text-xs text-gray-400 line-through">
                              ₹{product.compareAtPrice}
                            </span>
                          )}
                      </div>

                      {product.colors?.length > 0 && (
                        <p className="mt-2 text-[10px] text-[#806b67]">
                          {product.colors.length} colours available
                        </p>
                      )}
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="py-24 text-center">
            <h3 className="font-serif text-2xl text-[#68464b]">
              No products found
            </h3>

            <p className="mt-3 text-sm text-[#806b67]">
              Try another category or search something else.
            </p>

            <button
              onClick={() => {
                setSelectedCategory("All Products");
                setSearch("");
              }}
              className="mt-6 rounded-full bg-[#68464b] px-6 py-3 text-xs text-white"
            >
              View All Products
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
