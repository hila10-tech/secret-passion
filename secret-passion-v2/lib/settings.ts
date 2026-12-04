import { prisma } from "@/lib/prisma";

export function getSettings() {
  return prisma.setting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}
