"use client";

import { useState } from "react";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);

  if (images.length === 0)
    return (
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-[#fde8cf]">
        <span className="text-8xl font-bold text-[#f68b1e]">{name.charAt(0).toUpperCase()}</span>
      </div>
    );

  return (
    <div>
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-[#fde8cf]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[current]} alt={name} className="h-full w-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {images.map((url, i) => (
            <button
              key={url}
              onClick={() => setCurrent(i)}
              className={"h-16 w-16 shrink-0 overflow-hidden rounded border-2 " + (i === current ? "border-[#f68b1e]" : "border-transparent")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
