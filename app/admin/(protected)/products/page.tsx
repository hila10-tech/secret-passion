import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { toggleHidden, updatePrice } from "@/app/admin/product-actions";
import DeleteButton from "@/components/DeleteButton";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="rounded-md bg-[#f68b1e] px-4 py-2 text-sm font-semibold text-white">
          Add product
        </Link>
      </div>

      {products.length === 0 && <p className="rounded-md bg-white p-6 text-sm">No products yet.</p>}

      <div className="space-y-2">
        {products.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-md bg-white p-3 text-sm shadow-sm">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded bg-[#fde8cf] font-bold text-[#b35f00]">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                p.name.charAt(0).toUpperCase()
              )}
            </div>

            <div className="min-w-[140px] flex-1">
              <p className="font-semibold">
                {p.name} {p.hidden && <span className="text-xs text-gray-500">(hidden)</span>}
              </p>
              <p className="text-gray-500">{p.category.name} &middot; Stock {p.stock}</p>
            </div>

            <form action={updatePrice.bind(null, p.id)} className="flex items-center gap-1">
              <input name="price" type="number" min={1} defaultValue={p.price} className="w-24 rounded-md border px-2 py-1" />
              <button className="rounded-md bg-[#282828] px-2 py-1 text-white">Save</button>
            </form>

            <div className="flex gap-2">
              <form action={toggleHidden.bind(null, p.id)}>
                <button className="rounded-md border px-3 py-2">{p.hidden ? "Show" : "Hide"}</button>
              </form>
              <Link href={`/admin/products/${p.id}`} className="rounded-md border px-3 py-2">Edit</Link>
              <DeleteButton id={p.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
