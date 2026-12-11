import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

/**
 * GET /api/suppliers/my-orders
 *
 * Devuelve los pedidos (Orders) que contienen al menos un producto del
 * proveedor autenticado (SUPPLIER). Solo ADMIN y SUPPLIER pueden llamarlo.
 *
 * El ADMIN ve todos los pedidos del marketplace (para auditoría).
 * El SUPPLIER solo ve los pedidos que incluyen sus productos.
 *
 * Cada pedido incluye:
 * - orderNumber, total, status, paymentStatus, paymentMethod
 * - shippingAddress, city, createdAt
 * - buyer (name, email)
 * - items con product (name, imageUrl) — solo los del proveedor
 * - delivery (status, courier name, pickupAddress, deliveryAddress, notes)
 *
 * Ordenado por createdAt desc, límite 200.
 */
export async function GET(req: NextRequest) {
  const auth = await requireRole('SUPPLIER', 'ADMIN')
  if (auth instanceof NextResponse) return auth
  const user = auth as { id: string; role: string }

  // El SUPPLIER solo ve pedidos donde tiene productos.
  // El ADMIN ve todos los pedidos del marketplace (orderNumber empieza con DM-).
  const where: Record<string, unknown> = {
    orderNumber: { startsWith: 'DM-' },
  }

  let supplierId: string | null = null
  if (user.role === 'SUPPLIER') {
    const supplier = await db.supplier.findUnique({
      where: { userId: user.id },
      select: { id: true },
    })
    if (!supplier) {
      return NextResponse.json([])
    }
    supplierId = supplier.id
    where.items = { some: { product: { supplierId: supplier.id } } }
  }

  const orders = await db.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: {
      user: { select: { name: true, email: true, phone: true } },
      items: {
        // Si es supplier, solo sus items; si es admin, todos
        where: supplierId ? { product: { supplierId } } : undefined,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              imageUrl: true,
              price: true,
              supplierId: true,
            },
          },
        },
      },
      delivery: {
        include: {
          courier: { include: { user: { select: { name: true, phone: true } } } },
        },
      },
    },
  })

  return NextResponse.json(orders)
}
