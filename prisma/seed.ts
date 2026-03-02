/// <reference types="node" />

import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcrypt"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined")
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const systemCategories = ["Visitas", "Ação", "Desenvolvimento"]

  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set for seeding admin user",
    )
  }

  const saltRounds = 12
  const passwordHash = await bcrypt.hash(adminPassword, saltRounds)

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
      role: "admin",
      active: true,
    },
    create: {
      email: adminEmail,
      passwordHash,
      role: "admin",
      active: true,
    },
  })

  for (const name of systemCategories) {
    await prisma.category.upsert({
      where: { name },
      update: { isSystem: true },
      create: { name, isSystem: true },
    })
  }

  console.log("✅ System categories ensured")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
