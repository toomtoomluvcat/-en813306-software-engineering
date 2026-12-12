import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProduct, products } from "@/lib/data";
import { ProductView } from "./ProductView";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <Suspense>
      <ProductLoader params={params} />
    </Suspense>
  );
}

async function ProductLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();
  return <ProductView id={product.id} />;
}
