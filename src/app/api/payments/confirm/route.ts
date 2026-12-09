import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createOrderCommissions } from '@/lib/commissions'
import { requireSession } from '@/lib/security/auth'
import { getPaymentProvider } from '@/lib/services/payment'
import { notifyOrderReceived, notify } from '@/lib/services/notifications'

export async function POST(req: NextRequest) {
  const auth = await requireSession()
  if (auth instanceof NextResponse) return auth

  const body = await req.json()
  const { orderId, paymentIntentId } = body as { orderId: string; paymentIntentId: string }

  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } })
  if (!order) return NextResponse.json({ error: 'Orden no encontrada' }, { status: 404 })
  if (order.userId !== auth.id && auth.role !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }
  if (order.paymentStatus === 'PAID') return NextResponse.json({ error: 'Orden ya pagada' }, { status: 400 })

  const provider = getPaymentProvider()
  const result = await provider.confirm(paymentIntentId)

  if (!result.success) {
    await db.order.update({ where: { id: orderId }, data: { status: 'CANCELLED', paymentStatus: 'REFUNDED' } })
    return NextResponse.json({ success: false, error: 'Pago rechazado' }, { status: 402 })
  }

  await db.$transaction(async (tx) => {
    await tx.order.update({ where: { id: orderId }, data: { status: 'CONFIRMED', paymentStatus: 'PAID' } })
    for (const item of order.items) {
      await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } })
    }
    // Comisiones de red (1% x 3 niveles)
    await createOrderCommissions(tx, { orderId, buyerId: order.userId, base: order.subtotal })

    // Crear delivery para logística (si hay productos del marketplace)
    if (order.subtotal > 0) {
      // Obtener el supplier del primer item para la dirección de retiro
      const firstItem = await tx.orderItem.findFirst({
        where: { orderId },
        include: { product: { include: { supplier: true } } },
      })
      const pickupAddress = firstItem?.product?.supplier
        ? `${firstItem.product.supplier.companyName} — ${firstItem.product.supplier.address || firstItem.product.supplier.city || 'Por coordinar'}`
        : 'Por coordinar'

      await tx.delivery.create({
        data: {
          orderId,
          status: 'PENDING',
          pickupAddress,
          deliveryAddress: order.shippingAddress || 'Por coordinar',
          estimatedPrice: 0,
        },
      })
    }
  })

  const buyer = await db.user.findUnique({ where: { id: order.userId } })

  // Notificar a proveedores
  const items = await db.orderItem.findMany({
    where: { orderId },
    include: { product: { include: { supplier: { include: { user: true } } } } },
  })
  const notified = new Set<string>()
  for (const item of items) {
    const su = item.product?.supplier?.user
    if (su && !notified.has(su.id)) {
      notified.add(su.id)
      notifyOrderReceived(su.id, order.orderNumber, order.total, buyer?.name || 'Cliente').catch(() => {})
    }
  }

  // Notificar al comprador
  notify({
    userId: order.userId,
    type: 'ORDER_RECEIVED',
    title: `¡Pedido ${order.orderNumber} confirmado!`,
    message: `Tu pedido por $${order.total.toFixed(2)} fue confirmado. Estamos preparando tu envío.`,
    link: '/?module=marketplace',
  }).catch(() => {})

  // Notificar a todos los ADMIN
  const admins = await db.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } })
  if (admins.length > 0) {
    await db.notification.createMany({
      data: admins.map((a) => ({
        userId: a.id,
        type: 'ORDER_RECEIVED',
        title: `Nuevo pedido ${order.orderNumber}`,
        message: `Pedido de ${buyer?.name || 'cliente'} por $${order.total.toFixed(2)} (${items.length} items). Requiere asignar mensajero en Logística.`,
        link: '/?module=logistics',
      })),
    })
  }

  return NextResponse.json({ success: true, orderId, orderNumber: order.orderNumber, transactionId: result.transactionId, provider: result.provider })
}
