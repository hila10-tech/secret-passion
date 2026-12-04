"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";

type Props = { id: number; name: string; price: number; soldOut: boolean };

export default function AddButtons({ id, name, price, soldOut }: Props) {
  const { add } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  if (soldOut) return <p className="font-semibold text-red-600">This item is sold out.</p>;

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => {
          add({ id, name, price });
          router.push("/cart");
        }}
        className="rounded-md bg-[#f68b1e] px-6 py-3 font-semibold text-white"
      >
        Order this item
      </button>
      <button
        onClick={() => {
          add({ id, name, price });
          setAdded(true);
          setTimeout(() => setAdded(false), 1500);
        }}
        className="rounded-md border border-[#f68b1e] px-6 py-3 font-semibold text-[#f68b1e]"
      >
        {added ? "Added" : "Add to cart"}
      </button>
    </div>
  );
}
