"use client";

import { deleteProduct } from "@/app/admin/product-actions";

export default function DeleteButton({ id }: { id: number }) {
  return (
    <button
      type="button"
      onClick={async () => {
        if (confirm("Delete this product? Past orders keep its name and price.")) {
          await deleteProduct(id);
        }
      }}
      className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-600"
    >
      Delete
    </button>
  );
}
