import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const secret = process.env.ADMIN_BOOTSTRAP_SECRET;
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL;
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!secret || secret.length < 32) throw new Error("ADMIN_BOOTSTRAP_SECRET must be at least 32 characters");
  if (!email || !password) throw new Error("ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD are required");
  const existing = await prisma.user.count({ where: { roles: { some: { role: { name: "SUPER_ADMIN" } } } } });
  if (existing > 0) throw new Error("A super-administrator already exists; bootstrap is disabled");

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const role = await prisma.role.upsert({ where: { name: "SUPER_ADMIN" }, update: {}, create: { name: "SUPER_ADMIN", description: "Root platform administrator" } });
  const user = await prisma.user.upsert({
    where: { normalizedEmail },
    update: { accountStatus: "ACTIVE", emailVerified: new Date(), passwordHash },
    create: { name: "Super Administrator", email, normalizedEmail, emailVerified: new Date(), accountStatus: "ACTIVE", passwordHash },
  });
  await prisma.userRole.upsert({ where: { userId_roleId: { userId: user.id, roleId: role.id } }, update: {}, create: { userId: user.id, roleId: role.id } });
  await prisma.adminAuditLog.create({ data: { actorId: user.id, action: "SUPER_ADMIN_BOOTSTRAPPED", targetType: "User", targetId: user.id, reason: "One-time secure bootstrap" } });
  console.log("Super administrator bootstrapped securely.");
}

main().finally(() => prisma.$disconnect()).catch((error) => { console.error(error.message); process.exit(1); });
