import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const esc = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;

export async function GET() {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });

  const orders = await prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } });

  const head = ["Order", "Date", "Customer", "Phone", "Location", "Channel", "Status", "Payment method", "M-Pesa code", "Items", "Delivery fee", "Total", "Paid"];

  const rows = orders.map((o) => {
    const total = o.items.reduce((n, i) => n + i.price * i.quantity, 0) + o.deliveryFee;
    return [
      o.id, o.createdAt.toISOString().slice(0, 10), o.customerName, o.phone, o.location, o.channel,
      o.status, o.paymentMethod, o.mpesaCode, o.items.map((i) => `${i.quantity}x ${i.name}`).join("; "),
      o.deliveryFee, total, o.paid ? "Yes" : "No",
    ].map(esc).join(",");
  });

  const csv = "\uFEFF" + [head.map(esc).join(","), ...rows].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="secret-passion-orders.csv"',
    },
  });
}
