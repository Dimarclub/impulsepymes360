import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

/**
 * PATCH /api/suppliers/orders/[id]/ready
 *
 * Permite a un SUPPLIER (o ADMIN) gestionar el estado de "listo para recoger"
 * de un pedido.
 *
 * Body: { action?: 'ready' | 'unmark' }
 *   - 'ready' (default): marca el pedido como READY_FOR_PICKUP
 *   - 'unmark': revierte el pedido a CONFIRMED (si te equivocaste)
 *
 * Validaciones:
 * - El usuario debe ser SUPPLIER o ADMIN
 * - El pedido debe existir y contener al menos un producto del proveedor
 * - Para 'ready': el pedido debe estar en PENDING o CONFIRMED
 * - Para 'unmark': el pedido debe estar en READY_FOR_PICKUP (no se puede
 *   revertir uno ya enviado, en camino, entregado o cancelado)
 * - Idempotente: si el pedido ya está en el estado destino, retorna OK sin
 *   duplicar notificaciones
 *
 * Efectos (action=ready):
 * - order.status = 'READY_FOR_PICKUP'
 * - Notifica a TODOS los ADMIN con el link al tablero de logística
 * - Notifica al comprador de que su pedido está listo
 *
 * Efectos (action=unmark):
 * - order.status = 'CONFIRMED'
 * - Notifica a TODOS los ADMIN de que el proveedor revirtió
 * - NO notifica al comprador (para no confundirlo)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole('SUPPLIER', 'ADMIN')
  if (auth instanceof NextResponse) return auth
  const user = auth as { id: string; role: string; name: string }
  const { id } = await params

  // Parsear el body (action opcional, default 'ready')
  let action: 'ready' | 'unmark' = 'ready'
  try {
    const body = await req.json().catch(() => ({}))
    if (body?.action === 'unmark') action = 'unmark'
  } catch {
    /* body vacío o inválido → default 'ready' */
  }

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
    if (!hasMyProducts) {
      return NextResponse.json(
        { error: 'Este pedido no contiene productos tuyos' },
        { status: 403 }
      )
    }
  }

  // 3. Validar estado actual según la acción
  if (action === 'ready') {
    const validStates = ['PENDING', 'CONFIRMED']
    if (!validStates.includes(order.status)) {
      return NextResponse.json(
        {
          error: `No se puede marcar como listo un pedido en estado "${order.status}". Solo se pueden marcar pedidos confirmados o pendientes.`,
        },
        { status: 400 }
      )
    }
    // Idempotente
    if (order.status === 'READY_FOR_PICKUP') {
      return NextResponse.json({ ok: true, already: true, message: 'El pedido ya estaba marcado como listo' })
    }

    // Actualizar el estado
    await db.order.update({ where: { id }, data: { status: 'READY_FOR_PICKUP' } })

    // Asegurar que exista un Delivery en estado PENDING para que el admin lo
    // vea en el panel "Por asignar". Los pedidos antiguos (comprados antes del
    // fix del checkout) pueden no tener delivery creado.
    try {
      const existingDelivery = await db.delivery.findUnique({ where: { orderId: id } })
      if (!existingDelivery) {
        // Buscar el supplier del proveedor para armar el pickupAddress
        let pickupAddress = 'Por coordinar'
        if (user.role === 'SUPPLIER') {
          const supplier = await db.supplier.findUnique({
            where: { userId: user.id },
            select: { companyName: true, address: true, city: true, branches: { where: { isActive: true }, orderBy: { isMain: 'desc' }, take: 1 } },
          })
          if (supplier) {
            const branch = supplier.branches[0]
            const where = branch
              ? `${branch.address}, ${branch.city}`
              : [supplier.address, supplier.city].filter(Boolean).join(', ')
            pickupAddress = `${supplier.companyName}${where ? ' — ' + where : ''}`
          }
        }
        await db.delivery.create({
          data: {
            orderId: id,
            status: 'PENDING',
            taskType: 'SOBRE',
            amountToCollect: 0,
            pickupAddress,
            deliveryAddress: order.shippingAddress || 'Por coordinar',
            notes: `Pedido ${order.orderNumber} — ${order.items.length} productos — ${order.user?.name || 'cliente'}`,
          },
        })
      } else if (existingDelivery.status !== 'PENDING') {
        // Si ya existe pero no está PENDING (ej: fue ASSIGNED pero el proveedor
        // revirtió), lo dejamos como está — el admin ya lo está gestionando.
      }
    } catch (deliveryErr) {
      console.error('[suppliers/orders/ready] delivery create error (non-blocking):', deliveryErr)
    }

    // Notificaciones (no bloqueantes)
    try {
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

  // action === 'unmark'
  if (order.status !== 'READY_FOR_PICKUP') {
    return NextResponse.json(
      {
        error: `No se puede revertir un pedido en estado "${order.status}". Solo se pueden revertir pedidos marcados como "listo para recoger".`,
      },
      { status: 400 }
    )
  }

  // Revertir el estado a CONFIRMED
  await db.order.update({ where: { id }, data: { status: 'CONFIRMED' } })

  // Notificar a los ADMIN (no al comprador)
  try {
    const admins = await db.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true },
    })
    if (admins.length > 0) {
      await db.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          type: 'ORDER_STATUS',
          title: `Pedido ${order.orderNumber} revertido`,
          message: `El proveedor ${user.name} revirtió el pedido a "Confirmado". NO lo asignes a un mensajero todavía.`,
          link: '/?module=logistics',
        })),
      })
    }
  } catch (notifErr) {
    console.error('[suppliers/orders/ready] unmark notification error (non-blocking):', notifErr)
  }

  return NextResponse.json({
    ok: true,
    message: 'Pedido revertido a "Confirmado". El Delta Master fue notificado de la reversión.',
    orderNumber: order.orderNumber,
    newStatus: 'CONFIRMED',
  })
}
