"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  LogOut,
  Search,
  Eye,
  X,
  RefreshCw,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  IndianRupee,
  Menu,
} from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type OrderItem = {
  product?: string;
  name: string;
  image?: string;
  price: number;
  size?: string;
  color?: string;
  quantity: number;
};

type Order = {
  _id: string;
  orderNumber: string;
  customer: {
    fullName: string;
    phone: string;
    email?: string;
  };
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
};

const orderStatuses = [
  "placed",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const paymentStatuses = ["pending", "paid", "failed"];

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const statusColor = (status: string) => {
  switch (status) {
    case "delivered":
    case "paid":
      return "bg-green-100 text-green-700";
    case "cancelled":
    case "failed":
      return "bg-red-100 text-red-700";
    case "shipped":
      return "bg-blue-100 text-blue-700";
    case "confirmed":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
};

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem("bealme-admin-token");
    localStorage.removeItem("bealme-admin");
    router.push("/admin/login");
  }, [router]);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("bealme-admin-token");

      if (!token) {
        logout();
        return;
      }

      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateOrder = async (
    orderId: string,
    updates: { orderStatus?: string; paymentStatus?: string },
  ) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const token = localStorage.getItem("bealme-admin-token");

      if (!token) {
        logout();
        return;
      }

      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update order");
      }

      setOrders((previous) =>
        previous.map((order) => (order._id === orderId ? data.order : order)),
      );

      setSelectedOrder((previous) =>
        previous?._id === orderId ? data.order : previous,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        order.orderNumber?.toLowerCase().includes(searchText) ||
        order.customer?.fullName?.toLowerCase().includes(searchText) ||
        order.customer?.phone?.includes(searchText);

      const matchesFilter = filter === "all" || order.orderStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, filter]);

  const stats = [
    { label: "Total Orders", value: orders.length },
    {
      label: "Pending",
      value: orders.filter((o) => o.orderStatus === "placed").length,
    },
    {
      label: "Shipped",
      value: orders.filter((o) => o.orderStatus === "shipped").length,
    },
    {
      label: "Delivered",
      value: orders.filter((o) => o.orderStatus === "delivered").length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f6f3] text-[#332b2b]">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#eee7e3] bg-white p-6 transition-transform lg:static lg:translate-x-0 ${
            mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Link
            href="/admin/dashboard"
            className="mb-12 text-3xl tracking-tight"
          >
            <span className="font-serif">Bealme</span>
            <span className="text-[#b77c82]">.</span>
            <p className="mt-1 text-xs font-sans tracking-[0.25em] text-gray-400">
              ADMIN PANEL
            </p>
          </Link>

          <nav className="flex-1 space-y-2">
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 hover:bg-[#f8f3f2]"
            >
              <LayoutDashboard size={19} />
              Dashboard
            </Link>

            <Link
              href="/admin/dashboard/products"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 hover:bg-[#f8f3f2]"
            >
              <Package size={19} />
              Products
            </Link>

            <Link
              href="/admin/dashboard/orders"
              className="flex items-center gap-3 rounded-xl bg-[#f5e9e9] px-4 py-3 text-sm font-semibold text-[#9b6269]"
            >
              <ShoppingBag size={19} />
              Orders
            </Link>
          </nav>

          <button
            onClick={logout}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-500 hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </aside>

        {mobileMenu && (
          <button
            aria-label="Close menu"
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          />
        )}

        {/* Main */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileMenu(true)}
                  className="rounded-lg border border-gray-200 bg-white p-2 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu size={20} />
                </button>

                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl">Orders</h1>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage customer orders and deliveries.
                  </p>
                </div>
              </div>

              <button
                onClick={loadOrders}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-[#e8ddda] bg-white px-4 py-3 text-sm hover:bg-[#faf5f4] disabled:opacity-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </header>

            {/* Stats */}
            <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#eee7e3] bg-white p-5"
                >
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Search and filter */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order number, customer or phone..."
                  className="w-full rounded-xl border border-[#eee7e3] bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#b77c82]"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-[#eee7e3] bg-white px-4 py-3 text-sm outline-none focus:border-[#b77c82]"
              >
                <option value="all">All Orders</option>
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Orders Table */}
            <div className="overflow-hidden rounded-2xl border border-[#eee7e3] bg-white">
              {loading ? (
                <div className="p-12 text-center text-sm text-gray-500">
                  Loading orders...
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-12 text-center">
                  <ShoppingBag
                    size={35}
                    className="mx-auto mb-3 text-gray-300"
                  />
                  <p className="font-medium">No orders found</p>
                  <p className="mt-1 text-sm text-gray-400">
                    Orders will appear here when customers place them.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-[#faf7f5] text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-5 py-4">Order</th>
                        <th className="px-5 py-4">Customer</th>
                        <th className="px-5 py-4">Date</th>
                        <th className="px-5 py-4">Amount</th>
                        <th className="px-5 py-4">Payment</th>
                        <th className="px-5 py-4">Order Status</th>
                        <th className="px-5 py-4">Details</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#f0ebe8]">
                      {filteredOrders.map((order) => (
                        <tr key={order._id} className="hover:bg-[#fdfbfa]">
                          <td className="px-5 py-4 font-semibold">
                            {order.orderNumber}
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium">
                              {order.customer?.fullName}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {order.customer?.phone}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-gray-500">
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="px-5 py-4 font-semibold">
                            {formatPrice(order.totalAmount)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusColor(
                                order.paymentStatus,
                              )}`}
                            >
                              {order.paymentStatus}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <select
                              value={order.orderStatus}
                              disabled={updatingId === order._id}
                              onChange={(e) =>
                                updateOrder(order._id, {
                                  orderStatus: e.target.value,
                                })
                              }
                              className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs capitalize outline-none focus:border-[#b77c82] disabled:opacity-50"
                            >
                              {orderStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="px-5 py-4">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="flex items-center gap-2 rounded-lg bg-[#f5e9e9] px-3 py-2 text-xs font-medium text-[#9b6269] hover:bg-[#eddddd]"
                            >
                              <Eye size={15} />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <p className="mt-4 text-xs text-gray-400">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>
        </main>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Order Details
                </p>
                <h2 className="mt-1 font-serif text-2xl">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  {formatDate(selectedOrder.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-full bg-gray-100 p-2 hover:bg-gray-200"
                aria-label="Close order details"
              >
                <X size={19} />
              </button>
            </div>

            {/* Customer */}
            <section className="mb-6 rounded-xl bg-[#faf7f5] p-4">
              <h3 className="mb-3 font-semibold">Customer Information</h3>

              <p className="mb-2 text-sm font-medium">
                {selectedOrder.customer?.fullName}
              </p>

              <p className="mb-2 flex items-center gap-2 text-sm text-gray-600">
                <Phone size={15} />
                {selectedOrder.customer?.phone}
              </p>

              {selectedOrder.customer?.email && (
                <p className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={15} />
                  {selectedOrder.customer.email}
                </p>
              )}
            </section>

            {/* Address */}
            <section className="mb-6">
              <h3 className="mb-3 font-semibold">Delivery Address</h3>
              <div className="flex gap-3 text-sm text-gray-600">
                <MapPin size={18} className="shrink-0 text-[#b77c82]" />
                <p>
                  {selectedOrder.shippingAddress?.address},{" "}
                  {selectedOrder.shippingAddress?.city},{" "}
                  {selectedOrder.shippingAddress?.state} -{" "}
                  {selectedOrder.shippingAddress?.pincode}
                </p>
              </div>
            </section>

            {/* Products */}
            <section className="mb-6">
              <h3 className="mb-3 font-semibold">Ordered Products</h3>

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
                        Size: {item.size || "-"} | Color: {item.color || "-"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="text-sm font-semibold">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Payment Summary */}
            <section className="mb-6 rounded-xl bg-[#faf7f5] p-4">
              <h3 className="mb-3 font-semibold">Payment Summary</h3>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Shipping</span>
                  <span>{formatPrice(selectedOrder.shippingFee)}</span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3 font-semibold">
                  <span>Total Amount</span>
                  <span className="text-lg">
                    {formatPrice(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-gray-500">Payment Method</span>
                <span className="font-medium uppercase">
                  {selectedOrder.paymentMethod}
                </span>
              </div>
            </section>

            {/* Update Status */}
            <section className="space-y-4">
              <h3 className="font-semibold">Update Order</h3>

              <div>
                <label className="mb-2 block text-sm text-gray-500">
                  Order Status
                </label>

                <select
                  value={selectedOrder.orderStatus}
                  disabled={updatingId === selectedOrder._id}
                  onChange={(e) =>
                    updateOrder(selectedOrder._id, {
                      orderStatus: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm capitalize outline-none focus:border-[#b77c82] disabled:opacity-50"
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-500">
                  Payment Status
                </label>

                <select
                  value={selectedOrder.paymentStatus}
                  disabled={updatingId === selectedOrder._id}
                  onChange={(e) =>
                    updateOrder(selectedOrder._id, {
                      paymentStatus: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm capitalize outline-none focus:border-[#b77c82] disabled:opacity-50"
                >
                  {paymentStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {updatingId === selectedOrder._id && (
                <p className="text-xs text-gray-400">Updating order...</p>
              )}
            </section>

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-6 w-full rounded-xl bg-[#332b2b] py-3 text-sm font-medium text-white hover:bg-[#514343]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
