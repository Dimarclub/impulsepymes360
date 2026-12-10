import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/dima/check-tables?token=dimar-setup-2024
 *
 * Diagnostica qué tablas existen y cuáles faltan en la DB de producción.
 * Crea las tablas críticas que faltan (Advertisement, Banner, BrandLogo, etc.)
 * usando SQL crudo (prisma db push no se puede correr en Vercel).
 */

// Lista de tablas críticas que DEBEN existir para que el sitio funcione
const CRITICAL_TABLES = [
  'Advertisement',
  'Banner',
  'BrandLogo',
  'Supplier',
  'Product',
  'Category',
  'Order',
  'OrderItem',
  'Delivery',
  'Courier',
  'Notification',
  'Commission',
  'User',
]

// DDL para crear las tablas críticas que sabemos que fallan
const DDL: Record<string, string> = {
  Advertisement: `CREATE TABLE IF NOT EXISTS "Advertisement" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "targetUrl" TEXT,
    "placement" TEXT NOT NULL,
    "supplierId" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Advertisement_pkey" PRIMARY KEY ("id")
  )`,
  Banner: `CREATE TABLE IF NOT EXISTS "Banner" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "imageUrl" TEXT,
    "videoUrl" TEXT,
    "gifUrl" TEXT,
    "linkUrl" TEXT,
    "placement" TEXT NOT NULL DEFAULT 'HOME_MAIN',
    "width" INTEGER NOT NULL DEFAULT 1320,
    "height" INTEGER NOT NULL DEFAULT 330,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3),
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Banner_pkey" PRIMARY KEY ("id")
  )`,
  BrandLogo: `CREATE TABLE IF NOT EXISTS "BrandLogo" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT NOT NULL,
    "linkUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BrandLogo_pkey" PRIMARY KEY ("id")
  )`,
}

export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get('token')
    const expected = process.env.SETUP_TOKEN || 'dimar-setup-2024'
    if (token !== expected) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const results: string[] = []
    const existing: string[] = []
    const missing: string[] = []

    // 1. Verificar qué tablas existen consultando information_schema
    try {
      const rows = await db.$queryRaw<{ tablename: string }[]>`
        SELECT tablename FROM pg_tables WHERE schemaname = 'public'
      `
      const tables = rows.map((r) => r.tablename)
      for (const t of CRITICAL_TABLES) {
        if (tables.includes(t)) {
          existing.push(t)
        } else {
          missing.push(t)
        }
      }
      results.push(`Tablas existentes: ${existing.join(', ') || 'ninguna'}`)
      results.push(`Tablas faltantes: ${missing.join(', ') || 'ninguna'}`)
    } catch (err) {
      results.push(
        'No se pudo leer information_schema: ' +
          (err instanceof Error ? err.message.substring(0, 100) : String(err))
      )
    }

    // 2. Crear las tablas críticas que falten (las que sabemos el DDL)
    const created: string[] = []
    for (const table of missing) {
      const ddl = DDL[table]
      if (ddl) {
        try {
          await db.$executeRawUnsafe(ddl)
          created.push(table)
          results.push(`Tabla ${table} creada`)
        } catch (err) {
          results.push(
            `Error al crear ${table}: ` +
              (err instanceof Error ? err.message.substring(0, 100) : String(err))
          )
        }
      } else {
        results.push(
          `Tabla ${table}: no tengo DDL — necesitarás correr "bun run db:push" localmente apuntando a DATABASE_URL de producción`
        )
      }
    }

    // 3. Verificar que ahora funcionen
    const verify: Record<string, number | string> = {}
    for (const table of [...existing, ...created]) {
      try {
        // @ts-expect-error — acceso dinámico al modelo
        const count = await db[table].count()
        verify[table] = count
      } catch (err) {
        verify[table] = 'error: ' + (err instanceof Error ? err.message.substring(0, 60) : 'unknown')
      }
    }

    return NextResponse.json({
      ok: true,
      existing,
      missing,
      created,
      verify,
      results,
      note:
        missing.length > 0 && created.length < missing.length
          ? 'Algunas tablas no se pudieron crear automáticamente. Para un fix completo, corre "bun run db:push" localmente con la DATABASE_URL de producción.'
          : 'Todas las tablas críticas están operativas.',
    })
  } catch (error) {
    console.error('[check-tables] error:', error)
    return NextResponse.json(
      { error: 'Error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
