const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export type ProductVariant = {
  size: string;
  color: string;
  stock: number;
};

export type ApiProduct = {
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
  variants?: ProductVariant[];
  stock: number;
  featured: boolean;
  active: boolean;
};

export async function getProducts(params?: {
  category?: string;
  featured?: boolean;
  search?: string;
}): Promise<ApiProduct[]> {
  const query = new URLSearchParams();

  if (params?.category) {
    query.set("category", params.category);
  }

  if (params?.featured) {
    query.set("featured", "true");
  }

  if (params?.search) {
    query.set("search", params.search);
  }

  const suffix = query.toString() ? `?${query}` : "";

  const response = await fetch(`${API_URL}/products${suffix}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Products request failed: ${response.status}`);
  }

  const data = await response.json();

  return (data.products || []) as ApiProduct[];
}

export async function getProductBySlug(
  slug: string,
): Promise<ApiProduct | null> {
  const response = await fetch(
    `${API_URL}/products/${encodeURIComponent(slug)}`,
    {
      cache: "no-store",
    },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Product request failed: ${response.status}`);
  }

  const data = await response.json();

  return (data.product || null) as ApiProduct | null;
}
