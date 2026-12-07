import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/tarjetas-pdf
 * Genera un PDF con 70 tarjetas de 10cm × 5cm (QR izquierda + imagen derecha)
 * Con margen de 3mm entre tarjetas.
 * No requiere auth (los datos son públicos).
 */

const CATEGORIAS = [
  { nombre: 'Odontología', imagen: 'odontologia.png' },
  { nombre: 'Cardiología', imagen: 'cardiologia.png' },
  { nombre: 'Dermatología', imagen: 'dermatologia.png' },
  { nombre: 'Pediatría', imagen: 'pediatria.png' },
  { nombre: 'Ginecología', imagen: 'ginecologia.png' },
  { nombre: 'Oftalmología', imagen: 'oftalmologia.png' },
  { nombre: 'Nutrición', imagen: 'nutricion.png' },
  { nombre: 'Psicología', imagen: 'psicologia.png' },
  { nombre: 'Fisioterapia', imagen: 'fisioterapia.png' },
  { nombre: 'Veterinaria', imagen: 'veterinaria.png' },
]

export async function GET() {
  try {
    // Obtener proveedores de Santo Domingo
    const suppliers = await db.supplier.findMany({
      where: { city: { contains: 'Santo Domingo', mode: 'insensitive' } },
      select: { id: true, companyName: true },
      take: 70,
    })

    if (!suppliers || suppliers.length === 0) {
      return NextResponse.json({ error: 'No hay proveedores de Santo Domingo' }, { status: 404 })
    }

    // Configuración de la tarjeta
    const CARD_W = 10 * 28.3465  // 10cm en puntos (1cm = 28.3465pt)
    const CARD_H = 5 * 28.3465   // 5cm en puntos
    const QR_SIZE = 4.5 * 28.3465  // 4.5cm
    const IMG_SIZE = 3.5 * 28.3465 // 3.5cm
    const MARGIN = 3 * 28.3465 / 10 // 3mm

    // Crear PDF dinámicamente
    const { default: PDFDocument } = await import('pdfkit')
    const chunks: Buffer[] = []

    const doc = new PDFDocument({
      size: [CARD_W + MARGIN * 2, CARD_H + MARGIN * 2],
      margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
      autoFirstPage: true,
    })

    doc.on('data', (chunk: Buffer) => chunks.push(chunk))

    const pdfPromise = new Promise<Buffer>((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)))
    })

    // Función para descargar imagen de URL
    const fetchImage = async (url: string): Promise<Buffer | null> => {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(10000) })
        if (!res.ok) return null
        const arrayBuffer = await res.arrayBuffer()
        return Buffer.from(arrayBuffer)
      } catch {
        return null
      }
    }

    // Para cada proveedor, generar una página
    for (let i = 0; i < suppliers.length; i++) {
      const supplier = suppliers[i]
      const cat = CATEGORIAS[i % CATEGORIAS.length]

      if (i > 0) doc.addPage()

      const pageW = CARD_W + MARGIN * 2
      const pageH = CARD_H + MARGIN * 2
      const qrX = MARGIN + (CARD_W / 2 - QR_SIZE) / 2  // centrado en mitad izquierda
      const qrY = MARGIN + (CARD_H - QR_SIZE) / 2      // centrado verticalmente
      const imgX = MARGIN + CARD_W / 2 + (CARD_W / 2 - IMG_SIZE) / 2  // centrado en mitad derecha
      const imgY = MARGIN + (CARD_H - IMG_SIZE - 12) / 2  // un poco arriba del centro

      // QR (izquierda)
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(`https://dimarclub.com/proveedor/${supplier.id}`)}`
      const qrBuffer = await fetchImage(qrUrl)
      if (qrBuffer) {
        doc.image(qrBuffer, qrX, qrY, { width: QR_SIZE, height: QR_SIZE })
      } else {
        // Placeholder si falla el QR
        doc.rect(qrX, qrY, QR_SIZE, QR_SIZE).lineWidth(1).strokeColor('#cccccc').stroke()
        doc.fontSize(8).fillColor('#999999').text('QR no disponible', qrX + QR_SIZE/2 - 30, qrY + QR_SIZE/2 - 4)
      }

      // Imagen de categoría (derecha)
      const imgUrl = `https://dimarclub.com/categorias-medicas/${cat.imagen}`
      const imgBuffer = await fetchImage(imgUrl)
      if (imgBuffer) {
        doc.image(imgBuffer, imgX, imgY, { width: IMG_SIZE, height: IMG_SIZE })
      }

      // Label de categoría
      doc.fontSize(8).fillColor('#333333')
      doc.text(cat.nombre, imgX, imgY + IMG_SIZE + 4, { width: IMG_SIZE, align: 'center' })
    }

    doc.end()

    const pdfBuffer = await pdfPromise

    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="tarjetas-dimarclub-70.pdf"',
        'Content-Length': pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('[tarjetas-pdf] error:', error)
    return NextResponse.json(
      { error: 'Error al generar PDF', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
