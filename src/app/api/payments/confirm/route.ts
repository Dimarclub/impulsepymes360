import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createOrderCommissions } from '@/lib/commissions'
import { requireSession } from '@/lib/security/auth'
import { getPaymentProvider } from '@/lib/services/payment'

export async function POST(req: NextRequest) {
  const auth = await requireSession()
  if (auth instanceof NextResponse) return auth

  let orderId: string | undefined
  try {
    const body = await req.json()
    const { orderId: oid, paymentIntentId } = body as {
      orderId: string
      paymentIntentId: string
    }
    orderId = oid

    if (!orderId || !paymentIntentId) {
      return NextResponse.json(
        { error: 'Faltan datos: orderId y paymentIntentId son requeridos' },
        { status: 400 }
      )
    }

    const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } })
    if (!order) return NextResponse.json({ error: 'Orden no encontrada' }, { status: 404 })
    if (order.userId !== auth.id && auth.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }
    if (order.paymentStatus === 'PAID') {
      return NextResponse.json(
        { error: 'Esta orden ya fue pagada anteriormente' },
        { status: 400 }
      )
    }

    // 1. Confirmar con el proveedor de pago (TestProvider siempre success=true)
    const provider = getPaymentProvider()
    let result
    try {
      result = await provider.confirm(paymentIntentId)
    } catch (payErr) {
      console.error('[payments/confirm] provider error:', payErr)
      await db.order
        .update({ where: { id: orderId }, data: { status: 'CANCELLED', paymentStatus: 'REFUNDED' } })
        .catch(() => null)
      return NextResponse.json(
        { error: 'No se pudo contactar con el proveedor de pago. Intenta de nuevo.' },
        { status: 402 }
      )
    }

    if (!result.success) {
      await db.order
        .update({ where: { id: orderId }, data: { status: 'CANCELLED', paymentStatus: 'REFUNDED' } })
        .catch(() => null)
      return NextResponse.json({ success: false, error: 'Pago rechazado' }, { status: 402 })
    }

    // 2. Transacción principal (orden + stock + comisiones + delivery)
    try {
      await db.$transaction(async (tx) => {
        // 2a. Actualizar orden a CONFIRMED + PAID
        await tx.order.update({
          where: { id: orderId },
          data: { status: 'CONFIRMED', paymentStatus: 'PAID' },
        })

        // 2b. Descontar stock (no bloqueante si el producto se borra)
        for (const item of order.items) {
          await tx.product
            .update({
              where: { id: item.productId },
              data: { stock: { decrement: item.quantity } },
            })
            .catch(() => null)
        }

        // 2c. Comisiones de red (1% x 3 niveles) — no falla si no hay sponsor
        await createOrderCommissions(tx, { orderId, buyerId: order.userId, base: order.subtotal }).catch(
          (e) => console.error('[payments/confirm] commissions error (non-blocking):', e)
        )

        // 2d. Crear delivery para logística (no bloqueante)
        try {
          const firstItem = await tx.orderItem.findFirst({
            where: { orderId },
            include: { product: { include: { supplier: true } } },
          })
          const pickupAddress = firstItem?.product?.supplier
            ? `${firstItem.product.supplier.companyName} — ${
                firstItem.product.supplier.address || firstItem.product.supplier.city || 'Por coordinar'
              }`
            : 'Por coordinar'

          // Solo crear si no existe ya (idempotente)
          const existingDelivery = await tx.delivery.findUnique({ where: { orderId } })
          if (!existingDelivery) {
            await tx.delivery.create({
              data: {
                orderId,
                status: 'PENDING',
                pickupAddress,
                deliveryAddress: order.shippingAddress || 'Por coordinar',
                amountToCollect: 0,
              },
            })
          }
        } catch (deliveryErr) {
          console.error('[payments/confirm] delivery error (non-blocking):', deliveryErr)
        }
      })
    } catch (txErr) {
      // La transacción falló, pero el pago ya se confirmó en el proveedor.
      // Registramos el detalle y dejamos la orden en PAID (la comisión se
      // reconciliará manualmente) para no perjudicar al cliente.
      console.error('[payments/confirm] DB transaction error:', txErr)
      await db.order
        .update({
          where: { id: orderId },
          data: { status: 'CONFIRMED', paymentStatus: 'PAID' },
        })
        .catch(() => null)
      return NextResponse.json({
        success: true,
        orderId,
        orderNumber: order.orderNumber,
        transactionId: result.transactionId,
        provider: result.provider,
        warning: 'Pago confirmado, pero hubo un problema al registrar el envío. Lo resolveremos manualmente.',
      })
    }

    // 3. Notificaciones (fuera de la transacción, no bloqueantes)
    try {
      const buyer = await db.user.findUnique({
        where: { id: order.userId },
        select: { name: true },
      })

      await db.notification.create({
        data: {
          userId: order.userId,
          type: 'ORDER_RECEIVED',
          title: `¡Pedido ${order.orderNumber} confirmado!`,
          message: `Tu pedido por $${order.total.toFixed(2)} fue confirmado. Estamos preparando tu envío.`,
          link: '/?module=marketplace',
        },
      })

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
  } catch (err) {
    console.error('[payments/confirm] unexpected error:', err)
    return NextResponse.json(
      {
        error: 'Error inesperado al procesar el pago. Intenta de nuevo o contacta soporte.',
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    )
  }
}
