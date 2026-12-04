"use client";

import { useRef, useState } from "react";
import { saveProduct } from "@/app/admin/product-actions";

type Props = {
  categories: { id: number; name: string }[];
  product?: {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    categoryId: number;
    photos: string[];
  };
};

const MAX_PHOTOS = 5;

async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("compress"))), "image/jpeg", 0.8)
  );
}

export default function ProductForm({ categories, product }: Props) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<string[]>(product?.photos ?? []);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const field = "w-full rounded-md border border-gray-300 px-3 py-2 text-sm";

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    setError("");
    for (const file of files) {
      setUploading((n) => n + 1);
      try {
        const blob = await compress(file);
        const fd = new FormData();
        fd.set("file", blob, "photo.jpg");
        const res = await fetch("/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
        setPhotos((cur) => (cur.length >= MAX_PHOTOS ? cur : [...cur, data.url]));
      } catch (err) {
        setError(err instanceof Error && err.message !== "compress" ? err.message : "Could not use that photo. Try another one.");
      }
      setUploading((n) => n - 1);
    }
  }

  const makeMain = (i: number) =>
    setPhotos((cur) => [cur[i], ...cur.filter((_, idx) => idx !== i)]);
  const removePhoto = (i: number) => setPhotos((cur) => cur.filter((_, idx) => idx !== i));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    fd.set("photos", JSON.stringify(photos));
    const res = await saveProduct(fd);
    if (res?.error) {
      setError(res.error);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-md bg-white p-4 text-sm">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div>
        <p className="mb-2 font-semibold">Photos ({photos.length}/{MAX_PHOTOS})</p>
        <div className="flex flex-wrap gap-2">
          {photos.map((url, i) => (
            <div key={url} className="w-24">
              <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-md bg-[#fde8cf]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                {i === 0 && (
                  <span className="absolute left-1 top-1 rounded bg-[#282828] px-1.5 py-0.5 text-[10px] font-semibold text-white">Main</span>
                )}
              </div>
              <div className="mt-1 flex justify-between text-xs">
                {i > 0 ? (
                  <button type="button" onClick={() => makeMain(i)} className="text-[#b35f00]">Make main</button>
                ) : (
                  <span />
                )}
                <button type="button" onClick={() => removePhoto(i)} className="text-red-600">Remove</button>
              </div>
            </div>
          ))}
          {uploading > 0 && (
            <div className="flex h-24 w-24 items-center justify-center rounded-md bg-gray-100 text-xs text-gray-500">Uploading...</div>
          )}
          {photos.length === 0 && uploading === 0 && (
            <div className="flex h-24 w-40 items-center justify-center rounded-md bg-[#fde8cf] px-2 text-center text-gray-600">No photo yet</div>
          )}
        </div>

        {photos.length < MAX_PHOTOS && (
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => camera.current?.click()} className="rounded-md bg-[#282828] px-3 py-2 text-white">
              Take photo
            </button>
            <button type="button" onClick={() => gallery.current?.click()} className="rounded-md border px-3 py-2">
              Upload photos
            </button>
          </div>
        )}
        <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
        <input ref={gallery} type="file" accept="image/*" multiple hidden onChange={pick} />
      </div>

      <label className="block">
        Product name
        <input name="name" required defaultValue={product?.name} className={field} />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          Price (KES)
          <input name="price" type="number" min={1} required defaultValue={product?.price} className={field} />
        </label>
        <label className="block">
          Stock
          <input name="stock" type="number" min={0} defaultValue={product?.stock ?? 1} className={field} />
        </label>
      </div>

      <label className="block">
        Category
        <select name="categoryId" required defaultValue={product?.categoryId ?? ""} className={field}>
          <option value="" disabled>Choose a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>

      <label className="block">
        Description
        <textarea name="description" rows={4} defaultValue={product?.description} className={field} />
      </label>

      {error && <p className="text-red-600">{error}</p>}

      <button disabled={busy || uploading > 0} className="w-full rounded-md bg-[#f68b1e] py-3 font-semibold text-white disabled:opacity-60">
        {busy ? "Saving..." : uploading > 0 ? "Uploading photos..." : product ? "Save changes" : "Publish"}
      </button>
    </form>
  );
}
