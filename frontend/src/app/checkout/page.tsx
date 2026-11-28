"use client";

import Link from "next/link";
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

type Address = {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

type PlacedOrder = {
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus?: string;
};

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpayResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
};

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

const emptyAddress: Address = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  const [savedAddress, setSavedAddress] = useState<Address | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("bealme-cart") || "[]");
      setCart(Array.isArray(saved) ? saved : []);
    } catch {
      setCart([]);
    }

    try {
      const savedAddressData = localStorage.getItem("bealme-saved-address");

      if (savedAddressData) {
        const parsedAddress = JSON.parse(savedAddressData);
        setSavedAddress(parsedAddress);
      }
    } catch {
      localStorage.removeItem("bealme-saved-address");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    // Save only when all required address fields are filled
    if (
      !address.fullName.trim() ||
      !/^[6-9]\d{9}$/.test(address.phone) ||
      !address.address.trim() ||
      !address.city.trim() ||
      !address.state.trim() ||
      !/^\d{6}$/.test(address.pincode)
    ) {
      return;
    }

    const addressToSave = {
      ...address,
      fullName: address.fullName.trim(),
      phone: address.phone.trim(),
      email: address.email.trim(),
      address: address.address.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      pincode: address.pincode.trim(),
    };

    localStorage.setItem("bealme-saved-address", JSON.stringify(addressToSave));

    setSavedAddress(addressToSave);
  }, [address, loaded]);

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  function updateAddress(field: keyof Address, value: string) {
    setAddress((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function useSavedAddress() {
    if (!savedAddress) return;

    setAddress(savedAddress);
    setMessage("");
  }

  function getAuthHeaders() {
    const token = localStorage.getItem("bealme-user-token");

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  async function readResponse(response: Response) {
    const responseText = await response.text();

    try {
      return JSON.parse(responseText);
    } catch {
      console.error("Unexpected API response:", responseText.slice(0, 300));

      throw new Error(
        "Backend returned an invalid response. Please check your backend API.",
      );
    }
  }

  function clearCartAndConfirm(order: PlacedOrder) {
    localStorage.removeItem("bealme-cart");
    setCart([]);
    setPlacedOrder(order);
    setMessage("");
    setSubmitting(false);
  }

  async function handleRazorpayPayment() {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error(
        "Unable to load Razorpay. Please check your internet connection and try again.",
      );
    }

    // Step 1: Create Razorpay order on backend
    const createResponse = await fetch(`${API_URL}/orders/razorpay/create`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        customer: {
          fullName: address.fullName.trim(),
          phone: address.phone,
          email: address.email.trim(),
        },
        shippingAddress: {
          address: address.address.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          pincode: address.pincode,
        },
        items: cart.map((item) => ({
          productId: item.productId,
          size: item.size || "",
          color: item.color || "",
          quantity: item.quantity,
        })),
        paymentMethod: "razorpay",
      }),
    });

    const createData = await readResponse(createResponse);

    if (!createResponse.ok) {
      throw new Error(
        createData.message || "Unable to create online payment order.",
      );
    }

    if (
      !createData.keyId ||
      !createData.razorpayOrder?.id ||
      !createData.razorpayOrder?.amount
    ) {
      throw new Error("Invalid Razorpay order response from backend.");
    }

    // Step 2: Open Razorpay Checkout popup
    const options: RazorpayOptions = {
      key: createData.keyId,
      amount: createData.razorpayOrder.amount,
      currency: createData.razorpayOrder.currency || "INR",
      name: "Belamie",
      description: "Belamie Order Payment",
      order_id: createData.razorpayOrder.id,

      prefill: {
        name: address.fullName.trim(),
        email: address.email.trim(),
        contact: address.phone,
      },

      theme: {
        color: "#7d5158",
      },

      // Step 3: Verify payment on backend
      handler: async (paymentResponse) => {
        try {
          const verifyResponse = await fetch(
            `${API_URL}/orders/razorpay/verify`,
            {
              method: "POST",
              headers: getAuthHeaders(),
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            },
          );

          const verifyData = await readResponse(verifyResponse);

          if (!verifyResponse.ok || !verifyData.order?.orderNumber) {
            throw new Error(
              verifyData.message ||
                "Payment verification could not be completed.",
            );
          }

          // Payment verified successfully
          clearCartAndConfirm(verifyData.order);

          if (verifyData.inventoryIssue) {
            setMessage(
              "Your payment was received, but there is an inventory issue. Please contact Belamie support.",
            );
          }
        } catch (error) {
          console.error("Payment verification error:", error);

          setMessage(
            error instanceof Error
              ? `${error.message} If your payment was deducted, please do not pay again. Contact Belamie support with your payment details.`
              : "Payment verification failed. If money was deducted, please contact Belamie support before retrying.",
          );

          setSubmitting(false);
        }
      },

      modal: {
        ondismiss: () => {
          setSubmitting(false);
          setMessage("Payment was cancelled. You can try again.");
        },
      },
    };

    const razorpay = new window.Razorpay(options);

    razorpay.open();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (submitting) return;

    if (cart.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    if (!address.fullName.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      setMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(address.pincode)) {
      setMessage("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (
      !address.address.trim() ||
      !address.city.trim() ||
      !address.state.trim()
    ) {
      setMessage("Please complete your delivery address.");
      return;
    }

    const addressToSave = {
      ...address,
      fullName: address.fullName.trim(),
      phone: address.phone.trim(),
      email: address.email.trim(),
      address: address.address.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      pincode: address.pincode.trim(),
    };

    localStorage.setItem("bealme-saved-address", JSON.stringify(addressToSave));

    setSavedAddress(addressToSave);

    setSubmitting(true);

    try {
      // ONLINE PAYMENT
      if (paymentMethod === "online") {
        await handleRazorpayPayment();
        return;
      }

      // CASH ON DELIVERY
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          customer: {
            fullName: address.fullName.trim(),
            phone: address.phone,
            email: address.email.trim(),
          },
          shippingAddress: {
            address: address.address.trim(),
            city: address.city.trim(),
            state: address.state.trim(),
            pincode: address.pincode,
          },
          items: cart.map((item) => ({
            productId: item.productId,
            size: item.size || "",
            color: item.color || "",
            quantity: item.quantity,
          })),
          paymentMethod: "cod",
        }),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to place your order.");
      }

      if (!data.order?.orderNumber) {
        throw new Error("Order confirmation was not received from the server.");
      }

      clearCartAndConfirm(data.order);
    } catch (error) {
      console.error("Checkout error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );

      setSubmitting(false);
    }
  }

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#fcf9f6] p-10 text-center">
        Loading checkout...
      </main>
    );
  }

  // ORDER CONFIRMATION
  if (placedOrder) {
    return (
      <main className="min-h-screen bg-[#fcf9f6] px-6 py-20 text-center text-[#382a2b]">
        <div className="mx-auto max-w-xl border border-[#e8ddd5] bg-white p-8 sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f3e8eb] text-3xl text-[#7d5158]">
            ✓
          </div>

          <h1 className="mt-6 text-3xl font-medium">
            Thank you for your order!
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#806d63]">
            Your order has been placed successfully. Keep your order number for
            future reference.
          </p>

          <div className="mt-8 border border-[#e8ddd5] bg-[#fcf9f6] p-5 text-left">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-[#806d63]">Order number</span>
              <span className="font-medium">{placedOrder.orderNumber}</span>
            </div>

            <div className="mt-4 flex justify-between gap-4 text-sm">
              <span className="text-[#806d63]">Order status</span>
              <span className="capitalize">{placedOrder.orderStatus}</span>
            </div>

            <div className="mt-4 flex justify-between gap-4 text-sm">
              <span className="text-[#806d63]">Payment</span>
              <span>
                {placedOrder.paymentMethod === "razorpay"
                  ? "Paid Online"
                  : "Cash on Delivery"}
              </span>
            </div>

            {placedOrder.paymentStatus && (
              <div className="mt-4 flex justify-between gap-4 text-sm">
                <span className="text-[#806d63]">Payment status</span>
                <span className="capitalize">{placedOrder.paymentStatus}</span>
              </div>
            )}

            <div className="mt-4 flex justify-between gap-4 border-t border-[#e8ddd5] pt-4 font-medium">
              <span>Total amount</span>
              <span>₹{placedOrder.totalAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {message && (
            <p className="mt-5 border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              {message}
            </p>
          )}

          <Link
            href="/"
            className="mt-8 inline-block bg-[#7d5158] px-8 py-4 text-sm text-white transition hover:bg-[#684149]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-[#fcf9f6] px-6 py-20 text-center text-[#382a2b]">
        <h1 className="text-2xl">Your cart is empty</h1>
        <Link
          href="/"
          className="mt-6 inline-block bg-[#7d5158] px-6 py-3 text-white"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  const fields: {
    name: keyof Address;
    label: string;
    type?: string;
    required?: boolean;
  }[] = [
    { name: "fullName", label: "Full Name" },
    { name: "phone", label: "Mobile Number", type: "tel" },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      required: false,
    },
    { name: "address", label: "House No., Street, Area" },
    { name: "city", label: "City" },
    { name: "state", label: "State" },
    { name: "pincode", label: "PIN Code", type: "text" },
  ];

  return (
    <main className="min-h-screen bg-[#fcf9f6] px-4 py-10 text-[#382a2b] sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/cart"
          className="text-sm text-[#806d63] hover:text-[#7d5158]"
        >
          ← Back to cart
        </Link>

        <h1 className="mt-6 text-3xl font-medium sm:text-4xl">Checkout</h1>

        <form
          onSubmit={handleSubmit}
          className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]"
        >
          <div className="space-y-8">
            <section className="border border-[#e8ddd5] bg-white p-5 sm:p-7">
              <h2 className="text-xl font-medium">Delivery Information</h2>

              {savedAddress && (
                <div className="mt-5 border border-[#D8CDC7] bg-[#F8F4F0] p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-medium text-[#3D3030]">
                        Your Saved Address
                      </p>

                      <p className="mt-2 text-sm text-[#786C68]">
                        {savedAddress.fullName} · {savedAddress.phone}
                      </p>

                      <p className="mt-1 text-sm text-[#786C68]">
                        {savedAddress.address}, {savedAddress.city},{" "}
                        {savedAddress.state} - {savedAddress.pincode}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={useSavedAddress}
                      className="shrink-0 bg-[#7d5158] px-5 py-3 text-sm text-white transition hover:bg-[#684149]"
                    >
                      Use Saved Address
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {fields.map((field) => (
                  <label
                    key={field.name}
                    className={`block text-sm ${
                      field.name === "address" ? "sm:col-span-2" : ""
                    }`}
                  >
                    {field.label}

                    <input
                      type={field.type || "text"}
                      value={address[field.name]}
                      onChange={(event) =>
                        updateAddress(field.name, event.target.value)
                      }
                      required={field.required !== false}
                      maxLength={
                        field.name === "phone"
                          ? 10
                          : field.name === "pincode"
                            ? 6
                            : undefined
                      }
                      autoComplete={
                        field.name === "fullName"
                          ? "name"
                          : field.name === "phone"
                            ? "tel"
                            : field.name === "email"
                              ? "email"
                              : field.name === "address"
                                ? "street-address"
                                : field.name === "city"
                                  ? "address-level2"
                                  : field.name === "state"
                                    ? "address-level1"
                                    : field.name === "pincode"
                                      ? "postal-code"
                                      : undefined
                      }
                      className="mt-2 w-full border border-[#dfd1c8] bg-[#fcf9f6] px-4 py-3 outline-none focus:border-[#7d5158]"
                    />
                  </label>
                ))}
              </div>
            </section>

            <section className="border border-[#e8ddd5] bg-white p-5 sm:p-7">
              <h2 className="text-xl font-medium">Payment Method</h2>

              <label className="mt-5 flex cursor-pointer items-start gap-3 border border-[#dfd1c8] p-4">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-[#7d5158]"
                />

                <span>
                  <span className="block text-sm font-medium">
                    Cash on Delivery
                  </span>
                  <span className="mt-1 block text-xs text-[#806d63]">
                    Pay when your order is delivered.
                  </span>
                </span>
              </label>

              <label className="mt-3 flex cursor-pointer items-start gap-3 border border-[#7d5158] p-4">
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="mt-1 accent-[#7d5158]"
                />

                <span>
                  <span className="block text-sm font-medium">
                    Online Payment
                  </span>
                  <span className="mt-1 block text-xs text-[#806d63]">
                    Pay securely using the Razorpay payment gateway.
                  </span>
                </span>
              </label>
            </section>

            {message && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#7d5158] px-6 py-4 text-sm text-white transition hover:bg-[#684149] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Processing..."
                : paymentMethod === "cod"
                  ? "Place Order · Cash on Delivery"
                  : "Pay Now · ₹" + subtotal.toLocaleString("en-IN")}
            </button>
          </div>

          <aside className="h-fit border border-[#e8ddd5] bg-white p-5 sm:p-7">
            <h2 className="text-xl font-medium">Order Summary</h2>

            <div className="mt-6 space-y-4">
              {cart.map((item, index) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}-${index}`}
                  className="flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p>{item.name}</p>
                    <p className="mt-1 text-xs text-[#806d63]">
                      Qty: {item.quantity}
                      {item.size ? ` · Size: ${item.size}` : ""}
                      {item.color ? ` · Color: ${item.color}` : ""}
                    </p>
                  </div>

                  <span className="shrink-0">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            <div className="my-5 border-t border-[#e8ddd5]" />

            <div className="flex justify-between text-sm">
              <span className="text-[#806d63]">Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-[#806d63]">Shipping</span>
              <span>Free</span>
            </div>

            <div className="my-5 border-t border-[#e8ddd5]" />

            <div className="flex justify-between font-medium">
              <span>Estimated total</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <p className="mt-4 text-xs leading-5 text-[#806d63]">
              The final amount is calculated and confirmed by the server when
              your order is placed.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
