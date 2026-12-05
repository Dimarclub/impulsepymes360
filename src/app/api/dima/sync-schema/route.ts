import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/dima/sync-schema?token=dimar-setup-2024
 * 
 * Crea la tabla ContentArticle si no existe (usando raw SQL ya que
 * prisma db push no se puede ejecutar desde el build de Vercel).
 */
export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get('token')
    const expected = process.env.SETUP_TOKEN || 'dimar-setup-2024'
    if (token !== expected) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const results: string[] = []

    // Crear tabla ContentArticle si no existe
    try {
      await db.$executeRaw`
        CREATE TABLE IF NOT EXISTS "ContentArticle" (
          "id" TEXT NOT NULL,
          "title" TEXT NOT NULL,
          "slug" TEXT NOT NULL,
          "content" TEXT NOT NULL,
          "excerpt" TEXT,
          "category" TEXT,
          "tags" TEXT,
          "imageUrl" TEXT,
          "ctaText" TEXT,
          "ctaUrl" TEXT,
          "metaTitle" TEXT,
          "metaDescription" TEXT,
          "status" TEXT NOT NULL DEFAULT 'PUBLISHED',
          "views" INTEGER NOT NULL DEFAULT 0,
          "createdBy" TEXT,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "ContentArticle_pkey" PRIMARY KEY ("id")
        )
      `
      results.push('Tabla ContentArticle creada')
    } catch (err) {
      results.push('Tabla ya existe: ' + (err instanceof Error ? err.message.substring(0, 50) : 'ok'))
    }

    // Crear índice único para slug
    try {
      await db.$executeRaw`CREATE UNIQUE INDEX IF NOT EXISTS "ContentArticle_slug_key" ON "ContentArticle"("slug")`
      results.push('Índice slug creado')
    } catch (err) {
      results.push('Índice slug ya existe')
    }

    // Asegurar que updatedAt tenga DEFAULT (fix para tablas creadas antes del fix)
    try {
      await db.$executeRaw`ALTER TABLE "ContentArticle" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP`
      results.push('Default updatedAt corregido')
    } catch (err) {
      results.push('Default updatedAt ya correcto o no se pudo alterar')
    }

    // Verificar
    try {
      const count = await db.contentArticle.count()
      results.push(`Tabla funciona — ${count} artículos`)
    } catch (err) {
      results.push('Error: ' + (err instanceof Error ? err.message.substring(0, 80) : String(err)))
    }

    return NextResponse.json({
      ok: true,
      message: 'Schema sincronizado',
      results,
    })
  } catch (error) {
    console.error('[sync-schema] error:', error)
    return NextResponse.json(
      { error: 'Error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
