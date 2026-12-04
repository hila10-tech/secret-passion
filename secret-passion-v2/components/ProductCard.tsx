import Link from "next/link";
import { kes } from "@/lib/shop";

type Props = { id: number; name: string; price: number; stock: number; imageUrl: string | null };

export default function ProductCard({ id, name, price, stock, imageUrl }: Props) {
  const soldOut = stock <= 0;
  return (
    <Link href={`/product/${id}`} className="block overflow-hidden rounded-md bg-white shadow-sm">
      <div className="flex aspect-square items-center justify-center bg-[#fde8cf]">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-5xl font-bold text-[#f68b1e]">{name.charAt(0).toUpperCase()}</span>
        )}
      </div>
      <div className="p-3">
        <h3 className="truncate text-sm text-[#282828]">{name}</h3>
        <p className="mt-1 text-lg font-bold text-[#282828]">{kes(price)}</p>
        {soldOut ? (
          <p className="mt-1 text-xs font-semibold text-red-600">Sold out</p>
        ) : stock <= 5 ? (
          <p className="mt-1 text-xs font-semibold text-[#b35f00]">Only {stock} left</p>
        ) : null}
      </div>
    </Link>
  );
}
