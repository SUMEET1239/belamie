"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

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

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("bealme-cart") || "[]");

      setCart(Array.isArray(savedCart) ? savedCart : []);
    } catch {
      setCart([]);
    }

    setLoaded(true);
  }, []);

  function saveCart(updatedCart: CartItem[]) {
    setCart(updatedCart);
    localStorage.setItem("bealme-cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cart-updated"));
  }

  function updateQuantity(
    productId: string,
    size: string,
    color: string,
    change: number,
  ) {
    const updatedCart = cart.map((item) => {
      if (
        item.productId === productId &&
        item.size === size &&
        item.color === color
      ) {
        return {
          ...item,
          quantity: Math.max(1, item.quantity + change),
        };
      }

      return item;
    });

    saveCart(updatedCart);
  }

  function removeItem(productId: string, size: string, color: string) {
    const updatedCart = cart.filter(
      (item) =>
        !(
          item.productId === productId &&
          item.size === size &&
          item.color === color
        ),
    );

    saveCart(updatedCart);
  }

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#fcf9f6] px-6 py-20 text-center text-[#806d63]">
        Loading your cart...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fcf9f6] px-4 py-10 text-[#382a2b] sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-medium sm:text-4xl">Your Cart</h1>
        <p className="mt-2 text-sm text-[#806d63]">
          Review your Bealme favourites before checkout.
        </p>

        {cart.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-lg">Your cart is currently empty.</p>
            <Link
              href="/"
              className="mt-6 inline-block bg-[#6d263f] px-7 py-3 text-sm text-white hover:bg-[#542033]"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-4 border-b border-[#e8ddd5] pb-6 sm:gap-6"
                >
                  <Link
                    href={`/shop/${item.slug}`}
                    className="relative h-36 w-28 shrink-0 overflow-hidden bg-[#f0e3d8] sm:h-44 sm:w-36"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="144px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#806d63]">
                        No image
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/shop/${item.slug}`}
                          className="font-medium hover:text-[#6d263f]"
                        >
                          {item.name}
                        </Link>

                        {item.size && (
                          <p className="mt-2 text-xs text-[#806d63]">
                            Size: {item.size}
                          </p>
                        )}

                        {item.color && (
                          <p className="mt-1 text-xs text-[#806d63]">
                            Color: {item.color}
                          </p>
                        )}
                      </div>

                      <p className="shrink-0 text-sm font-medium">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <p className="mt-2 text-sm text-[#806d63]">
                      ₹{item.price.toLocaleString("en-IN")} each
                    </p>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      <div className="flex items-center border border-[#dfd1c8]">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              -1,
                            )
                          }
                          className="px-3 py-2"
                        >
                          −
                        </button>

                        <span className="min-w-8 text-center text-sm">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              1,
                            )
                          }
                          className="px-3 py-2"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(item.productId, item.size, item.color)
                        }
                        className="text-xs text-[#806d63] underline underline-offset-4 hover:text-[#6d263f]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <Link
                href="/"
                className="inline-block pt-2 text-sm text-[#6d263f] underline underline-offset-4"
              >
                ← Continue shopping
              </Link>
            </div>

            <aside className="h-fit border border-[#e8ddd5] bg-white p-6">
              <h2 className="text-lg font-medium">Order Summary</h2>

              <div className="mt-6 flex justify-between gap-4 text-sm">
                <span className="text-[#806d63]">Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="mt-4 flex justify-between gap-4 text-sm">
                <span className="text-[#806d63]">Shipping</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="my-5 border-t border-[#e8ddd5]" />

              <div className="flex justify-between gap-4 font-medium">
                <span>Estimated total</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <Link
                href="/checkout"
                className="mt-7 block bg-[#7d5158] text-black font-bold px-5 py-4 text-center text-sm transition-colors duration-300 hover:bg-[#684149]"
              >
                Proceed to Checkout
              </Link>

              <p className="mt-4 text-center text-xs leading-5 text-[#806d63]">
                Shipping charges and final order total will be confirmed at
                checkout.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
