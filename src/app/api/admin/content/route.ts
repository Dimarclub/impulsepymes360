import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

// ---------- Helpers ----------
function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita acentos
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
  return base || `articulo-${Date.now()}`
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base)
  let suffix = 1
  while (true) {
    const where: any = { slug }
    if (excludeId) where.NOT = { id: excludeId }
    const existing = await db.contentArticle.findFirst({ where, select: { id: true } })
    if (!existing) return slug
    suffix += 1
    slug = `${slugify(base)}-${suffix}`
    if (suffix > 50) return `${slugify(base)}-${Date.now()}`
  }
}

// GET /api/admin/content — lista todos los ContentArticle (admin)
// Query: ?status=&category=&search=
export async function GET(req: NextRequest) {
  const user = await requireRole('ADMIN')
  if (user instanceof NextResponse) return user

  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || undefined
    const category = searchParams.get('category') || undefined
    const search = searchParams.get('search') || undefined

    const where: any = {}
    if (status) where.status = status
    if (category) where.category = category
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { tags: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [articles, all] = await Promise.all([
      db.contentArticle.findMany({
        where,
        orderBy: { createdAt: 'desc' },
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
          status: true,
          views: true,
          createdBy: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      db.contentArticle.findMany({
        select: { status: true, views: true },
      }),
    ])

    const stats = {
      total: all.length,
      published: all.filter((a) => a.status === 'PUBLISHED').length,
      draft: all.filter((a) => a.status === 'DRAFT').length,
      totalViews: all.reduce((s, a) => s + (a.views || 0), 0),
    }

    return NextResponse.json({ ok: true, articles, stats })
  } catch (e: any) {
    console.error('[admin/content GET] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, error: 'Error listando artículos' },
      { status: 500 }
    )
  }
}

// POST /api/admin/content — crea un ContentArticle (admin)
// Body: { title, content, excerpt?, category?, tags?, imageUrl?, ctaText?, ctaUrl?, status? }
export async function POST(req: NextRequest) {
  const user = await requireRole('ADMIN')
  if (user instanceof NextResponse) return user

  try {
    const body = await req.json().catch(() => ({}))
    const {
      title,
      content,
      excerpt,
      category,
      tags,
      imageUrl,
      ctaText,
      ctaUrl,
      status,
    } = body as {
      title?: string
      content?: string
      excerpt?: string
      category?: string
      tags?: string
      imageUrl?: string
      ctaText?: string
      ctaUrl?: string
      status?: string
    }

    if (!title || typeof title !== 'string' || title.trim().length < 3) {
      return NextResponse.json(
        { ok: false, error: 'El título es obligatorio (mínimo 3 caracteres)' },
        { status: 400 }
      )
    }
    if (!content || typeof content !== 'string' || content.trim().length < 10) {
      return NextResponse.json(
        { ok: false, error: 'El contenido es obligatorio (mínimo 10 caracteres)' },
        { status: 400 }
      )
    }

    const slug = await uniqueSlug(title)
    const article = await db.contentArticle.create({
      data: {
        title: title.trim(),
        slug,
        content: content.trim(),
        excerpt: excerpt?.trim() || null,
        category: category?.trim() || null,
        tags: tags?.trim() || null,
        imageUrl: imageUrl?.trim() || null,
        ctaText: ctaText?.trim() || null,
        ctaUrl: ctaUrl?.trim() || null,
        status: status === 'DRAFT' || status === 'ARCHIVED' ? status : 'PUBLISHED',
        createdBy: user.id,
      },
    })

    return NextResponse.json({ ok: true, article }, { status: 201 })
  } catch (e: any) {
    console.error('[admin/content POST] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, error: 'Error creando artículo' },
      { status: 500 }
    )
  }
}
