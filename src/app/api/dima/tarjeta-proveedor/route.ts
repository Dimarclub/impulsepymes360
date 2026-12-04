import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/dima/tarjeta-proveedor?token=dimar-setup-2024&email=X
 * 
 * Busca un proveedor por email, genera su QR y retorna los datos
 * para la página de impresión de la tarjeta.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const token = searchParams.get('token')
    const expected = process.env.SETUP_TOKEN || 'dimar-setup-2024'
    if (token !== expected) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const email = searchParams.get('email')?.trim().toLowerCase()
    if (!email) {
      return NextResponse.json({ error: 'Email requerido' }, { status: 400 })
    }

    // Buscar el user + supplier
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, role: true, city: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    const supplier = await db.supplier.findUnique({
      where: { userId: user.id },
      select: { id: true, companyName: true, category: true, city: true, phone: true }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'No tiene perfil de proveedor' }, { status: 404 })
    }

    // Mapear categoría a imagen
    const CATEGORIA_IMAGES: Record<string, string> = {
      'Salud y Bienestar': 'nutricion.png',
      'Salud': 'nutricion.png',
      'Restaurantes': 'nutricion.png',
      'Comida y Bebidas': 'nutricion.png',
      'Bazar y Papelería': 'pediatria.png',
      'Juguetes': 'pediatria.png',
      'Cosméticos y Cuidado Personal': 'dermatologia.png',
      'Electrónica': 'oftalmologia.png',
      'Ropa y Moda': 'dermatologia.png',
      'Hogar y Muebles': 'fisioterapia.png',
      'Servicios': 'psicologia.png',
      'Hoteles y Turismo': 'veterinaria.png',
      'Autos y Vehículos': 'fisioterapia.png',
      'Otros': 'psicologia.png',
    }

    const imagen = CATEGORIA_IMAGES[supplier.category || ''] || 'psicologia.png'
    const storeUrl = `https://dimarclub.com/proveedor/${supplier.id}`
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(storeUrl)}`
    const imgUrl = `https://dimarclub.com/categorias-medicas/${imagen}`

    return NextResponse.json({
      ok: true,
      tarjeta: {
        supplierId: supplier.id,
        companyName: supplier.companyName,
        category: supplier.category,
        city: supplier.city,
        storeUrl,
        qrUrl,
        imgUrl,
        categoriaImagen: imagen,
      },
      mensaje: 'Tarjeta lista para imprimir',
      urlImpresion: `https://dimarclub.com/tarjeta-individual.html?supplier=${supplier.id}`,
    })
  } catch (error) {
    console.error('[tarjeta-proveedor] error:', error)
    return NextResponse.json(
      { error: 'Error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
