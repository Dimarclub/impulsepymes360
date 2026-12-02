import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

/**
 * GET /api/dima/find-user?token=dimar-setup-2024&email=X
 * Busca un usuario por email y retorna su info (sin password).
 *
 * GET /api/dima/find-user?token=dimar-setup-2024&email=X&reset=1
 * Busca el usuario y resetea su contraseña a dimar123.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const token = searchParams.get('token')
    const expected = process.env.SETUP_TOKEN || 'dimar-setup-2024'
    if (token !== expected) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const email = searchParams.get('email')?.trim().toLowerCase()
    const shouldReset = searchParams.get('reset') === '1'

    if (!email) {
      return NextResponse.json({ error: 'Email requerido' }, { status: 400 })
    }

    const user = await db.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        city: true,
        affiliateCode: true,
        sponsorId: true,
        createdAt: true,
      },
    })

    if (!user) {
      return NextResponse.json({
        ok: false,
        exists: false,
        message: `Usuario no encontrado: ${email}`,
      })
    }

    let resetMsg = ''
    if (shouldReset) {
      const hashed = await bcrypt.hash('dimar123', 10)
      await db.user.update({
        where: { id: user.id },
        data: { password: hashed },
      })
      resetMsg = ' — contraseña reseteada a dimar123'
    }

    let sponsor = null
    if (user.sponsorId) {
      sponsor = await db.user.findUnique({
        where: { id: user.sponsorId },
        select: { name: true, email: true, affiliateCode: true },
      })
    }

    return NextResponse.json({
      ok: true,
      exists: true,
      message: `Usuario encontrado${resetMsg}`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city,
        affiliateCode: user.affiliateCode,
        createdAt: user.createdAt,
      },
      sponsor: sponsor ? {
        name: sponsor.name,
        email: sponsor.email,
        affiliateCode: sponsor.affiliateCode,
      } : null,
      credentials: shouldReset ? `${email} / dimar123` : undefined,
    })
  } catch (error) {
    console.error('[find-user] error:', error)
    return NextResponse.json(
      { error: 'Error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
