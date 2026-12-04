import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";

const COOKIE = "sp_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const secret = () => process.env.AUTH_SECRET ?? "";

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export async function startSession(userId: number) {
  const payload = `${userId}.${Date.now() + MAX_AGE * 1000}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function getAdmin() {
  if (secret().length < 16) return null;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [id, exp, sig] = parts;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(`${id}.${exp}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(exp) < Date.now()) return null;
  return prisma.adminUser.findUnique({ where: { id: Number(id) } });
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function hasAdmins() {
  return (await prisma.adminUser.count()) > 0;
}

// Lock out repeated wrong passwords (kept in memory, resets when the server restarts)
const fails = new Map<string, { count: number; until: number }>();

export async function ipKey() {
  const h = await headers();
  return "ip:" + (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
}

export function isLocked(keys: string[]) {
  return keys.some((k) => (fails.get(k)?.until ?? 0) > Date.now());
}

export function recordFailure(keys: string[]) {
  for (const k of keys) {
    const f = fails.get(k) ?? { count: 0, until: 0 };
    f.count += 1;
    if (f.count >= 5) {
      f.count = 0;
      f.until = Date.now() + 15 * 60 * 1000;
    }
    fails.set(k, f);
  }
}

export function clearFailures(keys: string[]) {
  keys.forEach((k) => fails.delete(k));
}
