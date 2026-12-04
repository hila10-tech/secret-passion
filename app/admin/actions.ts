"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  startSession, endSession, requireAdmin, hasAdmins,
  ipKey, isLocked, recordFailure, clearFailures,
} from "@/lib/auth";
import { STATUSES, STOCK_HELD } from "@/lib/shop";

const DUMMY_HASH = "00".repeat(16) + ":" + "00".repeat(64);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const keys = [await ipKey(), `email:${email}`];

  if (isLocked(keys)) redirect("/admin/login?error=locked");

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const ok = verifyPassword(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) {
    recordFailure(keys);
    redirect("/admin/login?error=1");
  }

  clearFailures(keys);
  await startSession(user.id);
  redirect("/admin/dashboard");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function createFirstAdmin(formData: FormData) {
  if (await hasAdmins()) redirect("/admin/login");

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const code = String(formData.get("code") ?? "");

  const required = process.env.SETUP_CODE ?? "";
  if (required && code !== required) redirect("/admin/setup?error=code");
  if (!name) redirect("/admin/setup?error=name");
  if (!EMAIL_RE.test(email)) redirect("/admin/setup?error=email");
  if (password.length < 8) redirect("/admin/setup?error=short");
  if (password !== confirm) redirect("/admin/setup?error=match");

  const user = await prisma.adminUser.create({
    data: { name, email, passwordHash: hashPassword(password) },
  });
  await startSession(user.id);
  redirect("/admin/dashboard");
}

export async function updateOrder(orderId: number, formData: FormData) {
  await requireAdmin();

  const status = String(formData.get("status") ?? "");
  if (!STATUSES.includes(status)) return;

  const deliveryFee = Math.max(0, Math.floor(Number(formData.get("deliveryFee")) || 0));
  const paymentMethod = String(formData.get("paymentMethod") ?? "M-Pesa");
  const mpesaCode = String(formData.get("mpesaCode") ?? "").trim().toUpperCase();
  const privateNotes = String(formData.get("privateNotes") ?? "");

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) return;

    const shouldHold = STOCK_HELD.includes(status);

    if (shouldHold && !order.stockDeducted) {
      for (const item of order.items) {
        if (item.productId)
          await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
      }
    } else if (!shouldHold && order.stockDeducted) {
      for (const item of order.items) {
        if (item.productId)
          await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      }
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        status,
        deliveryFee,
        paymentMethod,
        mpesaCode,
        privateNotes,
        paid: status === "Paid" || status === "Delivered",
        stockDeducted: shouldHold,
      },
    });
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/");
}
