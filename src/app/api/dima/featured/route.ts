import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/dima/featured — proveedores destacados (con frases Premium activas)
// Responde con hasta 12 proveedores que tienen al menos una SearchPhrase
// con isPremium=true y status=ACTIVE. Incluye branches activas para mostrar
// WhatsApp, teléfono y dirección directamente en las cards destacadas.
export async function GET() {
  try {
    const now = new Date()

    // Buscamos suppliers que tengan al menos una frase premium activa.
    const premiumPhrases = await db.searchPhrase.findMany({
      where: {
        status: 'ACTIVE',
        isPremium: true,
        OR: [{ paidUntil: null }, { paidUntil: { gte: now } }],
      },
      include: {
        supplier: {
          include: { branches: { where: { isActive: true } } },
        },
      },
      take: 60,
      orderBy: { searchCount: 'desc' },
    })

    // Agrupar por supplier para no duplicar proveedores destacados.
    const bySupplier = new Map<string, (typeof premiumPhrases)[number]>()
    for (const p of premiumPhrases) {
      const sid = p.supplierId
      if (!bySupplier.has(sid)) bySupplier.set(sid, p)
    }

    const featured = Array.from(bySupplier.values()).slice(0, 12).map((p) => {
      const s = p.supplier
      const branch = s.branches.find((b) => b.isMain) || s.branches[0] || null
      return {
        id: s.id,
        supplierId: s.id,
        storeUrl: `/proveedor/${s.id}`,
        name: s.companyName,
        description: s.category || p.phrase,
        city: branch?.city || s.city || null,
        sector: branch?.sector || null,
        address: branch?.address || s.address || null,
        phone: branch?.phone || s.phone || null,
        whatsapp: branch?.whatsapp || null,
        rating: s.rating || 0,
        matchedPhrases: premiumPhrases
          .filter((x) => x.supplierId === s.id)
          .slice(0, 3)
          .map((x) => x.phrase),
        isPremium: true,
        tier: 'Premium' as const,
      }
    })

    return NextResponse.json({ ok: true, providers: featured })
  } catch (e: any) {
    console.error('[dima/featured] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, providers: [], error: 'No se pudieron cargar destacados' },
      { status: 500 }
    )
  }
}
