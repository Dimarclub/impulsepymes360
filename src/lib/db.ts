import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  prismaVersion: string | undefined
}

// Bump this version when the Prisma schema gains new models so the cached
// client in dev mode is recreated with the new types/prototype.
const PRISMA_VERSION = 'v13-content'

const cached =
  globalForPrisma.prisma && globalForPrisma.prismaVersion === PRISMA_VERSION

// Configuración optimizada para Neon / Vercel Postgres (plan gratuito = 60 conexiones máx)
// - connection_limit=1 evita que cada serverless function abra múltiples conexiones
// - pool_timeout=30 evita cuelgues eternos esperando conexión del pool
const prismaOptions = {
  log: process.env.NODE_ENV === 'production' ? ['error'] : ['query', 'error', 'warn'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
}

export const db = cached
  ? globalForPrisma.prisma!
  : new PrismaClient(prismaOptions)

// En TODOS los entornos (incluido producción serverless) reutilizamos la
// misma instancia de PrismaClient para evitar abrir conexiones de más.
// En Vercel, cada función serverless "caliente" mantiene esta instancia.
globalForPrisma.prisma = db
globalForPrisma.prismaVersion = PRISMA_VERSION
