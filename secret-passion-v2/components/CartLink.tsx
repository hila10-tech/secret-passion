"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#282828]">
      Cart ({count})
    </Link>
  );
}
