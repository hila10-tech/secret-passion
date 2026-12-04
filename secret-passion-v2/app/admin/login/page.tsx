import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import { getAdmin, hasAdmins } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!(await hasAdmins())) redirect("/admin/setup");
  if (await getAdmin()) redirect("/admin/dashboard");
  const { error } = await searchParams;

  const field = "mt-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f1f1f2] p-4 text-[#282828]">
      <form action={login} className="w-full max-w-sm rounded-md bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">Secret Passion admin</h1>
        <p className="mt-1 text-sm text-gray-600">Log in to manage the shop.</p>
        <input type="email" name="email" required autoFocus placeholder="Email" autoComplete="username" className={field} />
        <input type="password" name="password" required placeholder="Password" autoComplete="current-password" className={field} />
        {error === "locked" && <p className="mt-2 text-sm text-red-600">Too many wrong attempts. Please wait 15 minutes and try again.</p>}
        {error === "1" && <p className="mt-2 text-sm text-red-600">Wrong email or password.</p>}
        <button className="mt-4 w-full rounded-md bg-[#f68b1e] py-3 font-semibold text-white">Log in</button>
      </form>
    </div>
  );
}
