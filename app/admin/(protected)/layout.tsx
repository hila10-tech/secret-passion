import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/admin/actions";
import InstallButton from "@/components/InstallButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const link = "whitespace-nowrap text-sm hover:text-[#f68b1e]";

  return (
    <div className="min-h-screen bg-[#f1f1f2] text-[#282828]">
      <header className="bg-[#282828] px-4 py-3 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[#f68b1e]">Secret Passion admin</span>
          <div className="flex items-center gap-3 text-sm">
            <InstallButton />
            <span className="text-gray-300">{admin.name}</span>
            <form action={logout}>
              <button className="underline">Log out</button>
            </form>
          </div>
        </div>
        <nav className="mx-auto mt-2 flex max-w-5xl gap-5 overflow-x-auto">
          <Link href="/admin/dashboard" className={link}>Today</Link>
          <Link href="/admin/orders" className={link}>Orders</Link>
          <Link href="/admin/products" className={link}>Products</Link>
          <Link href="/admin/customers" className={link}>Customers</Link>
          <Link href="/admin/settings" className={link}>Settings</Link>
          <Link href="/" className={link}>View shop</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-4">{children}</main>
    </div>
  );
}
