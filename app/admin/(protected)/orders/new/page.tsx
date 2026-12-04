import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createManualOrder } from "@/app/admin/order-actions";
import { kes } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function NewOrder({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });
  const field = "w-full rounded-md border border-gray-300 px-3 py-2 text-sm";

  return (
    <div className="max-w-xl">
      <Link href="/admin/orders" className="text-sm text-[#b35f00]">&larr; Back to orders</Link>
      <h1 className="my-3 text-xl font-bold">Add manual order</h1>

      <form action={createManualOrder} className="space-y-3 rounded-md bg-white p-4 text-sm">
        <input name="customerName" required placeholder="Customer name" className={field} />
        <input name="phone" required placeholder="Phone number" inputMode="tel" className={field} />
        <input name="location" placeholder="Delivery location" className={field} />
        <select name="channel" className={field}>
          <option>WhatsApp</option>
          <option>Instagram</option>
          <option>Phone call</option>
          <option>In person</option>
        </select>

        <p className="pt-2 font-bold">Items (enter quantities)</p>
        {products.length === 0 && <p>Add a product first.</p>}
        {products.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-3 border-b pb-2">
            <span>{p.name} <span className="text-gray-500">({kes(p.price)})</span></span>
            <input name={`qty_${p.id}`} type="number" min={0} defaultValue={0} className="w-20 rounded-md border px-2 py-1" />
          </div>
        ))}

        {error && <p className="text-red-600">Add the name, phone and at least one item.</p>}
        <button className="w-full rounded-md bg-[#f68b1e] py-3 font-semibold text-white">Save order</button>
      </form>
    </div>
  );
}
