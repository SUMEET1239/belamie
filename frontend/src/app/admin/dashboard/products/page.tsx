"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  RefreshCw,
  LogOut,
  Menu,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type ProductVariant = {
  size: string;
  color: string;
  stock: number;
};

type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  variants: ProductVariant[];
  featured: boolean;
  active: boolean;
};

type ProductForm = {
  name: string;
  slug: string;
  description: string;
  category: string;
  price: string;
  compareAtPrice: string;
  sizes: string;
  colors: string;
  stock: string;
  featured: boolean;
  active: boolean;
};

const emptyForm: ProductForm = {
  name: "",
  slug: "",
  description: "",
  category: "bras",
  price: "",
  compareAtPrice: "",
  sizes: "",
  colors: "",
  stock: "0",
  featured: false,
  active: true,
};

const categories = ["bras", "panties", "lingerie", "sleepwear", "essentials"];

export default function AdminProductsPage() {
  const router = useRouter();
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);

  const getToken = () => localStorage.getItem("bealme-admin-token");

  const logout = () => {
    localStorage.removeItem("bealme-admin-token");
    localStorage.removeItem("bealme-admin");
    router.replace("/admin/login");
  };

  const totalVariantStock = variants.reduce(
    (total, variant) => total + Number(variant.stock || 0),
    0,
  );

  const loadProducts = useCallback(async () => {
    const token = getToken();

    if (!token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/products/manage`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load products.");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setSelectedImages([]);
    setError("");
    setSuccess("");
    setModalOpen(true);
    setVariants([]);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);

    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description,
      category: product.category,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice
        ? String(product.compareAtPrice)
        : "",
      sizes: product.sizes.join(", "),
      colors: product.colors.join(", "),
      stock: String(product.stock),
      featured: product.featured,
      active: product.active,
    });
    setVariants(
      product.variants?.map((variant) => ({
        size: variant.size,
        color: variant.color,
        stock: variant.stock,
      })) || [],
    );

    setSelectedImages([]);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const updateField = (field: keyof ProductForm, value: string | boolean) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleNameChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      name: value,
      slug: editingProduct
        ? previous.slug
        : value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }));
  };

  const parseOptions = (value: string) => [
    ...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];

  const handleDimensionChange = (field: "sizes" | "colors", value: string) => {
    const updatedForm = {
      ...form,
      [field]: value,
    };

    setForm(updatedForm);

    const sizes = parseOptions(updatedForm.sizes);
    const colors = parseOptions(updatedForm.colors);

    setVariants((previous) => {
      const existingStocks = new Map(
        previous.map((variant) => [
          `${variant.size}__${variant.color}`,
          variant.stock,
        ]),
      );

      return sizes.flatMap((size) =>
        colors.map((color) => ({
          size,
          color,
          stock: existingStocks.get(`${size}__${color}`) ?? 0,
        })),
      );
    });
  };

  const updateVariantStock = (size: string, color: string, stock: number) => {
    setVariants((previous) =>
      previous.map((variant) =>
        variant.size === size && variant.color === color
          ? { ...variant, stock }
          : variant,
      ),
    );
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    const existingCount = editingProduct?.images?.length || 0;
    const remaining = 5 - existingCount - selectedImages.length;

    if (files.length > remaining) {
      setError(`You can upload only ${remaining} more image(s).`);
      event.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) => !file.type.startsWith("image/") || file.size > 5 * 1024 * 1024,
    );

    if (invalidFile) {
      setError("Only images up to 5 MB each are allowed.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedImages((previous) => [...previous, ...files]);

    event.target.value = "";
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.slug.trim() || !form.description.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    const price = Number(form.price);
    const stock = variants.reduce(
      (total, variant) => total + Number(variant.stock),
      0,
    );

    if (
      variants.length === 0 ||
      variants.some(
        (variant) => !Number.isSafeInteger(variant.stock) || variant.stock < 0,
      )
    ) {
      setError("Please enter valid stock for every size and color.");
      return;
    }
    const compareAtPrice = form.compareAtPrice
      ? Number(form.compareAtPrice)
      : null;

    if (!Number.isFinite(price) || price < 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
      setError("Stock must be a valid non-negative whole number.");
      return;
    }

    if (
      compareAtPrice !== null &&
      (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)
    ) {
      setError("Please enter a valid compare-at price.");
      return;
    }

    if (!editingProduct && selectedImages.length === 0) {
      setError("Please select at least one product image.");
      return;
    }

    const token = getToken();

    if (!token) {
      logout();
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("slug", form.slug.trim());
      formData.append("description", form.description.trim());
      formData.append("category", form.category);
      formData.append("price", String(price));

      formData.append(
        "compareAtPrice",
        compareAtPrice === null ? "" : String(compareAtPrice),
      );

      formData.append(
        "sizes",
        JSON.stringify(
          form.sizes
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        ),
      );

      formData.append(
        "colors",
        JSON.stringify(
          form.colors
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        ),
      );

      formData.append("variants", JSON.stringify(variants));
      formData.append("stock", String(stock));
      formData.append("featured", String(form.featured));
      formData.append("active", String(form.active));

      // Append all newly selected images.
      selectedImages.forEach((file) => {
        formData.append("images", file);
      });

      const url = editingProduct
        ? `${API_URL}/products/${editingProduct._id}`
        : `${API_URL}/products`;

      const response = await fetch(url, {
        method: editingProduct ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save product.");
      }

      setSuccess(
        editingProduct
          ? "Product updated successfully."
          : "Product added successfully.",
      );

      setModalOpen(false);
      setEditingProduct(null);
      setForm(emptyForm);
      setSelectedImages([]);

      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`,
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      logout();
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/products/${product._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete product.");
      }

      setSuccess("Product deleted successfully.");
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete product.",
      );
    }
  };

  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term) ||
      product.slug.toLowerCase().includes(term)
    );
  });

  const navigation = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Products", href: "/admin/dashboard/products", icon: Package },
    { label: "Orders", href: "/admin/dashboard/orders", icon: ShoppingBag },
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
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-white border-r border-[#eee5e1] p-6">
          <Link
            href="/admin/dashboard"
            className="text-2xl font-semibold tracking-widest mb-12"
          >
            BEALME
          </Link>

          <p className="text-xs uppercase tracking-widest text-gray-400 mb-4">
            Management
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.label === "Products";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                    active
                      ? "bg-[#795763] text-white"
                      : "text-gray-600 hover:bg-[#f8f5f1]"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={logout}
            className="mt-auto flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg text-sm"
          >
            <LogOut size={19} />
            Logout
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-sm text-[#a18d90] mb-2">
                Bealme / Admin / Products
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold">Products</h1>
              <p className="text-sm text-gray-500 mt-2">
                Manage your store products and inventory.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#795763] hover:bg-[#62434e] text-white text-sm transition"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>

          {error && !modalOpen && (
            <div className="mb-5 p-4 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 p-4 rounded-lg bg-green-50 border border-green-100 text-green-700 text-sm">
              {success}
            </div>
          )}

          {/* Search and count */}
          <div className="bg-white border border-[#eee5e1] rounded-xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-11 pr-4 py-3 rounded-lg border border-[#eee5e1] text-sm outline-none focus:border-[#98717d]"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-gray-500">
                {filteredProducts.length} products
              </p>

              <button
                onClick={loadProducts}
                disabled={loading}
                className="flex items-center gap-2 text-sm text-[#795763] hover:underline disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Product Table */}
          <div className="bg-white border border-[#eee5e1] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#fcfaf8] text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Product</th>
                    <th className="px-5 py-4 font-medium">Category</th>
                    <th className="px-5 py-4 font-medium">Price</th>
                    <th className="px-5 py-4 font-medium">Stock</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#eee5e1]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-gray-400"
                      >
                        Loading products...
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-gray-400"
                      >
                        No products found.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => (
                      <tr key={product._id} className="hover:bg-[#fcfaf8]">
                        <td className="px-5 py-4 min-w-[230px]">
                          <div className="flex items-center gap-3">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-12 h-14 rounded-lg object-cover bg-[#f8f5f1]"
                              />
                            ) : (
                              <div className="w-12 h-14 rounded-lg bg-[#f8f5f1] flex items-center justify-center">
                                <Package className="text-gray-400" size={20} />
                              </div>
                            )}

                            <div>
                              <p className="font-medium text-[#49373d]">
                                {product.name}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {product.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 capitalize whitespace-nowrap">
                          {product.category}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          ₹{product.price.toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          {product.stock}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              product.active
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {product.active ? "Active" : "Inactive"}
                          </span>
                          {product.featured && (
                            <span className="ml-2 text-xs text-[#795763]">
                              Featured
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => openEditModal(product)}
                              title="Edit product"
                              className="text-[#795763] hover:text-[#49373d]"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => handleDelete(product)}
                              title="Delete product"
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 bg-white border-b border-[#eee5e1] px-5 sm:px-7 py-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Enter your product details below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg hover:bg-[#f8f5f1]"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Product Name *
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Everyday Comfort Bra"
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d]"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Product Slug *
                  </label>
                  <input
                    value={form.slug}
                    onChange={(e) => updateField("slug", e.target.value)}
                    placeholder="everyday-comfort-bra"
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d]"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Description *
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Describe your product..."
                    rows={4}
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d] resize-y"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d] bg-white"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="999"
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Compare At Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.compareAtPrice}
                    onChange={(e) =>
                      updateField("compareAtPrice", e.target.value)
                    }
                    placeholder="1299"
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d]"
                  />
                </div>

                {/* Sizes */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Sizes *
                  </label>
                  <input
                    value={form.sizes}
                    onChange={(e) =>
                      handleDimensionChange("sizes", e.target.value)
                    }
                    placeholder="M, L, XL, XXL"
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d]"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Separate sizes with commas.
                  </p>
                </div>

                {/* Colors */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Colors *
                  </label>
                  <input
                    value={form.colors}
                    onChange={(e) =>
                      handleDimensionChange("colors", e.target.value)
                    }
                    placeholder="Black, Nude, Pink"
                    className="w-full border border-[#e8ddda] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#98717d]"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Separate colors with commas.
                  </p>
                </div>

                {/* Size & Color Stock Matrix */}
                <div className="sm:col-span-2 border border-[#e8ddda] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-sm font-semibold">
                        Size & Color Inventory
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        Enter stock for each size and color combination.
                      </p>
                    </div>
                  </div>

                  {variants.length > 0 ? (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-[#eee5e1] text-left">
                              <th className="py-3 pr-3 font-medium">Size</th>
                              <th className="py-3 pr-3 font-medium">Color</th>
                              <th className="py-3 font-medium">Stock</th>
                            </tr>
                          </thead>

                          <tbody>
                            {variants.map((variant) => (
                              <tr
                                key={`${variant.size}-${variant.color}`}
                                className="border-b border-[#f3eeeb] last:border-0"
                              >
                                <td className="py-3 pr-3 font-medium">
                                  {variant.size}
                                </td>

                                <td className="py-3 pr-3">{variant.color}</td>

                                <td className="py-2">
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={variant.stock}
                                    onChange={(e) =>
                                      updateVariantStock(
                                        variant.size,
                                        variant.color,
                                        Math.max(0, Number(e.target.value)),
                                      )
                                    }
                                    className="w-24 border border-[#e8ddda] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#98717d]"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex justify-between items-center mt-4 pt-3 border-t border-[#eee5e1]">
                        <span className="text-sm text-gray-500">
                          Total Available Stock
                        </span>
                        <span className="font-semibold text-[#795763]">
                          {variants.reduce(
                            (total, variant) => total + Number(variant.stock),
                            0,
                          )}{" "}
                          pieces
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-400 py-4 text-center">
                      Enter sizes and colors above to generate the stock matrix.
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Product Images {!editingProduct && "*"}
                  </label>

                  <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#e8ddda] rounded-xl p-6 cursor-pointer hover:bg-[#fcfaf8]">
                    <Upload className="text-[#795763]" size={24} />
                    <span className="text-sm text-gray-600">
                      Click to upload product images
                    </span>
                    <span className="text-xs text-gray-400">
                      Maximum 5 images, 5 MB each
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  {selectedImages.length > 0 && (
                    <p className="text-xs text-green-700 mt-2">
                      {selectedImages.length} image(s) selected:{" "}
                      {selectedImages.map((file) => file.name).join(", ")}
                    </p>
                  )}

                  {(editingProduct?.images?.length || 0) > 0 && (
                    <p className="mt-3 text-xs text-gray-500">
                      {editingProduct?.images.length} existing image(s)
                      retained.
                    </p>
                  )}

                  {selectedImages.length > 0 && (
                    <div className="mt-3 space-y-1">
                      <p className="text-xs font-medium text-green-700">
                        {selectedImages.length} new image(s) selected:
                      </p>

                      {selectedImages.map((file, index) => (
                        <p
                          key={`${file.name}-${index}`}
                          className="text-xs text-gray-500"
                        >
                          {file.name}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 border-t border-[#eee5e1] pt-5">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => updateField("featured", e.target.checked)}
                    className="accent-[#795763] w-4 h-4"
                  />
                  Featured Product
                </label>

                {editingProduct && (
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => updateField("active", e.target.checked)}
                      className="accent-[#795763] w-4 h-4"
                    />
                    Active Product
                  </label>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 rounded-lg border border-[#e8ddda] text-sm hover:bg-[#fcfaf8]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-lg bg-[#795763] hover:bg-[#62434e] text-white text-sm disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Update Product"
                      : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
