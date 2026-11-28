import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/api";
import ProductDetails from "./ProductDetails";

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#fcf9f6] px-6 py-20 text-center text-[#806d63]">
          Loading product...
        </main>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product;

  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    console.error("Failed to load product:", error);

    return (
      <main className="min-h-screen bg-[#fcf9f6] px-6 py-20 text-center">
        <h1 className="text-xl">Unable to load product</h1>
        <p className="mt-3 text-sm text-[#806d63]">
          Please check your connection and try again.
        </p>
      </main>
    );
  }

  if (!product || !product.active) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
