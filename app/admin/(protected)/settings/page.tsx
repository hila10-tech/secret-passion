import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/auth";
import {
  saveSettings, addCategory, deleteCategory, addAdmin, removeAdmin, changePassword,
} from "@/app/admin/settings-actions";

export const dynamic = "force-dynamic";

const MESSAGES: Record<string, { ok: boolean; text: string }> = {
  saved: { ok: true, text: "Saved." },
  "admin-added": { ok: true, text: "Admin account added." },
  "admin-removed": { ok: true, text: "Admin account removed." },
  "password-changed": { ok: true, text: "Your password was changed." },
  "bad-details": { ok: false, text: "Please enter a name and a valid email address." },
  short: { ok: false, text: "The password must be at least 8 characters." },
  exists: { ok: false, text: "An account with that email already exists." },
  "cant-remove": { ok: false, text: "You can't remove yourself or the last admin account." },
  "wrong-password": { ok: false, text: "Your current password is not correct." },
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  const me = await requireAdmin();
  const s = await getSettings();
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
  const admins = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } });
  const field = "w-full rounded-md border border-gray-300 px-3 py-2 text-sm";
  const note = msg ? MESSAGES[msg] : undefined;

  return (
    <div className="max-w-4xl">
      {note && (
        <p className={"mb-4 rounded-md px-3 py-2 text-sm font-semibold " + (note.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800")}>
          {note.text}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <form action={saveSettings} className="space-y-3 rounded-md bg-white p-4 text-sm">
          <h1 className="text-lg font-bold">Shop details</h1>
          <label className="block">Shop name
            <input name="shopName" defaultValue={s.shopName} className={field} />
          </label>
          <label className="block">WhatsApp number (main)
            <input name="whatsappMain" defaultValue={s.whatsappMain} inputMode="tel" className={field} />
          </label>
          <label className="block">WhatsApp number (second)
            <input name="whatsappSecond" defaultValue={s.whatsappSecond} inputMode="tel" className={field} />
          </label>
          <label className="block">Instagram username
            <input name="instagram" defaultValue={s.instagram} className={field} />
          </label>
          <label className="block">M-Pesa till or paybill number
            <input name="mpesaTill" defaultValue={s.mpesaTill} className={field} />
          </label>
          <button className="w-full rounded-md bg-[#f68b1e] py-3 font-semibold text-white">Save settings</button>
        </form>

        <section className="rounded-md bg-white p-4 text-sm">
          <h2 className="mb-2 text-lg font-bold">Categories</h2>
          <form action={addCategory} className="mb-3 flex gap-2">
            <input name="name" placeholder="New category" className={field} />
            <button className="rounded-md bg-[#282828] px-3 text-white">Add</button>
          </form>
          {categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between border-b py-2">
              <span>{c.name} <span className="text-gray-500">({c._count.products})</span></span>
              {c._count.products === 0 && (
                <form action={deleteCategory.bind(null, c.id)}>
                  <button className="text-red-600">Delete</button>
                </form>
              )}
            </div>
          ))}
          <p className="mt-2 text-xs text-gray-500">A category can only be deleted when it has no products.</p>
        </section>

        <section className="rounded-md bg-white p-4 text-sm">
          <h2 className="mb-2 text-lg font-bold">Admin accounts</h2>
          {admins.map((a) => (
            <div key={a.id} className="flex items-center justify-between border-b py-2">
              <span>{a.name} <span className="text-gray-500">({a.email})</span></span>
              {a.id !== me.id && admins.length > 1 && (
                <form action={removeAdmin.bind(null, a.id)}>
                  <button className="text-red-600">Remove</button>
                </form>
              )}
            </div>
          ))}
          <form action={addAdmin} className="mt-3 space-y-2">
            <p className="font-semibold">Add a helper (they can manage orders and products)</p>
            <input name="name" required placeholder="Name" className={field} />
            <input name="email" type="email" required placeholder="Email" className={field} />
            <input name="password" type="password" required minLength={8} placeholder="Password (8 or more characters)" className={field} />
            <button className="w-full rounded-md bg-[#282828] py-2 font-semibold text-white">Add admin</button>
          </form>
        </section>

        <form action={changePassword} className="space-y-2 rounded-md bg-white p-4 text-sm">
          <h2 className="text-lg font-bold">Change my password</h2>
          <input name="current" type="password" required placeholder="Current password" className={field} />
          <input name="next" type="password" required minLength={8} placeholder="New password (8 or more characters)" className={field} />
          <button className="w-full rounded-md bg-[#282828] py-2 font-semibold text-white">Change password</button>
        </form>
      </div>
    </div>
  );
}
