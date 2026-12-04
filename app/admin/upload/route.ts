import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { getAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await getAdmin())) return Response.json({ error: "Please log in again." }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "No photo received." }, { status: 400 });
  if (file.size > 2_000_000) return Response.json({ error: "That photo is too big." }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return Response.json({ error: "Please choose a photo." }, { status: 400 });

  const dir = path.join(process.cwd(), "uploads");
  const fileName = `${randomUUID()}.jpg`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), buf);
  return Response.json({ url: `/uploads/${fileName}` });
}
