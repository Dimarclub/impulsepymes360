import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

/**
 * POST /api/admin/web-express/bulk
 * Crea Provider + WebsiteExpress para TODOS los suppliers que no lo tienen.
 * Solo ADMIN.
 */
export async function POST() {
  const auth = await requireRole('ADMIN')
  if (auth instanceof NextResponse) return auth

  try {
    // Obtener todos los suppliers
    const suppliers = await db.supplier.findMany({
      include: { user: true },
    })

    let created = 0
    let skipped = 0
    const results: Array<{ companyName: string; slug?: string; url?: string; error?: string }> = []

    for (const supplier of suppliers) {
      try {
        // Verificar si ya tiene Provider
        const existing = await db.provider.findUnique({ where: { userId: supplier.userId } })
        if (existing) {
          skipped++
          results.push({ companyName: supplier.companyName, error: 'Ya tiene Web Express' })
          continue
        }

        // Generar slug
        const slugify = (s: string) => s.toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        let baseSlug = slugify(supplier.companyName) || `prov-${supplier.id.slice(-6)}`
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
            template: 'classic',
            primaryColor: '#00A886',
            accentColor: '#F5A623',
            heroTitle: supplier.companyName,
            heroSubtitle: `${supplier.category} en ${supplier.city || 'Ecuador'}`,
            contactEmail: supplier.user.email,
            contactPhone: supplier.phone || '',
            contactAddress: supplier.address || '',
            published: true,
          },
        })

        created++
        results.push({ companyName: supplier.companyName, slug, url: `https://dimarclub.com/w/${slug}` })
      } catch (err) {
        results.push({ companyName: supplier.companyName, error: err instanceof Error ? err.message : 'Error' })
      }
    }

    return NextResponse.json({
      ok: true,
      message: `${created} sitios creados, ${skipped} ya tenían`,
      created,
      skipped,
      results,
    })
  } catch (error) {
    console.error('[admin/web-express/bulk] error:', error)
    return NextResponse.json(
      { error: 'Error al crear sitios', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
