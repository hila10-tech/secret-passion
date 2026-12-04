import { prisma } from "@/lib/prisma";
import { kes, toIntlPhone } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const orders = await prisma.order.findMany({
    where: { status: { not: "Cancelled" } },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const map = new Map<string, { name: string; phone: string; orders: number; spent: number }>();
  for (const o of orders) {
    const total = o.items.reduce((n, i) => n + i.price * i.quantity, 0) + o.deliveryFee;
    const key = toIntlPhone(o.phone);
    const c = map.get(key);
    if (!c) map.set(key, { name: o.customerName, phone: o.phone, orders: 1, spent: o.paid ? total : 0 });
    else {
      c.orders += 1;
      if (o.paid) c.spent += total;
    }
  }
  const customers = [...map.values()].sort((a, b) => b.spent - a.spent || b.orders - a.orders);

  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">Customers ({customers.length})</h1>
      {customers.length === 0 && <p className="rounded-md bg-white p-6 text-sm">No customers yet.</p>}
      <div className="space-y-2">
        {customers.map((c) => (
          <div key={c.phone} className="flex items-center justify-between rounded-md bg-white p-4 text-sm shadow-sm">
            <div>
              <p className="font-semibold">{c.name}</p>
              <p className="text-gray-500">{c.phone}</p>
            </div>
            <div className="text-right">
              <p className="font-bold">{kes(c.spent)} paid</p>
              <p className="text-gray-500">{c.orders} order{c.orders > 1 ? "s" : ""}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
