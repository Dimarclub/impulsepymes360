import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

// ---------- Helpers ----------
function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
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

// GET /api/admin/content/[id] — detalle (admin)
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireRole('ADMIN')
  if (user instanceof NextResponse) return user

  try {
    const { id } = await params
    const article = await db.contentArticle.findUnique({ where: { id } })
    if (!article) {
      return NextResponse.json(
        { ok: false, error: 'Artículo no encontrado' },
        { status: 404 }
      )
    }
    return NextResponse.json({ ok: true, article })
  } catch (e: any) {
    console.error('[admin/content/[id] GET] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, error: 'Error obteniendo artículo' },
      { status: 500 }
    )
  }
}

// PATCH /api/admin/content/[id] — actualiza (admin)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireRole('ADMIN')
  if (user instanceof NextResponse) return user

  try {
    const { id } = await params
    const existing = await db.contentArticle.findUnique({ where: { id }, select: { id: true, title: true } })
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: 'Artículo no encontrado' },
        { status: 404 }
      )
    }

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
      excerpt?: string | null
      category?: string | null
      tags?: string | null
      imageUrl?: string | null
      ctaText?: string | null
      ctaUrl?: string | null
      status?: string
    }

    const data: any = {}
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length < 3) {
        return NextResponse.json(
          { ok: false, error: 'El título debe tener al menos 3 caracteres' },
          { status: 400 }
        )
      }
      const newTitle = title.trim()
      if (newTitle !== existing.title) {
        data.title = newTitle
        data.slug = await uniqueSlug(newTitle, id)
      }
    }
    if (content !== undefined) {
      if (typeof content !== 'string' || content.trim().length < 10) {
        return NextResponse.json(
          { ok: false, error: 'El contenido debe tener al menos 10 caracteres' },
          { status: 400 }
        )
      }
      data.content = content.trim()
    }
    if (excerpt !== undefined) data.excerpt = excerpt?.trim() || null
    if (category !== undefined) data.category = category?.trim() || null
    if (tags !== undefined) data.tags = tags?.trim() || null
    if (imageUrl !== undefined) data.imageUrl = imageUrl?.trim() || null
    if (ctaText !== undefined) data.ctaText = ctaText?.trim() || null
    if (ctaUrl !== undefined) data.ctaUrl = ctaUrl?.trim() || null
    if (status !== undefined) {
      if (status === 'PUBLISHED' || status === 'DRAFT' || status === 'ARCHIVED') {
        data.status = status
      }
    }

    const article = await db.contentArticle.update({ where: { id }, data })
    return NextResponse.json({ ok: true, article })
  } catch (e: any) {
    console.error('[admin/content/[id] PATCH] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, error: 'Error actualizando artículo' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/content/[id] — elimina (admin)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireRole('ADMIN')
  if (user instanceof NextResponse) return user

  try {
    const { id } = await params
    const existing = await db.contentArticle.findUnique({ where: { id }, select: { id: true } })
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: 'Artículo no encontrado' },
        { status: 404 }
      )
    }
    await db.contentArticle.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    console.error('[admin/content/[id] DELETE] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, error: 'Error eliminando artículo' },
      { status: 500 }
    )
  }
}
