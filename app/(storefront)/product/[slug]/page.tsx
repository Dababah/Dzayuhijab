import { ProductShell } from "./product-shell";
import { notFound } from "next/navigation";
import { products } from "@/lib/data";

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.name.toLowerCase().replace(/\s+/g, "-") }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find(
    (p) => p.name.toLowerCase().replace(/\s+/g, "-") === slug,
  );
  if (!product) notFound();
  return <ProductShell product={product} />;
}


