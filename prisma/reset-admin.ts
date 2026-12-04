// Use only when the owner forgets her password:
//   npx tsx prisma/reset-admin.ts her-email@example.com NewPassword123
import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/password";

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password || password.length < 8) {
    console.log("Usage: npx tsx prisma/reset-admin.ts <email> <new password of 8+ characters>");
    return;
  }
  const user = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    console.log("No admin account with that email.");
    return;
  }
  await prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash: hashPassword(password) } });
  console.log("Password changed for " + user.email);
}

main().then(() => prisma.$disconnect());
