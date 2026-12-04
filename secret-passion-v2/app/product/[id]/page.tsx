import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { kes } from "@/lib/shop";
import AddButtons from "@/components/AddButtons";
import CartLink from "@/components/CartLink";
import Gallery from "@/components/Gallery";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!product || product.hidden) notFound();

  const images = product.images.map((i) => i.url);
  if (images.length === 0 && product.imageUrl) images.push(product.imageUrl);

  return (
    <div className="min-h-screen bg-[#f1f1f2] text-[#282828]">
      <header className="bg-[#f68b1e] px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-xl font-bold">Secret Passion</Link>
          <CartLink />
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">
        <Link href="/" className="text-sm text-[#b35f00]">&larr; Back to shop</Link>
        <div className="mt-3 grid gap-6 rounded-md bg-white p-4 md:grid-cols-2">
          <Gallery images={images} name={product.name} />
          <div>
            <p className="text-sm text-gray-500">{product.category.name}</p>
            <h1 className="mt-1 text-2xl font-bold">{product.name}</h1>
            <p className="mt-3 text-3xl font-bold">{kes(product.price)}</p>
            <p className="mt-4 whitespace-pre-line text-sm leading-6">{product.description}</p>
            <div className="mt-6">
              <AddButtons id={product.id} name={product.name} price={product.price} soldOut={product.stock <= 0} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
