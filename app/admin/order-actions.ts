"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function createManualOrder(formData: FormData) {
  await requireAdmin();

  const customerName = String(formData.get("customerName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const channel = String(formData.get("channel") ?? "WhatsApp");

  const wanted: { id: number; quantity: number }[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("qty_")) {
      const quantity = Math.min(99, Math.floor(Number(value)));
      if (quantity > 0) wanted.push({ id: Number(key.slice(4)), quantity });
    }
  }

  if (!customerName || !phone || wanted.length === 0) redirect("/admin/orders/new?error=1");

  const products = await prisma.product.findMany({ where: { id: { in: wanted.map((w) => w.id) } } });
  const lines = wanted.flatMap((w) => {
    const p = products.find((x) => x.id === w.id);
    return p ? [{ productId: p.id, name: p.name, price: p.price, quantity: w.quantity }] : [];
  });
  if (lines.length === 0) redirect("/admin/orders/new?error=1");

  const order = await prisma.order.create({
    data: { customerName, phone, location, channel, status: "Contacted", items: { create: lines } },
  });
  redirect(`/admin/orders/${order.id}`);
}
