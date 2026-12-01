import { db } from '../src/lib/db'
import bcrypt from 'bcryptjs'

// 10 categorías médicas × 7 proveedores cada una = 70
const CATEGORIAS = [
  { nombre: 'Odontología', imagen: 'odontologia.png', fraseBase: 'dentista odontología' },
  { nombre: 'Cardiología', imagen: 'cardiologia.png', fraseBase: 'cardiólogo corazón' },
  { nombre: 'Dermatología', imagen: 'dermatologia.png', fraseBase: 'dermatólogo piel' },
  { nombre: 'Pediatría', imagen: 'pediatria.png', fraseBase: 'pediatra niños' },
  { nombre: 'Ginecología', imagen: 'ginecologia.png', fraseBase: 'ginecólogo mujer' },
  { nombre: 'Oftalmología', imagen: 'oftalmologia.png', fraseBase: 'oftalmólogo ojos' },
  { nombre: 'Nutrición', imagen: 'nutricion.png', fraseBase: 'nutricionista dieta' },
  { nombre: 'Psicología', imagen: 'psicologia.png', fraseBase: 'psicólogo terapia' },
  { nombre: 'Fisioterapia', imagen: 'fisioterapia.png', fraseBase: 'fisioterapeuta rehabilitación' },
  { nombre: 'Veterinaria', imagen: 'veterinaria.png', fraseBase: 'veterinario mascotas' },
]

const NOMBRES = ['Ana', 'Carlos', 'María', 'José', 'Lucía', 'Pedro', 'Sofía', 'Diego', 'Carmen', 'Luis', 'Patricia', 'Andrés', 'Gabriela', 'Fernando', 'Valeria', 'Roberto', 'Elena', 'Javier', 'Daniela', 'Manuel', 'Camila', 'Ricardo', 'Isabel', 'Esteban', 'Paula', 'Tomás', 'Adriana', 'Sebastián', 'Mónica', 'Felipe', 'Carolina', 'Raúl', 'Verónica', 'Óscar', 'Ximena', 'Andrea', 'Bruno', 'Clara', 'Gonzalo', 'Hilda', 'Iván', 'Juliana', 'Kevin', 'Lorena', 'Mateo', 'Natalia', 'Óscar', 'Paola', 'Quito', 'Renata', 'Santiago', 'Tania', 'Ulises', 'Victoria', 'William', 'Yolanda', 'Zoila', 'Álvaro', 'Beatriz', 'César', 'Débora', 'Emilio', 'Fabiola', 'Germán', 'Helena', 'Ignacio']

const APELLIDOS = ['García', 'López', 'Martínez', 'Rodríguez', 'González', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Vargas', 'Castro', 'Ortiz', 'Romero', 'Herrera', 'Mendoza', 'Suárez', 'Cárdenas', 'Moreno', 'Jiménez', 'Vélez', 'Paredes', 'Tinoco', 'Salazar', 'Cevallos', 'Mora', 'Acosta', 'Bravo', 'Caicedo', 'Dávila', 'Espinosa', 'Fierro', 'Guerra', 'Iza', 'Jaramillo', 'Lara', 'Maldonado', 'Naranjo', 'Ochoa', 'P once', 'Quispe', 'Ramos', 'Sandoval', 'Toapanta', 'Uquillas', 'Valdivieso', 'Yánez', 'Zambrano', 'Andrade', 'Bautista', 'Cabrera', 'Delgado', 'Estrella', 'Falconí', 'Gualán', 'Haro', 'Intriago', 'Joya', 'Loor', 'Mantilla', 'Naranjo', 'Orellana', 'Pilamunga', 'Quevedo', 'Rivadeneira', 'Sarango', 'Taña', 'Uglesias', 'Vinueza', 'Yaguache']

async function main() {
  const CITY = 'Santo Domingo'
  let created = 0
  let failed = 0
  const results: Array<{name: string, company: string, category: string, email: string, id: string, storeUrl: string, qrUrl: string, imagen: string}> = []

  let nameIdx = 0
  for (const cat of CATEGORIAS) {
    for (let i = 0; i < 7; i++) {
      const nombre = NOMBRES[nameIdx % NOMBRES.length]
      const apellido = APELLIDOS[(nameIdx * 3) % APELLIDOS.length]
      nameIdx++
      const companyName = `Clínica ${nombre} ${apellido}`
      const email = `${nombre.toLowerCase()}.${apellido.toLowerCase()}${i}@dimarclub.com`
      const phone = `099${Math.floor(1000000 + Math.random() * 8999999)}`
      const phrases = [
        `${cat.fraseBase} en ${CITY}`,
        `clínica ${cat.nombre.toLowerCase()} en ${CITY}`,
        `${cat.fraseBase} consulta médica`,
      ]

      try {
        // Verificar si ya existe
        const existing = await db.user.findUnique({ where: { email } })
        if (existing) {
          // Ya existe, solo agregarlo a los resultados
          const supplier = await db.supplier.findUnique({ where: { userId: existing.id } })
          const storeUrl = supplier ? `https://dimarclub.com/proveedor/${supplier.id}` : 'https://dimarclub.com'
          const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(storeUrl)}`
          results.push({ name: existing.name, company: supplier?.companyName || companyName, category: cat.nombre, email, id: existing.id, storeUrl, qrUrl, imagen: cat.imagen })
          console.log(`↻ Ya existe: ${email}`)
          continue
        }

        const hashedPassword = await bcrypt.hash('dimar123', 10)
        const affiliateCode = companyName.slice(0, 4).toUpperCase() + Math.floor(1000 + Math.random() * 9000)

        const user = await db.$transaction(async (tx) => {
          const newUser = await tx.user.create({
            data: {
              email,
              name: `Dr(a). ${nombre} ${apellido}`,
              role: 'SUPPLIER',
              password: hashedPassword,
              phone,
              city: CITY,
              affiliateCode,
            },
          })

          const supplier = await tx.supplier.create({
            data: {
              userId: newUser.id,
              companyName,
              phone,
              address: `${CITY}, Ecuador`,
              city: CITY,
              category: 'Salud y Bienestar',
              verified: true,
              rating: 5,
            },
          })

          await tx.supplierBranch.create({
            data: {
              supplierId: supplier.id,
              name: 'Matriz',
              city: CITY,
              sector: 'Centro',
              address: `${CITY}, Ecuador`,
              phone,
              isMain: true,
            },
          })

          for (const phrase of phrases) {
            await tx.searchPhrase.create({
              data: { supplierId: supplier.id, phrase, category: cat.nombre, status: 'ACTIVE', monthlyPrice: 0 },
            })
          }

          return { newUser, supplier }
        })

        const storeUrl = `https://dimarclub.com/proveedor/${user.supplier.id}`
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(storeUrl)}`
        results.push({ name: user.newUser.name, company: user.supplier.companyName, category: cat.nombre, email, id: user.newUser.id, storeUrl, qrUrl, imagen: cat.imagen })
        created++
        console.log(`✓ ${created}. ${user.newUser.name} — ${companyName} (${cat.nombre})`)
      } catch (err) {
        failed++
        console.error(`✗ ${email}: ${err}`)
      }
    }
  }

  // Generar HTML con todos los QRs e imágenes
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>70 Proveedores Médicos — Dimarclub</title>
<style>
  body { font-family: system-ui, sans-serif; background: #f5f5f5; padding: 20px; }
  h1 { text-align: center; color: #00A886; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; max-width: 1200px; margin: 0 auto; }
  .card { background: white; border-radius: 12px; padding: 16px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
  .card img.cat { width: 80px; height: 80px; object-fit: cover; border-radius: 50%; margin-bottom: 8px; }
  .card img.qr { width: 150px; height: 150px; margin: 8px 0; }
  .card h3 { font-size: 14px; margin: 4px 0; color: #333; }
  .card p { font-size: 12px; color: #666; margin: 2px 0; }
  .badge { display: inline-block; background: #00A886; color: white; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: bold; }
  @media print { .card { break-inside: avoid; } }
</style>
</head>
<body>
<h1>70 Proveedores Médicos — Dimarclub</h1>
<p style="text-align: center; color: #666;">Santo Domingo, Ecuador · Escanea el QR para ver la tienda</p>
<div class="grid">
${results.map((r, i) => `  <div class="card">
    <img class="cat" src="categorias-medicas/${r.imagen}" alt="${r.category}">
    <span class="badge">${r.category}</span>
    <h3>${r.company}</h3>
    <p>${r.name}</p>
    <p>📞 ${r.email.replace('@dimarclub.com', '')}</p>
    <img class="qr" src="${r.qrUrl}" alt="QR ${r.company}">
    <p style="font-size: 10px; color: #00A886;">Escanea para ver la tienda</p>
  </div>`).join('\n')}
</div>
</body>
</html>`

  const fs = await import('fs')
  fs.writeFileSync('download/70-proveedores-medicos.html', html)
  console.log(`\n✅ ${created} creados, ${failed} fallidos`)
  console.log(`📄 HTML generado: download/70-proveedores-medicos.html`)
}

main().catch(console.error).finally(() => process.exit(0))
