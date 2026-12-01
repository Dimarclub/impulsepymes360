import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'
import bcrypt from 'bcryptjs'

/**
 * POST /api/admin/bulk-users
 * Crea múltiples usuarios proveedores ficticios.
 * Solo ADMIN puede ejecutarlo.
 *
 * Body: { users: [{ name, email, password, phone, city, companyName, category, address, branchName, branchCity, branchAddress, phrases: [] }] }
 */
export async function POST(req: NextRequest) {
  const auth = await requireRole('ADMIN')
  if (auth instanceof NextResponse) return auth

  try {
    const body = await req.json()
    const { users } = body as { users: Array<{
      name: string
      email: string
      password: string
      phone?: string
      city: string
      companyName: string
      category: string
      address?: string
      branchName?: string
      branchCity?: string
      branchAddress?: string
      phrases?: string[]
    }> }

    if (!Array.isArray(users) || users.length === 0) {
      return NextResponse.json({ error: 'Lista de usuarios vacía' }, { status: 400 })
    }

    const results: Array<{ email: string; success: boolean; id?: string; error?: string }> = []

    for (const u of users) {
      try {
        // Verificar si ya existe
        const existing = await db.user.findUnique({ where: { email: u.email } })
        if (existing) {
          results.push({ email: u.email, success: false, error: 'Ya existe' })
          continue
        }

        const hashedPassword = await bcrypt.hash(u.password, 10)
        const affiliateCode = u.companyName.slice(0, 4).toUpperCase() + Math.floor(1000 + Math.random() * 9000)

        // Crear user + supplier + branch en transacción
        const user = await db.$transaction(async (tx) => {
          const newUser = await tx.user.create({
            data: {
              email: u.email,
              name: u.name,
              role: 'SUPPLIER',
              password: hashedPassword,
              phone: u.phone || null,
              city: u.city,
              affiliateCode,
            },
          })

          const supplier = await tx.supplier.create({
            data: {
              userId: newUser.id,
              companyName: u.companyName,
              phone: u.phone || null,
              address: u.address || 'Santo Domingo',
              city: u.city,
              category: u.category,
              verified: true,
              rating: 5,
            },
          })

          // Crear sucursal principal
          await tx.supplierBranch.create({
            data: {
              supplierId: supplier.id,
              name: u.branchName || 'Matriz',
              city: u.branchCity || u.city || 'Santo Domingo',
              sector: 'Centro',
              address: u.branchAddress || u.address || 'Santo Domingo',
              phone: u.phone || null,
              isMain: true,
            },
          })

          // Crear frases de Dima
          if (u.phrases && u.phrases.length > 0) {
            for (const phrase of u.phrases.slice(0, 5)) {
              await tx.searchPhrase.create({
                data: {
                  supplierId: supplier.id,
                  phrase,
                  category: u.category,
                  status: 'ACTIVE',
                  monthlyPrice: 0,
                },
              })
            }
          }

          return newUser
        })

        results.push({ email: u.email, success: true, id: user.id })
      } catch (err) {
        results.push({ email: u.email, success: false, error: err instanceof Error ? err.message : 'Error' })
      }
    }

    const created = results.filter(r => r.success).length
    const failed = results.filter(r => !r.success).length

    return NextResponse.json({
      ok: true,
      message: `${created} usuarios creados, ${failed} fallidos`,
      created,
      failed,
      results,
    })
  } catch (error) {
    console.error('[bulk-users] error:', error)
    return NextResponse.json(
      { error: 'Error al crear usuarios', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
