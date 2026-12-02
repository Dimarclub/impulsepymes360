import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/dima/bulk-web-express?token=dimar-setup-2024
 * Crea Provider + WebsiteExpress para TODOS los suppliers que no lo tienen.
 * Usa token secreto (no requiere login de admin).
 */
export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get('token')
    const expected = process.env.SETUP_TOKEN || 'dimar-setup-2024'
    if (token !== expected) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const suppliers = await db.supplier.findMany({
      include: { user: true },
    })

    let created = 0
    let skipped = 0
    const results: Array<{ companyName: string; slug?: string; url?: string }> = []

    for (const supplier of suppliers) {
      try {
        const existing = await db.provider.findUnique({ where: { userId: supplier.userId } })
        if (existing) {
          skipped++
          continue
        }

        const slugify = (s: string) => s.toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        let baseSlug = slugify(supplier.companyName) || `prov-${supplier.id.slice(-6)}`
        let slug = baseSlug
        let slugIdx = 1
        while (await db.websiteExpress.findUnique({ where: { slug } })) {
          slug = `${baseSlug}-${slugIdx++}`
        }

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
            template: 'classic',
            primaryColor: '#00A886',
            accentColor: '#F5A623',
            heroTitle: supplier.companyName,
            heroSubtitle: `${supplier.category || 'Servicios'} en ${supplier.city || 'Ecuador'}`,
            contactEmail: supplier.user.email,
            contactPhone: supplier.phone || '',
            contactAddress: supplier.address || '',
            published: true,
          },
        })

        created++
        results.push({ companyName: supplier.companyName, slug, url: `https://dimarclub.com/w/${slug}` })
      } catch (err) {
        // continue
      }
    }

    return NextResponse.json({
      ok: true,
      message: `${created} sitios creados, ${skipped} ya tenían`,
      created,
      skipped,
      total: suppliers.length,
    })
  } catch (error) {
    console.error('[bulk-web-express] error:', error)
    return NextResponse.json(
      { error: 'Error al crear sitios', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
