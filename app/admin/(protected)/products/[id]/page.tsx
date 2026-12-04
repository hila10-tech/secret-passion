import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/ProductForm";
import DeleteButton from "@/components/DeleteButton";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!product) notFound();
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });

  const photos = product.images.map((i) => i.url);
  if (photos.length === 0 && product.imageUrl) photos.push(product.imageUrl);

  return (
    <div className="max-w-xl">
      <Link href="/admin/products" className="text-sm text-[#b35f00]">&larr; Back to products</Link>
      <h1 className="my-3 text-xl font-bold">Edit product</h1>
      <ProductForm
        categories={categories}
        product={{
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          categoryId: product.categoryId,
          photos,
        }}
      />
      <div className="mt-4"><DeleteButton id={product.id} /></div>
    </div>
  );
}
