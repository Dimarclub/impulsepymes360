import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/content — lista artículos PUBLISHED (público, sin auth)
// Query: ?category=&search=&limit=&slug=
//  - Si `slug` viene, retorna un solo artículo + incrementa views.
//  - Si `search` viene, busca en title + content + tags + category.
//  - Si `category` viene, filtra por categoría.
//  - `limit` controla el número de resultados (default 20, max 50).
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const slug = searchParams.get('slug')
    const category = searchParams.get('category') || undefined
    const search = searchParams.get('search') || undefined
    const limitParam = searchParams.get('limit')
    const limit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10) || 20, 1), 50) : 20

    // ---- Caso 1: detalle por slug ----
    if (slug) {
      const article = await db.contentArticle.findUnique({
        where: { slug },
      })
      if (!article || article.status !== 'PUBLISHED') {
        return NextResponse.json(
          { ok: false, error: 'Artículo no encontrado' },
          { status: 404 }
        )
      }
      // Incrementar views en background (no bloquea la respuesta)
      db.contentArticle
        .update({ where: { id: article.id }, data: { views: { increment: 1 } } })
        .catch(() => {})

      return NextResponse.json({ ok: true, article })
    }

    // ---- Caso 2: listado ----
    const where: any = { status: 'PUBLISHED' }
    if (category) where.category = category
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search } },
        { tags: { contains: search } },
        { category: { contains: search } },
        { excerpt: { contains: search } },
      ]
    }

    const articles = await db.contentArticle.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        category: true,
        tags: true,
        imageUrl: true,
        ctaText: true,
        ctaUrl: true,
        views: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ ok: true, articles })
  } catch (e: any) {
    console.error('[content GET] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, error: 'Error listando contenido' },
      { status: 500 }
    )
  }
}
