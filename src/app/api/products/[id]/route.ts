import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await db.product.findUnique({
    where: { id },
    include: { category: true, supplier: true },
  })
  if (!product) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(product)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole('ADMIN', 'SUPPLIER')
  if (auth instanceof NextResponse) return auth
  const { id } = await params
  const body = await req.json()

  // Verificar ownership para SUPPLIER (no ADMIN)
  if (auth.role === 'SUPPLIER') {
    const supplier = await db.supplier.findUnique({ where: { userId: auth.id }, select: { id: true } })
    if (!supplier) return NextResponse.json({ error: 'No tienes proveedor asociado' }, { status: 403 })
    const existing = await db.product.findUnique({ where: { id }, select: { supplierId: true } })
    if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
    if (existing.supplierId !== supplier.id) {
      return NextResponse.json({ error: 'No puedes editar productos de otro proveedor' }, { status: 403 })
    }
    // Evitar cambiar supplierId desde el cliente
    delete body.supplierId
  }

  const update: Record<string, unknown> = { ...body }
  if (body.tags && Array.isArray(body.tags)) update.tags = JSON.stringify(body.tags)
  if (body.compareAtPrice === '') update.compareAtPrice = null
  if (body.price != null) update.price = Number(body.price)
  if (body.stock != null) update.stock = Number(body.stock)
  const product = await db.product.update({ where: { id }, data: update })
  return NextResponse.json(product)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole('ADMIN', 'SUPPLIER')
  if (auth instanceof NextResponse) return auth
  const { id } = await params
  const { searchParams } = new URL(req.url)
  const permanent = searchParams.get('permanent') === 'true'

  // Verificar ownership para SUPPLIER (no ADMIN)
  if (auth.role === 'SUPPLIER') {
    const supplier = await db.supplier.findUnique({ where: { userId: auth.id }, select: { id: true } })
    if (!supplier) return NextResponse.json({ error: 'No tienes proveedor asociado' }, { status: 403 })
    const product = await db.product.findUnique({ where: { id }, select: { supplierId: true } })
    if (!product) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
    if (product.supplierId !== supplier.id) {
      return NextResponse.json({ error: 'No puedes eliminar productos de otro proveedor' }, { status: 403 })
    }
  }

  if (permanent) {
    await db.product.delete({ where: { id } })
  } else {
    await db.product.update({ where: { id }, data: { status: 'ARCHIVED' } })
  }
  return NextResponse.json({ ok: true, permanent })
}
