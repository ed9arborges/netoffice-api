/// <reference types="node" />

import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined")
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const systemCategories = ["Visitas", "Ação", "Desenvolvimento"]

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