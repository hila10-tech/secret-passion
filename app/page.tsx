import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { toIntlPhone } from "@/lib/shop";
import { getSettings } from "@/lib/settings";
import ProductCard from "@/components/ProductCard";
import CartLink from "@/components/CartLink";
import InstallButton from "@/components/InstallButton";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const s = await getSettings();

  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });

  const products = await prisma.product.findMany({
    where: {
      hidden: false,
      ...(category ? { category: { name: category } } : {}),
      ...(q ? { name: { contains: q } } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const chip = (active: boolean) =>
    "whitespace-nowrap rounded-full px-3 py-1 text-sm " +
    (active ? "bg-[#f68b1e] text-white" : "bg-white text-[#282828] hover:bg-[#fde8cf]");

  return (
    <div className="min-h-screen bg-[#f1f1f2] text-[#282828]">
      <header className="bg-[#f68b1e] px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
          <Link href="/" className="text-xl font-bold">
            {s.shopName}
          </Link>
          <form action="/" className="flex min-w-[200px] flex-1">
            <input
              name="q"
              defaultValue={q ?? ""}
              placeholder="Search products"
              className="w-full rounded-l-md bg-white px-3 py-2 text-sm outline-none"
            />
            {category && <input type="hidden" name="category" value={category} />}
            <button className="rounded-r-md bg-[#282828] px-4 text-sm font-semibold text-white">Search</button>
          </form>
          <CartLink />
        </div>
      </header>

      <main className="mx-auto max-w-6xl gap-4 p-4 md:flex">
        <aside className="md:w-56 md:shrink-0">
          <div className="hidden rounded-md bg-white p-2 md:block">
            <Link
              href="/"
              className={"block rounded px-3 py-2 text-sm " + (!category ? "bg-[#fde8cf] font-semibold" : "hover:bg-[#f1f1f2]")}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/?category=${encodeURIComponent(c.name)}`}
                className={"block rounded px-3 py-2 text-sm " + (category === c.name ? "bg-[#fde8cf] font-semibold" : "hover:bg-[#f1f1f2]")}
              >
                {c.name}
              </Link>
            ))}
          </div>

          <div className="mb-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
            <Link href="/" className={chip(!category)}>All</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/?category=${encodeURIComponent(c.name)}`} className={chip(category === c.name)}>
                {c.name}
              </Link>
            ))}
          </div>
        </aside>

        <section className="flex-1">
          <h2 className="mb-3 text-lg font-bold">{category ?? "All products"}</h2>
          {products.length === 0 ? (
            <p className="rounded-md bg-white p-6 text-sm">No products found.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} id={p.id} name={p.name} price={p.price} stock={p.stock} imageUrl={p.imageUrl} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-6 bg-[#282828] px-4 py-6 text-center text-white">
        <p className="mb-3 font-semibold">Order or ask us anything</p>
        <div className="flex flex-wrap justify-center gap-3 text-sm">
          <a href={`https://wa.me/${toIntlPhone(s.whatsappMain)}`} className="rounded-md bg-[#25d366] px-4 py-2 font-semibold text-[#282828]">
            WhatsApp {s.whatsappMain}
          </a>
          {s.whatsappSecond && (
            <a href={`https://wa.me/${toIntlPhone(s.whatsappSecond)}`} className="rounded-md bg-[#25d366] px-4 py-2 font-semibold text-[#282828]">
              WhatsApp {s.whatsappSecond}
            </a>
          )}
          <a href={`https://instagram.com/${s.instagram}`} className="rounded-md bg-[#f68b1e] px-4 py-2 font-semibold text-[#282828]">
            Instagram
          </a>
          <InstallButton />
        </div>
      </footer>
    </div>
  );
}
