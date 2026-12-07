import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireSession } from '@/lib/security/auth'

// GET /api/dima/referrals — lista TODOS los referidos del usuario:
// 1. AppReferral (descargas de Dima Plus)
// 2. Users con sponsorId = currentUser.id (registros del formulario)
export async function GET() {
  const auth = await requireSession()
  if (auth instanceof NextResponse) return auth
  const userId = (auth as { id: string }).id

  // 1. Buscar en AppReferral (suscripciones Dima Plus)
  const appReferrals = await db.appReferral.findMany({
    where: { referrerId: userId },
    include: { referred: { select: { name: true, email: true, role: true, city: true } } },
    orderBy: { createdAt: 'desc' },
  })

  // 2. Buscar usuarios con sponsorId = currentUser.id (registros del formulario)
  const sponsoredUsers = await db.user.findMany({
    where: { sponsorId: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      city: true,
      createdAt: true,
      affiliateCode: true,
      sponsorId: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  // 3. Buscar sub-referidos (N2): usuarios cuyo sponsor es uno de mis N1
  const n1Ids = sponsoredUsers.map(u => u.id)
  const n2Users = n1Ids.length > 0 ? await db.user.findMany({
    where: { sponsorId: { in: n1Ids } },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      city: true,
      createdAt: true,
      sponsorId: true,
    },
    orderBy: { createdAt: 'desc' },
  }) : []

  // 4. Buscar N3: usuarios cuyo sponsor es uno de mis N2
  const n2Ids = n2Users.map(u => u.id)
  const n3Users = n2Ids.length > 0 ? await db.user.findMany({
    where: { sponsorId: { in: n2Ids } },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      city: true,
      createdAt: true,
      sponsorId: true,
    },
    orderBy: { createdAt: 'desc' },
  }) : []

  // Combinar todos los referidos en un solo array
  const allReferrals = [
    // AppReferrals (Dima Plus)
    ...appReferrals.map(r => ({
      id: r.id,
      level: r.level,
      referredName: r.referred?.name || '—',
      referredEmail: r.referred?.email || '',
      referredCity: r.referred?.city || null,
      referredRole: r.referred?.role || 'CLIENT',
      signupCommission: r.signupCommission,
      monthlyCommission: r.monthlyCommission,
      totalEarned: r.totalEarned,
      status: r.status,
      source: 'Dima Plus',
      createdAt: r.createdAt,
    })),
    // Sponsored users (N1 - registros del formulario)
    ...sponsoredUsers.map(u => ({
      id: u.id,
      level: 1,
      referredName: u.name || '—',
      referredEmail: u.email || '',
      referredCity: u.city || null,
      referredRole: u.role || 'CLIENT',
      signupCommission: 0,
      monthlyCommission: 0,
      totalEarned: 0,
      status: 'ACTIVE',
      source: 'Registro directo',
      createdAt: u.createdAt,
    })),
    // N2
    ...n2Users.map(u => ({
      id: u.id,
      level: 2,
      referredName: u.name || '—',
      referredEmail: u.email || '',
      referredCity: u.city || null,
      referredRole: u.role || 'CLIENT',
      signupCommission: 0,
      monthlyCommission: 0,
      totalEarned: 0,
      status: 'ACTIVE',
      source: 'Sub-referido',
      createdAt: u.createdAt,
    })),
    // N3
    ...n3Users.map(u => ({
      id: u.id,
      level: 3,
      referredName: u.name || '—',
      referredEmail: u.email || '',
      referredCity: u.city || null,
      referredRole: u.role || 'CLIENT',
      signupCommission: 0,
      monthlyCommission: 0,
      totalEarned: 0,
      status: 'ACTIVE',
      source: 'Sub-sub-referido',
      createdAt: u.createdAt,
    })),
  ]

  const byLevel = {
    1: allReferrals.filter((r) => r.level === 1),
    2: allReferrals.filter((r) => r.level === 2),
    3: allReferrals.filter((r) => r.level === 3),
  }

  const comisionesMensualesEsperadas = appReferrals
    .filter((r) => r.status === 'ACTIVE')
    .reduce((s, r) => s + r.monthlyCommission, 0)

  const totalGanado = appReferrals.reduce((s, r) => s + r.totalEarned, 0)
  const totalSignup = appReferrals.reduce((s, r) => s + r.signupCommission, 0)
  const totalMensual = appReferrals.reduce((s, r) => s + r.monthlyCommission, 0)

  // Top 10 buscadores del mes
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const topUsers = await db.dimaStar.groupBy({
    by: ['userId'],
    where: { createdAt: { gte: startOfMonth } },
    _sum: { amount: true },
    orderBy: { _sum: { amount: 'desc' } },
    take: 10,
  })

  const topUsersWithName = await Promise.all(
    topUsers.map(async (u) => {
      const user = await db.user.findUnique({
        where: { id: u.userId },
        select: { name: true, email: true, avatarUrl: true, city: true },
      })
      return {
        userId: u.userId,
        name: user?.name || '—',
        email: user?.email || '',
        city: user?.city || null,
        avatarUrl: user?.avatarUrl || null,
        stars: u._sum.amount || 0,
      }
    })
  )

  return NextResponse.json({
    ok: true,
    referrals: allReferrals,
    stats: {
      n1: byLevel[1].length,
      n2: byLevel[2].length,
      n3: byLevel[3].length,
      total: allReferrals.length,
      active: allReferrals.filter((r) => r.status === 'ACTIVE').length,
      comisionesMensualesEsperadas,
      totalGanado,
      totalSignup,
      totalMensual,
    },
    topUsers: topUsersWithName,
  })
}
