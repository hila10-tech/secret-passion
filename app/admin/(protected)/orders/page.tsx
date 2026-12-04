import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { STATUSES, kes } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;

  const orders = await prisma.order.findMany({
    where: status ? { status } : {},
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const tab = (active: boolean) =>
    "whitespace-nowrap rounded-full px-3 py-1 text-sm " + (active ? "bg-[#f68b1e] text-white" : "bg-white hover:bg-[#fde8cf]");

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Orders</h1>
        <div className="flex gap-2 text-sm">
          <Link href="/admin/orders/new" className="rounded-md bg-[#f68b1e] px-3 py-2 font-semibold text-white">Add manual order</Link>
          <a href="/admin/export" className="rounded-md bg-white px-3 py-2 font-semibold">Export to Excel</a>
        </div>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <Link href="/admin/orders" className={tab(!status)}>All</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${encodeURIComponent(s)}`} className={tab(status === s)}>
            {s}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="rounded-md bg-white p-6 text-sm">No orders here yet.</p>
      ) : (
        <div className="space-y-2">
          {orders.map((o) => {
            const total = o.items.reduce((n, i) => n + i.price * i.quantity, 0) + o.deliveryFee;
            return (
              <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center justify-between rounded-md bg-white p-4 text-sm shadow-sm">
                <div>
                  <p className="font-semibold">#{o.id} &middot; {o.customerName}</p>
                  <p className="text-gray-500">{o.createdAt.toLocaleString("en-KE")} &middot; {o.channel}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{kes(total)}</p>
                  <p className="text-[#b35f00]">{o.status}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
