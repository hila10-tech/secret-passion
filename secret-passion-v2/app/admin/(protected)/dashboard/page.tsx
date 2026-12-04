import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { kes } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [newCount, awaiting, paidOrders, lowStock, best] = await Promise.all([
    prisma.order.count({ where: { status: "New" } }),
    prisma.order.count({ where: { status: "Awaiting payment" } }),
    prisma.order.findMany({ where: { paid: true, createdAt: { gte: monthStart } }, include: { items: true } }),
    prisma.product.findMany({ where: { hidden: false, stock: { lte: 5 } }, orderBy: { stock: "asc" } }),
    prisma.orderItem.groupBy({
      by: ["name"],
      where: { order: { status: { not: "Cancelled" } } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const paidThisMonth = paidOrders.reduce(
    (n, o) => n + o.items.reduce((m, i) => m + i.price * i.quantity, 0) + o.deliveryFee,
    0
  );
  const card = "rounded-md bg-white p-4 shadow-sm";

  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">Today</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Link href="/admin/orders?status=New" className={card}>
          <p className="text-3xl font-bold text-[#b35f00]">{newCount}</p>
          <p className="text-sm">New orders</p>
        </Link>
        <Link href="/admin/orders?status=Awaiting%20payment" className={card}>
          <p className="text-3xl font-bold">{awaiting}</p>
          <p className="text-sm">Awaiting payment</p>
        </Link>
        <div className={card + " col-span-2"}>
          <p className="text-3xl font-bold">{kes(paidThisMonth)}</p>
          <p className="text-sm">Paid this month</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <section className={card}>
          <h2 className="mb-2 font-bold">Low stock (5 or less)</h2>
          {lowStock.length === 0 && <p className="text-sm text-gray-500">All products are well stocked.</p>}
          {lowStock.map((p) => (
            <Link key={p.id} href={`/admin/products/${p.id}`} className="flex justify-between border-b py-2 text-sm">
              <span>{p.name}</span>
              <span className="font-semibold text-red-600">{p.stock} left</span>
            </Link>
          ))}
        </section>

        <section className={card}>
          <h2 className="mb-2 font-bold">Best sellers</h2>
          {best.length === 0 && <p className="text-sm text-gray-500">No sales yet.</p>}
          {best.map((b) => (
            <div key={b.name} className="flex justify-between border-b py-2 text-sm">
              <span>{b.name}</span>
              <span className="font-semibold">{b._sum.quantity} sold</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
