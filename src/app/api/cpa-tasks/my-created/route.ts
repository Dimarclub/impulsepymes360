import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

/**
 * GET /api/cpa-tasks/my-created
 *
 * Devuelve TODAS las tareas CPA creadas por el proveedor autenticado,
 * en cualquier estado (PENDING, ACTIVE, PAUSED, COMPLETED, EXPIRED, REJECTED).
 *
 * Para que el proveedor vea en su backoffice el estado de cada tarea:
 * - PENDING = "En revisión" (enviada al admin, esperando aprobación)
 * - ACTIVE = "Publicada" (visible a los usuarios)
 * - REJECTED = "Rechazada" (con notas del admin si las hay)
 */
export async function GET() {
  const auth = await requireRole('SUPPLIER', 'ADMIN')
  if (auth instanceof NextResponse) return auth
  const user = auth as { id: string; role: string }

  try {
    const tasks = await db.cpaTask.findMany({
      where: { createdBy: user.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })

    return NextResponse.json({ ok: true, tasks })
  } catch (err) {
    console.error('[cpa-tasks/my-created GET] error:', err)
    return NextResponse.json({ ok: true, tasks: [] })
  }
}
