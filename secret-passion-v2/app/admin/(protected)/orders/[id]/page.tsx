import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateOrder } from "@/app/admin/actions";
import { getSettings } from "@/lib/settings";
import { STATUSES, kes, toIntlPhone } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) notFound();

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) notFound();

  const s = await getSettings();
  const subtotal = order.items.reduce((n, i) => n + i.price * i.quantity, 0);
  const total = subtotal + order.deliveryFee;

  const pay = s.mpesaTill
    ? ` To pay, send ${kes(total)} by M-Pesa to Till/Paybill ${s.mpesaTill}, then reply with the M-Pesa message.`
    : "";
  const message =
    `Hi ${order.customerName}, this is ${s.shopName} about your order #${order.id}. ` +
    `Your total is ${kes(total)}.${pay} Please confirm your delivery location.`;
  const waUrl = `https://wa.me/${toIntlPhone(order.phone)}?text=${encodeURIComponent(message)}`;

  const field = "w-full rounded-md border border-gray-300 px-3 py-2 text-sm";

  return (
    <div>
      <Link href="/admin/orders" className="text-sm text-[#b35f00]">&larr; Back to orders</Link>
      <h1 className="mt-2 text-xl font-bold">
        Order #{order.id} <span className="text-[#b35f00]">({order.status})</span>
      </h1>
      <p className="text-sm text-gray-500">{order.createdAt.toLocaleString("en-KE")} &middot; {order.channel}</p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="rounded-md bg-white p-4 text-sm">
          <h2 className="mb-2 font-bold">Customer</h2>
          <p>{order.customerName}</p>
          <p>{order.phone}</p>
          <p>{order.location}</p>
          {order.note && <p className="mt-2 italic">Note: {order.note}</p>}
          <a href={waUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block rounded-md bg-[#25d366] px-4 py-2 font-semibold text-[#282828]">
            Message on WhatsApp
          </a>

          <h2 className="mb-2 mt-5 font-bold">Items</h2>
          {order.items.map((i) => (
            <div key={i.id} className="flex justify-between border-b py-2">
              <span>{i.quantity} x {i.name}</span>
              <span>{kes(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between py-2">
            <span>Delivery fee</span>
            <span>{kes(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between py-2 text-base font-bold">
            <span>Total</span>
            <span>{kes(total)}</span>
          </div>
          <p className="text-xs text-gray-500">Prices are as they were when the order was placed.</p>
        </section>

        <form action={updateOrder.bind(null, order.id)} className="space-y-3 rounded-md bg-white p-4 text-sm">
          <h2 className="font-bold">Update order</h2>

          <label className="block">Status
            <select name="status" defaultValue={order.status} className={field}>
              {STATUSES.map((st) => (<option key={st}>{st}</option>))}
            </select>
          </label>
          <label className="block">Delivery fee (KES)
            <input name="deliveryFee" type="number" min={0} defaultValue={order.deliveryFee} className={field} />
          </label>
          <label className="block">Payment method
            <select name="paymentMethod" defaultValue={order.paymentMethod} className={field}>
              <option>M-Pesa</option>
              <option>Cash on delivery</option>
            </select>
          </label>
          <label className="block">M-Pesa code
            <input name="mpesaCode" defaultValue={order.mpesaCode} placeholder="e.g. SLK4X9ABCD" className={field} />
          </label>
          <label className="block">Private notes (customers never see this)
            <textarea name="privateNotes" rows={3} defaultValue={order.privateNotes} className={field} />
          </label>

          <button className="w-full rounded-md bg-[#f68b1e] py-3 font-semibold text-white">Save changes</button>
          <p className="text-xs text-gray-500">
            Stock goes down when you move an order to Awaiting payment, and comes back if you cancel it.
          </p>
        </form>
      </div>
    </div>
  );
}
