"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  IndianRupee,
  Clock3,
  LogOut,
  RefreshCw,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type DashboardStats = {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders: number;
  revenue: number;
};

type Order = {
  _id: string;
  orderNumber: string;
  customer?: {
    fullName: string;
    phone: string;
  };
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

const initialStats: DashboardStats = {
  totalProducts: 0,
  activeProducts: 0,
  totalOrders: 0,
  pendingOrders: 0,
  revenue: 0,
};

export default function AdminDashboardPage() {
  const router = useRouter();

  const [stats, setStats] = useState(initialStats);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadDashboard = async () => {
    const token = localStorage.getItem("bealme-admin-token");

    if (!token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("bealme-admin-token");
        localStorage.removeItem("bealme-admin");
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load dashboard.");
      }

      setStats(data.stats || initialStats);
      setOrders(data.recentOrders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const logout = () => {
    localStorage.removeItem("bealme-admin-token");
    localStorage.removeItem("bealme-admin");
    router.replace("/admin/login");
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      detail: `${stats.activeProducts} active products`,
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      detail: "All customer orders",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      icon: Clock3,
      detail: "Placed or confirmed",
    },
    {
      title: "Revenue",
      value: formatCurrency(stats.revenue),
      icon: IndianRupee,
      detail: "Paid orders only",
    },
  ];

  const navigation = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Products",
      href: "/admin/dashboard/products",
      icon: Package,
    },
    {
      label: "Orders",
      href: "/admin/dashboard/orders",
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f5f1] text-[#49373d]">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#eee5e1] px-5 py-4 flex justify-between items-center">
        <Link
          href="/admin/dashboard"
          className="text-xl font-semibold tracking-widest"
        >
          BEALME
        </Link>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      {/* Mobile Navigation */}
      {mobileMenu && (
        <div className="lg:hidden bg-white border-b border-[#eee5e1] p-4 space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenu(false)}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#f8f5f1]"
            >
              <item.icon size={19} />
              {item.label}
            </Link>
          ))}

          <button
            onClick={logout}
            className="flex items-center gap-3 p-3 text-red-600"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      )}

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-white border-r border-[#eee5e1] p-6">
          <Link
            href="/admin/dashboard"
            className="text-2xl font-semibold tracking-widest mb-12"
          >
            BELAMIE
          </Link>

          <p className="text-xs uppercase tracking-widest text-gray-400 mb-4">
            Management
          </p>

          <nav className="space-y-2">
            {navigation.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                  index === 0
                    ? "bg-[#795763] text-white"
                    : "text-gray-600 hover:bg-[#f8f5f1]"
                }`}
              >
                <item.icon size={19} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto">
            <button
              onClick={logout}
              className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg w-full text-sm"
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-9">
            <div>
              <p className="text-sm text-[#a18d90] mb-2">Bealme / Admin</p>

              <h1 className="text-2xl sm:text-3xl font-semibold">Dashboard</h1>

              <p className="text-sm text-gray-500 mt-2">
                Welcome to your store management panel.
              </p>
            </div>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-[#e9dfdc] rounded-lg text-sm hover:bg-[#fcf9f7] disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm flex flex-wrap justify-between gap-3">
              <span>{error}</span>
              <button onClick={loadDashboard} className="underline font-medium">
                Try again
              </button>
            </div>
          )}

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
            {statCards.map((card) => (
              <div
                key={card.title}
                className="bg-white border border-[#eee5e1] rounded-xl p-6"
              >
                <div className="flex justify-between items-center mb-5">
                  <p className="text-sm text-gray-500">{card.title}</p>

                  <div className="w-10 h-10 rounded-lg bg-[#f5e9e9] flex items-center justify-center">
                    <card.icon className="w-5 h-5 text-[#805b65]" />
                  </div>
                </div>

                <h2 className="text-2xl font-semibold">
                  {loading ? "..." : card.value}
                </h2>

                <p className="text-xs text-gray-400 mt-2">{card.detail}</p>
              </div>
            ))}
          </div>

          {/* Recent Orders */}
          <section className="bg-white border border-[#eee5e1] rounded-xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 p-6 border-b border-[#eee5e1]">
              <div>
                <h2 className="text-lg font-semibold">Recent Orders</h2>
                <p className="text-sm text-gray-400 mt-1">
                  Latest customer orders
                </p>
              </div>

              <Link
                href="/admin/dashboard/orders"
                className="flex items-center gap-2 text-sm text-[#795763] hover:underline"
              >
                View All <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#fcfaf8] text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Order ID</th>
                    <th className="px-6 py-4 font-medium">Customer</th>
                    <th className="px-6 py-4 font-medium">Amount</th>
                    <th className="px-6 py-4 font-medium">Payment</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#eee5e1]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-10 text-center text-gray-400"
                      >
                        Loading orders...
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-10 text-center text-gray-400"
                      >
                        No orders found yet.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order._id} className="hover:bg-[#fcfaf8]">
                        <td className="px-6 py-4 font-medium whitespace-nowrap">
                          {order.orderNumber}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <p>{order.customer?.fullName || "Customer"}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {order.customer?.phone || ""}
                          </p>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          {formatCurrency(order.totalAmount)}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="capitalize">
                            {order.paymentStatus}
                          </span>
                          <p className="text-xs text-gray-400 mt-1 uppercase">
                            {order.paymentMethod}
                          </p>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex rounded-full bg-[#f5e9e9] px-3 py-1 text-xs capitalize text-[#795763]">
                            {order.orderStatus}
                          </span>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <p className="text-xs text-gray-400 text-center mt-8">
            © 2026 Bealme. All rights reserved.
          </p>
        </main>
      </div>
    </div>
  );
}
