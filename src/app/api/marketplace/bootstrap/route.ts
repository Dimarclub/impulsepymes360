import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/marketplace/bootstrap
 *
 * Devuelve TODOS los datos estáticos del marketplace en una sola request
 * para reducir la cantidad de conexiones a la DB (Neon tiene límite de 60).
 *
 * Devuelve: categories, banners, brandLogos, featuredSuppliers, headerAd,
 * footerAd, sideAds (SIDEBAR_LEFT + SIDEBAR_RIGHT).
 */
export async function GET() {
  try {
    const now = new Date()

    // Una sola tanda de consultas en paralelo (Prisma usa 1 pool de conexiones)
    const [
      categories,
      banners,
      brandLogos,
      suppliers,
      ads,
    ] = await Promise.all([
      db.category.findMany({ orderBy: { name: 'asc' } }).catch(() => []),
      db.banner.findMany({
        where: { active: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }).catch(() => []),
      db.brandLogo.findMany({
        where: { active: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }).catch(() => []),
      db.supplier.findMany({
        where: { verified: true },
        select: {
          id: true, companyName: true, logoUrl: true, city: true,
          category: true, rating: true, verified: true,
        },
        take: 6,
        orderBy: { rating: 'desc' },
      }).catch(() => []),
      db.advertisement.findMany({
        where: {
          status: 'ACTIVE',
          startDate: { lte: now },
          endDate: { gte: now },
        },
      }).catch(() => []),
    ])

    const headerAd = ads.find((a) => a.placement === 'HEADER') || null
    const footerAd = ads.find((a) => a.placement === 'FOOTER') || null
    const sideAds = ads.filter((a) => a.placement === 'SIDEBAR_LEFT' || a.placement === 'SIDEBAR_RIGHT')

    return NextResponse.json({
      categories,
      banners,
      brandLogos,
      featuredSuppliers: suppliers,
      headerAd,
      footerAd,
      sideAds,
    })
  } catch (error) {
    console.error('[marketplace/bootstrap] error:', error)
    // Devolver estructura vacía para que el frontend no crashee
    return NextResponse.json({
      categories: [],
      banners: [],
      brandLogos: [],
      featuredSuppliers: [],
      headerAd: null,
      footerAd: null,
      sideAds: [],
      error: error instanceof Error ? error.message : 'unknown',
    })
  }
}
