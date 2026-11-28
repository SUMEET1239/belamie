"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Package,
  LogOut,
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  ShoppingBag,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type Customer = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
};

type OrderItem = {
  name: string;
  image?: string;
  price: number;
  size?: string;
  color?: string;
  quantity: number;
};

type CustomerOrder = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  createdAt: string;
};

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const statusColor = (status: string) => {
  if (status === "delivered" || status === "paid") {
    return "bg-green-100 text-green-700";
  }

  if (status === "cancelled" || status === "failed") {
    return "bg-red-100 text-red-700";
  }

  if (status === "shipped") {
    return "bg-blue-100 text-blue-700";
  }

  if (status === "confirmed") {
    return "bg-purple-100 text-purple-700";
  }

  return "bg-amber-100 text-amber-700";
};

export default function AccountPage() {
  const router = useRouter();

  const [user, setUser] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<"profile" | "orders">("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
  });

  const logout = useCallback(() => {
    localStorage.removeItem("bealme-user-token");
    localStorage.removeItem("bealme-user");
    router.replace("/login");
  }, [router]);

  const loadAccount = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("bealme-user-token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [profileResponse, ordersResponse] = await Promise.all([
        fetch(`${API_URL}/auth/me`, { headers, cache: "no-store" }),
        fetch(`${API_URL}/orders/my-orders`, { headers, cache: "no-store" }),
      ]);

      if (
        profileResponse.status === 401 ||
        profileResponse.status === 403 ||
        ordersResponse.status === 401 ||
        ordersResponse.status === 403
      ) {
        logout();
        return;
      }

      const profileData = await profileResponse.json();
      const ordersData = await ordersResponse.json();

      if (!profileResponse.ok) {
        throw new Error(profileData.message || "Unable to load profile");
      }

      if (!ordersResponse.ok) {
        throw new Error(ordersData.message || "Unable to load orders");
      }

      setUser(profileData.user);
      setForm({
        fullName: profileData.user.fullName || "",
        phone: profileData.user.phone || "",
      });
      setOrders(ordersData.orders || []);

      localStorage.setItem("bealme-user", JSON.stringify(profileData.user));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [logout, router]);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  useEffect(() => {
    console.log("USER STATE UPDATED:", user);
  }, [user]);

  const handleProfileUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("bealme-user-token");

      const response = await fetch(`${API_URL}/auth/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setUser(data.user);
      localStorage.setItem("bealme-user", JSON.stringify(data.user));
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf7f4]">
        <p className="text-sm text-gray-500">Loading your account...</p>
      </main>
    );
  }

  if (!user) {
    console.log("LOGIN SCREEN RENDERED - USER IS:", user);
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf7f4] px-5">
        <div className="text-center">
          <p className="mb-4 text-gray-600">Unable to load your account.</p>
          <Link
            href="/login"
            className="rounded-xl bg-[#9b6269] px-6 py-3 text-sm text-white"
          >
            Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf7f4] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="font-serif text-4xl tracking-tight">
              Bealme<span className="text-[#b77c82]">.</span>
            </Link>
            <p className="mt-1 text-xs tracking-[0.2em] text-gray-400">
              MY ACCOUNT
            </p>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#9b6269]"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
        </header>

        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl">
            Hello, {user.fullName.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your profile and keep track of your orders.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-[#eee5e0] bg-white p-4">
            <div className="mb-5 border-b border-gray-100 px-3 pb-5">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f5e9e9] text-[#9b6269]">
                <UserRound size={23} />
              </div>
              <p className="font-semibold">{user.fullName}</p>
              <p className="mt-1 break-all text-xs text-gray-400">
                {user.email}
              </p>
            </div>

            <nav className="space-y-2">
              <button
                onClick={() => {
                  setActiveTab("profile");
                  setSelectedOrder(null);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm ${
                  activeTab === "profile" && !selectedOrder
                    ? "bg-[#f5e9e9] font-semibold text-[#9b6269]"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <UserRound size={18} />
                My Profile
              </button>

              <button
                onClick={() => {
                  setActiveTab("orders");
                  setSelectedOrder(null);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm ${
                  activeTab === "orders"
                    ? "bg-[#f5e9e9] font-semibold text-[#9b6269]"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <Package size={18} />
                My Orders
                <span className="ml-auto text-xs">{orders.length}</span>
              </button>

              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-500 hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </nav>
          </aside>

          {/* Content */}
          <section className="min-w-0 rounded-2xl border border-[#eee5e0] bg-white p-5 sm:p-8">
            {activeTab === "profile" && !selectedOrder && (
              <>
                <div className="mb-7">
                  <h2 className="font-serif text-2xl">Personal Information</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Keep your contact details up to date.
                  </p>
                </div>

                <form
                  onSubmit={handleProfileUpdate}
                  className="max-w-lg space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Full Name
                    </label>
                    <input
                      required
                      maxLength={80}
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#e9dfda] px-4 py-3 text-sm outline-none focus:border-[#b77c82]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Email Address
                    </label>
                    <input
                      disabled
                      value={user.email}
                      className="w-full cursor-not-allowed rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-500"
                    />
                    <p className="mt-1 text-xs text-gray-400">
                      Email address cannot be changed here.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Mobile Number
                    </label>
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        })
                      }
                      className="w-full rounded-xl border border-[#e9dfda] px-4 py-3 text-sm outline-none focus:border-[#b77c82]"
                    />
                  </div>

                  {success && (
                    <p className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                      <CheckCircle2 size={18} />
                      {success}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#9b6269] px-7 py-3 text-sm font-medium text-white hover:bg-[#815057] disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </>
            )}

            {activeTab === "orders" && !selectedOrder && (
              <>
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl">My Orders</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      View your purchases and delivery status.
                    </p>
                  </div>

                  <button
                    onClick={loadAccount}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50"
                  >
                    <RefreshCw size={14} />
                    Refresh
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="py-12 text-center">
                    <ShoppingBag
                      size={38}
                      className="mx-auto mb-4 text-gray-300"
                    />
                    <h3 className="font-medium">No orders yet</h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Your orders will appear here after checkout.
                    </p>
                    <Link
                      href="/"
                      className="mt-5 inline-block rounded-xl bg-[#9b6269] px-6 py-3 text-sm text-white"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order._id}
                        className="rounded-xl border border-[#eee5e0] p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-gray-400">
                              Order Number
                            </p>
                            <p className="mt-1 font-semibold">
                              {order.orderNumber}
                            </p>
                            <p className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                              <CalendarDays size={14} />
                              {formatDate(order.createdAt)}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusColor(
                              order.orderStatus,
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                        </div>

                        <div className="my-4 flex items-center justify-between border-y border-gray-100 py-3">
                          <div>
                            <p className="text-xs text-gray-400">
                              {order.items?.length || 0} product type(s)
                            </p>
                            <p className="mt-1 font-semibold">
                              {formatPrice(order.totalAmount)}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs capitalize ${statusColor(
                              order.paymentStatus,
                            )}`}
                          >
                            Payment: {order.paymentStatus}
                          </span>
                        </div>

                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="text-sm font-semibold text-[#9b6269] hover:underline"
                        >
                          View Order Details →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {selectedOrder && (
              <>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="mb-5 text-sm text-[#9b6269] hover:underline"
                >
                  ← Back to My Orders
                </button>

                <h2 className="font-serif text-2xl">
                  {selectedOrder.orderNumber}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Ordered on {formatDate(selectedOrder.createdAt)}
                </p>

                <div className="my-6 flex flex-wrap gap-3">
                  <span
                    className={`rounded-full px-3 py-2 text-xs capitalize ${statusColor(selectedOrder.orderStatus)}`}
                  >
                    Order: {selectedOrder.orderStatus}
                  </span>
                  <span
                    className={`rounded-full px-3 py-2 text-xs capitalize ${statusColor(selectedOrder.paymentStatus)}`}
                  >
                    Payment: {selectedOrder.paymentStatus}
                  </span>
                </div>

                <h3 className="mb-3 font-semibold">Products</h3>

                <div className="space-y-3">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className="flex items-center gap-3 rounded-xl border border-gray-100 p-3"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 rounded-lg bg-[#f7f3f0] object-cover"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-lg bg-[#f7f3f0]" />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          Size: {item.size || "-"} · Color: {item.color || "-"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="text-sm font-semibold">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="my-6 rounded-xl bg-[#faf7f5] p-4">
                  <h3 className="mb-3 font-semibold">Delivery Address</h3>
                  <p className="flex gap-2 text-sm leading-6 text-gray-600">
                    <MapPin size={17} className="mt-1 shrink-0" />
                    {selectedOrder.shippingAddress?.address},{" "}
                    {selectedOrder.shippingAddress?.city},{" "}
                    {selectedOrder.shippingAddress?.state} -{" "}
                    {selectedOrder.shippingAddress?.pincode}
                  </p>
                </div>

                <div className="flex justify-between border-t border-gray-100 pt-4 font-semibold">
                  <span>Total Amount</span>
                  <span>{formatPrice(selectedOrder.totalAmount)}</span>
                </div>

                <p className="mt-3 text-sm text-gray-500">
                  Payment Method: {selectedOrder.paymentMethod?.toUpperCase()}
                </p>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
