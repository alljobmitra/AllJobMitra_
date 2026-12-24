import "dotenv/config";
import { PrismaClient, RoleName } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const categories = [
  ["Electrician", "electrician", "Wrench", 1],
  ["Plumber", "plumber", "Droplets", 2],
  ["Carpenter", "carpenter", "Hammer", 3],
  ["Painter", "painter", "Paintbrush", 4],
  ["AC Technician", "ac-technician", "Snowflake", 5],
  ["Appliance Repair", "appliance-repair", "Cog", 6],
  ["Cleaner", "cleaner", "Sparkles", 7],
  ["Housekeeper", "housekeeper", "Home", 8],
  ["Driver", "driver", "Car", 9],
  ["Mechanic", "mechanic", "Settings", 10],
  ["Mason", "mason", "BrickWall", 11],
  ["Construction Worker", "construction-worker", "HardHat", 12],
  ["Cook", "cook", "CookingPot", 13],
  ["Home Tutor", "home-tutor", "BookOpen", 14],
  ["Security Professional", "security-professional", "Shield", 15],
  ["Pest Control", "pest-control", "Bug", 16],
  ["Gardener", "gardener", "Flower2", 17],
  ["Moving and Packing", "moving-and-packing", "Truck", 18],
  ["Computer Technician", "computer-technician", "Laptop", 19],
  ["Beauty and Personal Care", "beauty-personal-care", "Scissors", 20],
] as const;

const jobCategories = [
  ["Software Development", "software-development", "Code2", 1],
  ["IT & Technology", "it-technology", "Laptop", 2],
  ["Sales & Marketing", "sales-marketing", "TrendingUp", 3],
  ["Customer Support", "customer-support", "Headphones", 4],
  ["Data Entry", "data-entry", "Keyboard", 5],
  ["Delivery & Logistics", "delivery-logistics", "Truck", 6],
  ["Driving", "driving", "Car", 7],
  ["Retail", "retail", "ShoppingBag", 8],
  ["Hospitality", "hospitality", "Hotel", 9],
  ["Manufacturing", "manufacturing", "Factory", 10],
  ["Construction", "construction", "HardHat", 11],
  ["Healthcare", "healthcare", "HeartPulse", 12],
  ["Education", "education", "GraduationCap", 13],
  ["Administration", "administration", "Briefcase", 14],
  ["Finance & Accounting", "finance-accounting", "Calculator", 15],
  ["Human Resources", "human-resources", "Users", 16],
  ["Design & Creative", "design-creative", "Palette", 17],
  ["Security", "security", "Shield", 18],
  ["Housekeeping", "housekeeping", "Sparkles", 19],
  ["Skilled Labour", "skilled-labour", "Hammer", 20],
  ["Unskilled Labour", "unskilled-labour", "Wrench", 21],
  ["Government & Public Sector", "government-public-sector", "Landmark", 22],
  ["Internship", "internship", "School", 23],
  ["Remote Employment", "remote-employment", "Wifi", 24],
] as const;

async function main() {
  const rolePermissions = {
    SUPER_ADMIN: ["*"],
    ADMIN: ["users.read","users.suspend","workers.verify","employers.verify","bookings.read","jobs.moderate","services.moderate","disputes.manage","support.manage","moderation.manage","fraud.review","verification.manage","audit.read"],
    OPERATIONS_MANAGER: ["users.read","bookings.read","bookings.manage","jobs.moderate","disputes.manage","support.manage","moderation.manage","fraud.review"],
    VERIFICATION_OFFICER: ["users.read","workers.verify","employers.verify","verification.manage"],
    SUPPORT_AGENT: ["users.read","bookings.read","support.manage","disputes.manage"],
    FINANCE_MANAGER: ["payments.read","refunds.approve","withdrawals.approve","finance.read","reports.export"],
    CONTENT_MODERATOR: ["users.read","jobs.moderate","services.moderate","moderation.manage"],
    BUSINESS_MANAGER: ["users.read","employers.verify","jobs.moderate","reports.export"],
  } as const;

  for (const [roleName, permissionNames] of Object.entries(rolePermissions)) {
    const role = await prisma.role.upsert({
      where: { name: roleName as RoleName },
      update: {},
      create: { name: roleName as RoleName, description: `${roleName} platform role` },
    });
    for (const permissionName of permissionNames) {
      const permission = await prisma.permission.upsert({
        where: { name: permissionName },
        update: {},
        create: { name: permissionName, description: `Allows ${permissionName}` },
      });
      await prisma.role.update({
        where: { id: role.id },
        data: { permissions: { connect: { id: permission.id } } },
      });
    }
  }

  for (const [name, slug, icon, sortOrder] of categories) {
    await prisma.serviceCategory.upsert({
      where: { slug },
      update: { name, icon, sortOrder, isActive: true },
      create: { name, slug, icon, sortOrder },
    });
  }
  for (const [name, slug, icon, sortOrder] of jobCategories) {
    await prisma.jobCategory.upsert({
      where: { slug },
      update: { name, icon, sortOrder, isActive: true },
      create: { name, slug, icon, sortOrder },
    });
  }
}

main()
  .finally(() => prisma.$disconnect())
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
