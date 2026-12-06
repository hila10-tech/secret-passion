"use server";

import { unlink } from "fs/promises";
import path from "path";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const UPLOADS = path.join(process.cwd(), "uploads");
const URL_RE = /^(\/uploads\/[a-f0-9-]+\.jpg|https:\/\/.*\.public\.blob\.vercel-storage\.com\/.*)$/;

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin/products");
}
async function removeImage(url: string | null | undefined) {
  if (!url) return;
  if (url.startsWith("https://")) {
    try { const { del } = await import("@vercel/blob"); await del(url); } catch {}
    return;
  }
  if (!URL_RE.test(url)) return;
  try {
    await unlink(path.join(UPLOADS, path.basename(url)));
  } catch {}
}

export async function saveProduct(formData: FormData): Promise<{ error?: string }> {
  await requireAdmin();

  const id = Number(formData.get("id")) || 0;
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = Math.floor(Number(formData.get("price")));
  const stock = Math.max(0, Math.floor(Number(formData.get("stock")) || 0));
  const categoryId = Number(formData.get("categoryId"));

  if (!name || !(price > 0) || !categoryId)
    return { error: "Please fill in the name, a price above 0, and a category." };

  let photos: string[] = [];
  try {
    const parsed = JSON.parse(String(formData.get("photos") ?? "[]"));
    if (Array.isArray(parsed)) photos = parsed;
  } catch {}
  photos = photos.filter((u): u is string => typeof u === "string" && URL_RE.test(u)).slice(0, 5);

  let productId = id;
  const oldUrls: string[] = [];

  if (id) {
    const old = await prisma.product.findUnique({ where: { id }, include: { images: true } });
    if (!old) return { error: "That product no longer exists." };
    oldUrls.push(...old.images.map((i) => i.url));
    if (old.imageUrl) oldUrls.push(old.imageUrl);
    await prisma.product.update({
      where: { id },
      data: { name, description, price, stock, categoryId, imageUrl: photos[0] ?? null },
    });
  } else {
    const created = await prisma.product.create({
      data: { name, description, price, stock, categoryId, imageUrl: photos[0] ?? null },
    });
    productId = created.id;
  }

  await prisma.productImage.deleteMany({ where: { productId } });
  if (photos.length > 0) {
    await prisma.productImage.createMany({
      data: photos.map((url, sortOrder) => ({ productId, url, sortOrder })),
    });
  }
  for (const u of oldUrls) if (!photos.includes(u)) await removeImage(u);

  refresh();
  redirect("/admin/products");
}

export async function updatePrice(id: number, formData: FormData) {
  await requireAdmin();
  const price = Math.floor(Number(formData.get("price")));
  if (!(price > 0)) return;
  await prisma.product.update({ where: { id }, data: { price } });
  refresh();
}

export async function toggleHidden(id: number) {
  await requireAdmin();
  const p = await prisma.product.findUnique({ where: { id } });
  if (!p) return;
  await prisma.product.update({ where: { id }, data: { hidden: !p.hidden } });
  refresh();
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const p = await prisma.product.findUnique({ where: { id }, include: { images: true } });
  if (!p) return;
  await prisma.product.delete({ where: { id } });
  for (const u of [...p.images.map((i) => i.url), ...(p.imageUrl ? [p.imageUrl] : [])]) await removeImage(u);
  refresh();
  redirect("/admin/products");
}
