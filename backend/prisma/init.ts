/**
 * Creates an EMPTY workspace with a single Admin (no demo data). Safe to run on a fresh database.
 * Usage:  INIT_ADMIN_EMAIL=you@x.com INIT_ADMIN_PASSWORD='long-password' INIT_ADMIN_NAME='Your Name' npm run db:init
 */
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const email = process.env.INIT_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.INIT_ADMIN_PASSWORD
  const name = process.env.INIT_ADMIN_NAME?.trim() || 'Admin'
  if (!email || !password) throw new Error('Set INIT_ADMIN_EMAIL and INIT_ADMIN_PASSWORD (min 10 characters).')
  if (password.length < 10) throw new Error('INIT_ADMIN_PASSWORD must be at least 10 characters.')

  await prisma.workspaceSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } })
  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: 'ADMIN', status: 'ACTIVE', name },
    create: { email, name, passwordHash, role: 'ADMIN', status: 'ACTIVE' },
  })
  console.log(`Admin ready: ${email}. The workspace is empty: add your projects from the UI.`)
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1) }).finally(() => prisma.$disconnect())
