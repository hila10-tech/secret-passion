import { redirect } from "next/navigation";
import { createFirstAdmin } from "@/app/admin/actions";
import { hasAdmins } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MESSAGES: Record<string, string> = {
  code: "That setup code is not correct.",
  name: "Please enter your name.",
  email: "Please enter a valid email address.",
  short: "The password must be at least 8 characters.",
  match: "The two passwords do not match.",
};

export default async function SetupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await hasAdmins()) redirect("/admin/login");
  const { error } = await searchParams;
  const needsCode = !!process.env.SETUP_CODE;

  const field = "mt-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f1f1f2] p-4 text-[#282828]">
      <form action={createFirstAdmin} className="w-full max-w-sm rounded-md bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">Create your admin account</h1>
        <p className="mt-1 text-sm text-gray-600">
          This page works only once. After the account is created it closes for good.
        </p>
        <input name="name" required placeholder="Your name" autoComplete="name" className={field} />
        <input type="email" name="email" required placeholder="Email" autoComplete="username" className={field} />
        <input type="password" name="password" required minLength={8} placeholder="Password (8 or more characters)" autoComplete="new-password" className={field} />
        <input type="password" name="confirm" required placeholder="Repeat the password" autoComplete="new-password" className={field} />
        {needsCode && <input name="code" required placeholder="Setup code" className={field} />}
        {error && MESSAGES[error] && <p className="mt-2 text-sm text-red-600">{MESSAGES[error]}</p>}
        <button className="mt-4 w-full rounded-md bg-[#f68b1e] py-3 font-semibold text-white">Create account</button>
      </form>
    </div>
  );
}
