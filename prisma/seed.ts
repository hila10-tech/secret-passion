import { prisma } from "../lib/prisma";

const categories = [
  "Women clothes", "Kids clothes", "Men shoes", "Women accessories",
  "Men accessories", "Wigs and tools", "Beauty", "Personal care",
  "Smartwatches", "Phone gadgets", "Laptops and tablets", "Storage devices",
  "Appliances", "Kitchen", "Home", "Furniture", "Toys and games",
  "Kids and baby products", "Health care",
];

async function main() {
  for (const [i, name] of categories.entries()) {
    await prisma.category.upsert({
      where: { name },
      update: { sortOrder: i },
      create: { name, sortOrder: i },
    });
  }

  const women = await prisma.category.findUniqueOrThrow({ where: { name: "Women clothes" } });

  if ((await prisma.product.count()) === 0) {
    await prisma.product.create({
      data: {
        name: "Bra",
        price: 600,
        stock: 20,
        description: "Comfortable everyday bra. Tell us your size in the order note.",
        categoryId: women.id,
      },
    });
    await prisma.product.create({
      data: {
        name: "Cup E bra",
        price: 600,
        stock: 15,
        description: "Full-coverage cup E bra with wide straps. Tell us your size in the order note.",
        categoryId: women.id,
      },
    });
  }
  await prisma.setting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  console.log("Seed done");
}

main().then(() => prisma.$disconnect());
