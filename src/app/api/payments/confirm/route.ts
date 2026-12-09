import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createOrderCommissions } from '@/lib/commissions'
import { requireSession } from '@/lib/security/auth'
import { getPaymentProvider } from '@/lib/services/payment'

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

  // Todo en una transacción
  await db.$transaction(async (tx) => {
    // 1. Actualizar orden a CONFIRMED + PAID
    await tx.order.update({
      where: { id: orderId },
      data: { status: 'CONFIRMED', paymentStatus: 'PAID' },
    })

    // 2. Descontar stock
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      })
    }

    // 3. Comisiones de red (1% x 3 niveles)
    await createOrderCommissions(tx, { orderId, buyerId: order.userId, base: order.subtotal })

    // 4. Crear delivery para logística
    if (order.subtotal > 0) {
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

  // 5. Notificaciones (fuera de la transacción, no bloqueantes)
  try {
    const buyer = await db.user.findUnique({
      where: { id: order.userId },
      select: { name: true },
    })

    // Notificar al comprador
    await db.notification.create({
      data: {
        userId: order.userId,
        type: 'ORDER_RECEIVED',
        title: `¡Pedido ${order.orderNumber} confirmado!`,
        message: `Tu pedido por $${order.total.toFixed(2)} fue confirmado. Estamos preparando tu envío.`,
        link: '/?module=marketplace',
      },
    })

    // Notificar a TODOS los ADMIN
    const admins = await db.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true },
    })

    if (admins.length > 0) {
      await db.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          type: 'ORDER_RECEIVED',
          title: `Nuevo pedido ${order.orderNumber}`,
          message: `Pedido de ${buyer?.name || 'cliente'} por $${order.total.toFixed(2)} (${order.items.length} items). Requiere asignar mensajero en Logística.`,
          link: '/?module=logistics',
        })),
      })
    }
  } catch (notifErr) {
    console.error('[payments/confirm] notification error (non-blocking):', notifErr)
  }

  return NextResponse.json({
    success: true,
    orderId,
    orderNumber: order.orderNumber,
    transactionId: result.transactionId,
    provider: result.provider,
  })
}
