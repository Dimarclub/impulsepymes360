import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

/**
 * GET /api/dima/setup-users?token=dimar-setup-2024
 *
 * Crea los usuarios demo que existen en el seed local pero no en producción:
 * - ana@dimarclub.com (AFFILIATE, sponsorId = admin)
 * - pedro@dimarclub.com (CLIENT, sponsorId = ana)
 *
 * También resetea la contraseña del admin a dimar123.
 */
export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get('token')
    const expected = process.env.SETUP_TOKEN || 'dimar-setup-2024'
    if (token !== expected) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const results: string[] = []
    const PASSWORD = 'dimar123'
    const hashedPassword = await bcrypt.hash(PASSWORD, 10)

    // 1. Resetear admin@dimarclub.com
    const admin = await db.user.findUnique({ where: { email: 'admin@dimarclub.com' } })
    if (admin) {
      await db.user.update({
        where: { id: admin.id },
        data: { password: hashedPassword },
      })
      results.push('admin@dimarclub.com contraseña reseteada a dimar123')
    } else {
      await db.user.create({
        data: {
          email: 'admin@dimarclub.com',
          name: 'Carlos Dimar',
          role: 'ADMIN',
          phone: '099111111',
          city: 'Guayaquil',
          affiliateCode: 'DIMAR-001',
          password: hashedPassword,
        },
      })
      results.push('admin@dimarclub.com creado (dimar123)')
    }

    // 2. Resetear info@dimarclub.com
    const info = await db.user.findUnique({ where: { email: 'info@dimarclub.com' } })
    if (info) {
      await db.user.update({
        where: { id: info.id },
        data: { password: hashedPassword },
      })
      results.push('info@dimarclub.com contraseña reseteada a dimar123')
    }

    // 3. Crear Ana (AFFILIATE, sponsor = admin)
    const ana = await db.user.findUnique({ where: { email: 'ana@dimarclub.com' } })
    if (ana) {
      await db.user.update({
        where: { id: ana.id },
        data: { password: hashedPassword, role: 'AFFILIATE' },
      })
      results.push('ana@dimarclub.com contraseña reseteada (dimar123)')
    } else {
      await db.user.create({
        data: {
          email: 'ana@dimarclub.com',
          name: 'Ana López',
          role: 'AFFILIATE',
          phone: '099222222',
          city: 'Quito',
          affiliateCode: 'ANA-001',
          sponsorId: admin?.id || null,
          password: hashedPassword,
        },
      })
      results.push('ana@dimarclub.com creada (AFFILIATE, dimar123)')
    }

    // 4. Crear Pedro (CLIENT, sponsor = ana)
    const pedro = await db.user.findUnique({ where: { email: 'pedro@dimarclub.com' } })
    if (pedro) {
      await db.user.update({
        where: { id: pedro.id },
        data: { password: hashedPassword, role: 'CLIENT' },
      })
      results.push('pedro@dimarclub.com contraseña reseteada (dimar123)')
    } else {
      const anaUser = await db.user.findUnique({ where: { email: 'ana@dimarclub.com' } })
      await db.user.create({
        data: {
          email: 'pedro@dimarclub.com',
          name: 'Pedro Ruiz',
          role: 'CLIENT',
          phone: '099333333',
          city: 'Guayaquil',
          affiliateCode: 'PEDR-001',
          sponsorId: anaUser?.id || null,
          password: hashedPassword,
        },
      })
      results.push('pedro@dimarclub.com creado (CLIENT, dimar123)')
    }

    return NextResponse.json({
      ok: true,
      message: 'Usuarios configurados',
      results,
      credentials: {
        admin: 'admin@dimarclub.com / dimar123',
        info: 'info@dimarclub.com / dimar123',
        ana: 'ana@dimarclub.com / dimar123 (AFFILIATE)',
        pedro: 'pedro@dimarclub.com / dimar123 (CLIENT)',
      },
    })
  } catch (error) {
    console.error('[setup-users] error:', error)
    return NextResponse.json(
      { error: 'Error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
