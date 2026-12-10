import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

/**
 * GET /api/dima/setup-courier?token=dimar-setup-2024
 *
 * Crea un usuario COURIER demo para probar la app de mensajería.
 * Credenciales: delta@dimarclub.com / dimar123
 *
 * Si ya existe, resetea la contraseña a dimar123 y crea/actualiza el Courier.
 */
export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get('token')
    const expected = process.env.SETUP_TOKEN || 'dimar-setup-2024'
    if (token !== expected) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const PASSWORD = 'dimar123'
    const hashedPassword = await bcrypt.hash(PASSWORD, 10)
    const results: string[] = []

    // 1. Crear o actualizar usuario COURIER
    const existingUser = await db.user.findUnique({ where: { email: 'delta@dimarclub.com' } })
    let userId: string

    if (existingUser) {
      await db.user.update({
        where: { id: existingUser.id },
        data: {
          password: hashedPassword,
          role: 'COURIER',
          name: 'Carlos Delta (Mensajero)',
          phone: '099444444',
          city: 'Guayaquil',
        },
      })
      userId = existingUser.id
      results.push('delta@dimarclub.com actualizado (COURIER, dimar123)')
    } else {
      const newUser = await db.user.create({
        data: {
          email: 'delta@dimarclub.com',
          name: 'Carlos Delta (Mensajero)',
          role: 'COURIER',
          phone: '099444444',
          city: 'Guayaquil',
          affiliateCode: 'DELTA-001',
          password: hashedPassword,
        },
      })
      userId = newUser.id
      results.push('delta@dimarclub.com creado (COURIER, dimar123)')
    }

    // 2. Crear o actualizar el registro Courier asociado
    const existingCourier = await db.courier.findUnique({ where: { userId } })
    if (existingCourier) {
      await db.courier.update({
        where: { userId },
        data: {
          vehicleType: 'MOTORCYCLE',
          vehicleModel: 'Moto Delta',
          licensePlate: 'DEL-001',
          licenseNumber: 'LIC-DEL-001',
          available: true,
          rating: 5,
          zone: 'Guayaquil',
        },
      })
      results.push('Courier actualizado (Moto Delta, zona Guayaquil)')
    } else {
      await db.courier.create({
        data: {
          userId,
          vehicleType: 'MOTORCYCLE',
          vehicleModel: 'Moto Delta',
          licensePlate: 'DEL-001',
          licenseNumber: 'LIC-DEL-001',
          available: true,
          rating: 5,
          zone: 'Guayaquil',
        },
      })
      results.push('Courier creado (Moto Delta, zona Guayaquil)')
    }

    return NextResponse.json({
      ok: true,
      message: 'Mensajero demo creado/actualizado',
      results,
      credentials: {
        email: 'delta@dimarclub.com',
        password: 'dimar123',
        rol: 'COURIER',
        vehiculo: 'Moto (MOTORCYCLE)',
        zona: 'Guayaquil',
        app_url: 'https://dimarclub.com/?module=courier-app',
      },
      instrucciones: [
        '1. Cierra sesión del admin si la tienes abierta',
        '2. Inicia sesión con delta@dimarclub.com / dimar123',
        '3. Verás el botón "Mi App Delta" en la barra superior',
        '4. Ahí verás todos los pedidos que el admin te haya asignado en Logística',
      ],
    })
  } catch (error) {
    console.error('[setup-courier] error:', error)
    return NextResponse.json(
      { error: 'Error al crear mensajero', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
