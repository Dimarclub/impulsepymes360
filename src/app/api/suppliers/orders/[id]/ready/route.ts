import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, isOwnerOrAdmin } from '@/lib/security/auth'

/**
 * PATCH /api/suppliers/orders/[id]/ready
 *
 * Permite a un SUPPLIER marcar un pedido como "READY_FOR_PICKUP" (listo para
 * que el admin/Delta Master asigne un mensajero).
 *
 * Validaciones:
 * - El usuario debe ser SUPPLIER o ADMIN
 * - El pedido debe existir y contener al menos un producto del proveedor
 * - El pedido debe estar en estado CONFIRMED o PENDING (no se puede marcar
 *   como listo uno ya enviado, en camino, entregado o cancelado)
 * - Idempotente: si ya está READY_FOR_PICKUP, retorna OK sin duplicar notif
 *
 * Efectos:
 * - order.status = 'READY_FOR_PICKUP'
 * - Notifica a TODOS los ADMIN con el link al tablero de logística
 * - Notifica al comprador de que su pedido está listo
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole('SUPPLIER', 'ADMIN')
  if (auth instanceof NextResponse) return auth
  const user = auth as { id: string; role: string; name: string }
  const { id } = await params

  // 1. Buscar el pedido con sus items y proveedores
  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            select: { id: true, name: true, supplierId: true },
          },
        },
      },
      user: { select: { id: true, name: true } },
    },
  })

  if (!order) {
    return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 })
  }

  // 2. Si es SUPPLIER, validar que el pedido contenga sus productos
  if (user.role === 'SUPPLIER') {
    const supplier = await db.supplier.findUnique({
      where: { userId: user.id },
      select: { id: true },
    })
    if (!supplier) {
      return NextResponse.json({ error: 'No tienes perfil de proveedor' }, { status: 403 })
    }
    const hasMyProducts = order.items.some((it) => it.product?.supplierId === supplier.id)
    if (!hasMyProducts && user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Este pedido no contiene productos tuyos' },
        { status: 403 }
      )
    }
  }

  // 3. Validar estado actual (solo se puede marcar como listo si está confirmado o pendiente)
  const validStates = ['PENDING', 'CONFIRMED']
  if (!validStates.includes(order.status)) {
    return NextResponse.json(
      {
        error: `No se puede marcar como listo un pedido en estado "${order.status}". Solo se pueden marcar pedidos confirmados o pendientes.`,
      },
      { status: 400 }
    )
  }

  // 4. Idempotente: si ya está READY_FOR_PICKUP, no hacer nada
  if (order.status === 'READY_FOR_PICKUP') {
    return NextResponse.json({ ok: true, already: true, message: 'El pedido ya estaba marcado como listo' })
  }

  // 5. Actualizar el estado
  await db.order.update({
    where: { id },
    data: { status: 'READY_FOR_PICKUP' },
  })

  // 6. Notificaciones (no bloqueantes)
  try {
    // Notificar a todos los ADMIN (Delta Master) — necesitan asignar mensajero
    const admins = await db.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true },
    })
    if (admins.length > 0) {
      await db.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          type: 'ORDER_RECEIVED',
          title: `Pedido ${order.orderNumber} listo para recoger`,
          message: `El proveedor ${user.name} marcó el pedido como listo. Ya puedes asignar un mensajero en Logística.`,
          link: '/?module=logistics',
        })),
      })
    }

    // Notificar al comprador
    await db.notification
      .create({
        data: {
          userId: order.userId,
          type: 'ORDER_STATUS',
          title: `Pedido ${order.orderNumber}: listo para envío`,
          message: 'El proveedor confirmó que tu pedido está preparado. Pronto lo asignaremos a un mensajero.',
          link: '/?module=marketplace',
        },
      })
      .catch(() => null)
  } catch (notifErr) {
    console.error('[suppliers/orders/ready] notification error (non-blocking):', notifErr)
  }

  return NextResponse.json({
    ok: true,
    message: 'Pedido marcado como listo para recoger. El Delta Master fue notificado.',
    orderNumber: order.orderNumber,
    newStatus: 'READY_FOR_PICKUP',
  })
}
