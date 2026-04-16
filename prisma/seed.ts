import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create organization
  const org = await prisma.organization.upsert({
    where: { slug: "xhionsoft" },
    update: {},
    create: {
      name: "XhionSoft",
      slug: "xhionsoft",
    },
  });
  console.log("Organization:", org.name, "(slug:", org.slug + ")");

  // Create admin user
  const passwordHash = await bcrypt.hash("admin123@", 10);
  const user = await prisma.user.upsert({
    where: { email: "admin@xhionsoft.com" },
    update: { passwordHash },
    create: {
      email: "admin@xhionsoft.com",
      passwordHash,
      name: "Administrador",
      orgId: org.id,
    },
  });
  console.log("Admin user:", user.email);

  // Create default VPS settings for the org
  await prisma.orgSettings.upsert({
    where: { orgId: org.id },
    update: {},
    create: {
      orgId: org.id,
      vpsServerUrl: "https://multimediasystem8.147.93.180.192.sslip.io",
      vpsProjectId: "whatsapp_glosari",
      vpsApiKey: "whatsapp_glosari-7a63acbfe9b79d2e67f46a46d6a7f0ea",
      vpsKeySecret: "yN3k3z8M8BjWH9iMzHW0WgQrkZGxWb8v",
    },
  });
  console.log("VPS settings created for org");

  console.log("\nSeed complete!");
  console.log("Login: admin@xhionsoft.com / admin123@");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
