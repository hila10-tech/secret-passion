import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="max-w-xl">
      <Link href="/admin/products" className="text-sm text-[#b35f00]">&larr; Back to products</Link>
      <h1 className="my-3 text-xl font-bold">Add product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
