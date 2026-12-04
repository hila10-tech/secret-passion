"use server";

import { prisma } from "@/lib/prisma";
import { kes, toIntlPhone } from "@/lib/shop";
import { getSettings } from "@/lib/settings";

type Input = {
  customerName: string;
  phone: string;
  location: string;
  note: string;
  items: { id: number; quantity: number }[];
};

export async function placeOrder(input: Input) {
  const customerName = input.customerName.trim().slice(0, 100);
  const phone = input.phone.trim().slice(0, 30);
  const location = input.location.trim().slice(0, 200);
  const note = input.note.trim().slice(0, 500);

  if (!customerName || !phone || !location)
    return { ok: false as const, error: "Please fill in your name, phone and delivery location." };
  if (!input.items.length || input.items.length > 30)
    return { ok: false as const, error: "Your cart is empty." };

  const ids = input.items.map((i) => i.id);
  const products = await prisma.product.findMany({ where: { id: { in: ids }, hidden: false } });

  const lines = [];
  for (const item of input.items) {
    const p = products.find((x) => x.id === item.id);
    if (!p)
      return { ok: false as const, error: "An item in your cart is no longer available. Please remove it and try again." };
    const quantity = Math.min(99, Math.max(1, Math.floor(Number(item.quantity)) || 1));
    lines.push({ productId: p.id, name: p.name, price: p.price, quantity });
  }

  const order = await prisma.order.create({
    data: { customerName, phone, location, note, channel: "Website", items: { create: lines } },
  });

  const s = await getSettings();
  const total = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const itemsText = lines.map((l) => `${l.quantity}x ${l.name}`).join(", ");
  const message =
    `Hi ${s.shopName}, I'm ${customerName}. Order #${order.id}: ${itemsText}. ` +
    `Total ${kes(total)} (delivery fee to be confirmed). ` +
    `Location: ${location}. Phone: ${phone}.` +
    (note ? ` Note: ${note}` : "");

  return {
    ok: true as const,
    orderId: order.id,
    total,
    url: `https://wa.me/${toIntlPhone(s.whatsappMain)}?text=${encodeURIComponent(message)}`,
  };
}
