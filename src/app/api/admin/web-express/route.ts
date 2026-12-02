import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

/**
 * GET /api/admin/web-express
 * Lista todos los suppliers y si tienen Provider + WebsiteExpress
 * Solo ADMIN.
 */
export async function GET() {
  const auth = await requireRole('ADMIN')
  if (auth instanceof NextResponse) return auth

  try {
    const suppliers = await db.supplier.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    })

    // Para cada supplier, verificar si tiene Provider + WebsiteExpress
    const results = []
    for (const s of suppliers) {
      const provider = await db.provider.findUnique({
        where: { userId: s.userId },
        include: { website: true },
      })
      results.push({
        supplierId: s.id,
        companyName: s.companyName,
        city: s.city,
        category: s.category,
        userName: s.user.name,
        userEmail: s.user.email,
        hasProvider: !!provider,
        hasWebsite: !!(provider?.website),
        websiteSlug: provider?.website?.slug || null,
        websiteId: provider?.website?.id || null,
        websiteUrl: provider?.website ? `https://dimarclub.com/w/${provider.website.slug}` : null,
      })
    }

    return NextResponse.json({
      ok: true,
      total: results.length,
      withWebsite: results.filter(r => r.hasWebsite).length,
      withoutWebsite: results.filter(r => !r.hasWebsite).length,
      suppliers: results,
    })
  } catch (error) {
    console.error('[admin/web-express] GET error:', error)
    return NextResponse.json(
      { error: 'Error al listar', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

/**
 * POST /api/admin/web-express
 * Crea Provider + WebsiteExpress para un supplier que no lo tiene.
 * Body: { supplierId: string, template?: string, primaryColor?: string, accentColor?: string }
 * Solo ADMIN.
 */
export async function POST(req: NextRequest) {
  const auth = await requireRole('ADMIN')
  if (auth instanceof NextResponse) return auth

  try {
    const body = await req.json()
    const { supplierId, template, primaryColor, accentColor } = body as {
      supplierId: string
      template?: string
      primaryColor?: string
      accentColor?: string
    }

    if (!supplierId) {
      return NextResponse.json({ error: 'supplierId requerido' }, { status: 400 })
    }

    // Buscar el supplier
    const supplier = await db.supplier.findUnique({
      where: { id: supplierId },
      include: { user: true },
    })
    if (!supplier) {
      return NextResponse.json({ error: 'Supplier no encontrado' }, { status: 404 })
    }

    // Verificar si ya tiene Provider
    const existingProvider = await db.provider.findUnique({
      where: { userId: supplier.userId },
    })
    if (existingProvider) {
      return NextResponse.json({ error: 'Ya tiene un Provider creado', providerId: existingProvider.id }, { status: 409 })
    }

    // Generar slug único
    const slugify = (s: string) => s.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    let baseSlug = slugify(supplier.companyName) || `prov-${supplierId.slice(-6)}`
    let slug = baseSlug
    let slugIdx = 1
    while (await db.websiteExpress.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${slugIdx++}`
    }

    // Crear Provider + WebsiteExpress
    const provider = await db.provider.create({
      data: {
        userId: supplier.userId,
        companyName: supplier.companyName,
        phone: supplier.phone,
        address: supplier.address,
        city: supplier.city,
        category: supplier.category,
        websiteSlug: slug,
        affiliateRate: 3,
        status: 'ACTIVE',
      },
    })

    const website = await db.websiteExpress.create({
      data: {
        providerId: provider.id,
        slug,
        template: template || 'classic',
        primaryColor: primaryColor || '#00A886',
        accentColor: accentColor || '#F5A623',
        heroTitle: supplier.companyName,
        heroSubtitle: `${supplier.category} en ${supplier.city || 'Ecuador'}`,
        contactEmail: supplier.user.email,
        contactPhone: supplier.phone || '',
        contactAddress: supplier.address || '',
        published: true,
      },
    })

    return NextResponse.json({
      ok: true,
      message: 'Web Express creado',
      provider: { id: provider.id, companyName: provider.companyName },
      website: {
        id: website.id,
        slug: website.slug,
        url: `https://dimarclub.com/w/${website.slug}`,
      },
    }, { status: 201 })
  } catch (error) {
    console.error('[admin/web-express] POST error:', error)
    return NextResponse.json(
      { error: 'Error al crear Web Express', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
