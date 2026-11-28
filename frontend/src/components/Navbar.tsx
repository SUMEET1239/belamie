"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Search, Heart, ShoppingBag, UserRound, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "FAQs", href: "/faqs" },
];

type CartItem = {
  quantity?: number;
};

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const updateCartCount = () => {
      try {
        const cart: CartItem[] = JSON.parse(
          localStorage.getItem("bealme-cart") || "[]",
        );

        if (!Array.isArray(cart)) {
          setCartCount(0);
          return;
        }

        const total = cart.reduce((sum, item) => {
          const quantity = Number(item.quantity ?? 1);

          return (
            sum + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0)
          );
        }, 0);

        setCartCount(total);
      } catch {
        setCartCount(0);
      }
    };

    updateCartCount();

    window.addEventListener("cart-updated", updateCartCount);
    window.addEventListener("storage", updateCartCount);

    return () => {
      window.removeEventListener("cart-updated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
    };
  }, []);
  useEffect(() => {
    const updateWishlistCount = () => {
      try {
        const wishlist = JSON.parse(
          localStorage.getItem("belamie-wishlist") || "[]",
        );

        setWishlistCount(Array.isArray(wishlist) ? wishlist.length : 0);
      } catch {
        setWishlistCount(0);
      }
    };

    updateWishlistCount();

    window.addEventListener("wishlist-updated", updateWishlistCount);
    window.addEventListener("storage", updateWishlistCount);

    return () => {
      window.removeEventListener("wishlist-updated", updateWishlistCount);
      window.removeEventListener("storage", updateWishlistCount);
    };
  }, []);

  function submitSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const value = query.trim();

    if (value) {
      window.location.href = `/shop?q=${encodeURIComponent(value)}`;
    }
  }

  return (
    <>
      <div className="bg-[#7d5158] px-4 py-2 text-center text-[10px] tracking-[0.16em] text-white sm:text-xs">
        MAKE YOUR EVERY WEAR A SKINCARE — FREE SHIPPING ON SELECT ORDERS
      </div>
      <header className="sticky top-0 z-50 border-b border-[#ead5d5] bg-[#f8e9e9] shadow-sm">
        <div className="container-width flex h-[76px] items-center justify-between gap-5">
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-full p-2 lg:hidden"
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <Link href="/" className="inline-flex items-center">
            <span
              className="text-[38px] sm:text-[44px] leading-none tracking-wide"
              style={{
                fontFamily: "Remachine, cursive",
                color: "#ffc6c6",
              }}
            >
              Belamie
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs transition hover:text-[#a65d67]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-3">
            {searchOpen && (
              <form
                onSubmit={submitSearch}
                className="absolute left-4 right-4 top-[82px] flex rounded-full border border-[#e7dcd6] bg-white p-2 shadow-lg sm:left-auto sm:right-24 sm:w-72"
              >
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                  autoFocus
                />

                <button
                  type="submit"
                  aria-label="Submit search"
                  className="p-2"
                >
                  <Search size={18} />
                </button>
              </form>
            )}

            <button
              type="button"
              aria-label="Open search"
              onClick={() => setSearchOpen(!searchOpen)}
              className="rounded-full p-2 transition hover:bg-[#f6f0ec]"
            >
              <Search size={19} strokeWidth={1.5} />
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="relative rounded-full p-2 transition hover:bg-[#f6f0ec]"
            >
              <Heart
                size={19}
                strokeWidth={1.5}
                fill={wishlistCount > 0 ? "#a65d67" : "none"}
                color={wishlistCount > 0 ? "#a65d67" : "currentColor"}
              />

              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a65d67] px-1 text-[9px] text-white">
                {wishlistCount}
              </span>
            </Link>

            <Link
              href="/account"
              aria-label="My account"
              className="hidden rounded-full p-2 transition hover:bg-[#f6f0ec] sm:inline-flex"
            >
              <UserRound size={19} strokeWidth={1.5} />
            </Link>

            <Link
              href="/cart"
              aria-label={`Shopping bag, ${cartCount} items`}
              className="relative rounded-full p-2 transition hover:bg-[#f6f0ec]"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />

              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a65d67] px-1 text-[9px] text-white">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {mobileOpen && (
          <nav className="border-t border-[#ead5d5] bg-[#f8e9e9] px-6 py-4 lg:hidden">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block border-b border-[#eee4df] py-3 text-sm last:border-0"
              >
                {link.label}
              </Link>
            ))}

            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-sm"
            >
              My Account
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
