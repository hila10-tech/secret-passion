"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { placeOrder } from "@/app/actions";
import { kes } from "@/lib/shop";

export default function CartPage() {
  const { items, total, setQty, remove, clear } = useCart();
  const [form, setForm] = useState({ customerName: "", phone: "", location: "", note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ orderId: number; url: string } | null>(null);

  const input = "w-full rounded-md border border-gray-300 px-3 py-2 text-sm";

  async function submit() {
    setError("");
    setBusy(true);
    try {
      const res = await placeOrder({
        ...form,
        items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
      });
      if (!res.ok) {
        setError(res.error);
      } else {
        setDone({ orderId: res.orderId, url: res.url });
        clear();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen bg-[#f1f1f2] text-[#282828]">
      <header className="bg-[#f68b1e] px-4 py-3">
        <div className="mx-auto max-w-4xl">
          <Link href="/" className="text-xl font-bold">Secret Passion</Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">
        {done ? (
          <div className="rounded-md bg-white p-6 text-center">
            <h1 className="text-xl font-bold">Order #{done.orderId} saved</h1>
            <p className="mt-2 text-sm">
              Tap the button to send your order to us on WhatsApp. We will confirm delivery and payment details with you there.
            </p>
            <a href={done.url} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-md bg-[#25d366] px-6 py-3 font-semibold text-[#282828]">
              Send order on WhatsApp
            </a>
            <div className="mt-4">
              <Link href="/" className="text-sm text-[#b35f00]">Continue shopping</Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-md bg-white p-6 text-center">
            <p>Your cart is empty.</p>
            <Link href="/" className="mt-3 inline-block text-[#b35f00]">Go to the shop</Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-md bg-white p-4">
              <h1 className="mb-3 text-lg font-bold">Your cart</h1>
              {items.map((i) => (
                <div key={i.id} className="flex items-center justify-between border-b py-3 text-sm">
                  <div>
                    <p className="font-semibold">{i.name}</p>
                    <p>{kes(i.price)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQty(i.id, i.quantity - 1)} className="h-8 w-8 rounded border">-</button>
                    <span>{i.quantity}</span>
                    <button onClick={() => setQty(i.id, i.quantity + 1)} className="h-8 w-8 rounded border">+</button>
                    <button onClick={() => remove(i.id)} className="ml-2 text-red-600">Remove</button>
                  </div>
                </div>
              ))}
              <p className="mt-3 text-right text-lg font-bold">Total: {kes(total)}</p>
              <p className="text-right text-xs text-gray-500">Delivery fee is confirmed on WhatsApp.</p>
            </section>

            <section className="rounded-md bg-white p-4">
              <h2 className="mb-3 text-lg font-bold">Your details</h2>
              <div className="space-y-3">
                <input className={input} placeholder="Full name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
                <input className={input} placeholder="Phone number" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input className={input} placeholder="Delivery location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                <textarea className={input} rows={3} placeholder="Note (size, colour, anything else)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button onClick={submit} disabled={busy} className="w-full rounded-md bg-[#f68b1e] py-3 font-semibold text-white disabled:opacity-60">
                  {busy ? "Saving..." : "Place order"}
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
