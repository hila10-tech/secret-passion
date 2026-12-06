import { put } from "@vercel/blob";
import { getAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await getAdmin())) return Response.json({ error: "Please log in again." }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file") || form.get("image");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "No photo received." }, { status: 400 });
  if (file.size > 4_000_000) return Response.json({ error: "That photo is too big." }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "jpg";
  const contentType = file.type || "image/jpeg";

  const blob = await put(`uploads/${crypto.randomUUID()}.${safeExt}`, buf, {
    access: "public",
    contentType,
  });

  return Response.json({ url: blob.url });
}