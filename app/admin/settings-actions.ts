"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const data = {
    shopName: get("shopName") || "Secret Passion",
    whatsappMain: get("whatsappMain"),
    whatsappSecond: get("whatsappSecond"),
    instagram: get("instagram").replace(/^@/, ""),
    mpesaTill: get("mpesaTill"),
  };
  await prisma.setting.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  revalidatePath("/", "layout");
  redirect("/admin/settings?msg=saved");
}

export async function addCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const exists = await prisma.category.findUnique({ where: { name } });
  if (exists) return;
  const max = await prisma.category.aggregate({ _max: { sortOrder: true } });
  await prisma.category.create({ data: { name, sortOrder: (max._max.sortOrder ?? 0) + 1 } });
  revalidatePath("/", "layout");
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) return;
  await prisma.category.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function addAdmin(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!name || !EMAIL_RE.test(email)) redirect("/admin/settings?msg=bad-details");
  if (password.length < 8) redirect("/admin/settings?msg=short");
  if (await prisma.adminUser.findUnique({ where: { email } })) redirect("/admin/settings?msg=exists");
  await prisma.adminUser.create({ data: { name, email, passwordHash: hashPassword(password) } });
  redirect("/admin/settings?msg=admin-added");
}

export async function removeAdmin(id: number) {
  const me = await requireAdmin();
  const total = await prisma.adminUser.count();
  if (id === me.id || total <= 1) redirect("/admin/settings?msg=cant-remove");
  await prisma.adminUser.delete({ where: { id } });
  redirect("/admin/settings?msg=admin-removed");
}

export async function changePassword(formData: FormData) {
  const me = await requireAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  if (!verifyPassword(current, me.passwordHash)) redirect("/admin/settings?msg=wrong-password");
  if (next.length < 8) redirect("/admin/settings?msg=short");
  await prisma.adminUser.update({ where: { id: me.id }, data: { passwordHash: hashPassword(next) } });
  redirect("/admin/settings?msg=password-changed");
}
