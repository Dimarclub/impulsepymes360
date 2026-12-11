import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/security/auth'

/**
 * PATCH /api/cpa-tasks/admin/[id]/task-review
 *
 * Revisa una TAREA CPA (no una completion) creada por un proveedor.
 * El proveedor crea tareas en estado PENDING → el admin las revisa aquí.
 *
 * Body:
 *   - action: 'approve' | 'reject'
 *   - adminNotes?: string (obligatorio al rechazar)
 *
 * approve:  status=ACTIVE, startDate=now (el reloj arranca al aprobar).
 *           Notifica a clientes/afiliados/socios que la tarea está disponible.
 *           Notifica al proveedor creador que su tarea fue aprobada.
 *
 * reject:   status=REJECTED.
 *           Notifica al proveedor creador con las notas del admin.
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole('ADMIN')
  if (auth instanceof NextResponse) return auth
  const admin = auth as { id: string; name: string }

  const { id: taskId } = await params

  let body: { action?: string; adminNotes?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Cuerpo inválido' }, { status: 400 })
  }

  const action = (body.action || '').toLowerCase()
  if (action !== 'approve' && action !== 'reject') {
    return NextResponse.json({ error: 'action debe ser approve o reject' }, { status: 400 })
  }

  try {
    const task = await db.cpaTask.findUnique({ where: { id: taskId } })
    if (!task) {
      return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })
    }
    if (task.status !== 'PENDING') {
      return NextResponse.json(
        { error: `La tarea ya fue revisada (estado: ${task.status})` },
        { status: 400 }
      )
    }

    if (action === 'approve') {
      // Activar la tarea: startDate = now para que el reloj arranque hoy
      await db.cpaTask.update({
        where: { id: taskId },
        data: { status: 'ACTIVE', startDate: new Date() },
      })

      // Notificar a clientes/afiliados/socios (capped a 200)
      try {
        const recipients = await db.user.findMany({
          where: { role: { in: ['CLIENT', 'AFFILIATE', 'PARTNER'] } },
          select: { id: true },
          take: 200,
        })
        if (recipients.length > 0) {
          await db.notification.createMany({
            data: recipients.map((r) => ({
              userId: r.id,
              type: 'CPA_TASK_NEW',
              title: 'Nueva tarea CPA disponible',
              message: `¡${task.title} está disponible! Completa la tarea y gana $${task.commission.toFixed(2)}.`,
              link: '/?module=cpa-tasks',
            })),
          })
        }
      } catch (notifErr) {
        console.error('[cpa-tasks task-review approve] notif users error:', notifErr)
      }

      // Notificar al proveedor creador
      try {
        await db.notification.create({
          data: {
            userId: task.createdBy,
            type: 'CPA_TASK_NEW',
            title: `Tarea "${task.title}" aprobada`,
            message: `Tu tarea CPA fue aprobada y ya está publicada a todos los usuarios. Comisión: $${task.commission.toFixed(2)}/participante.`,
            link: '/?module=supplier-backoffice',
          },
        })
      } catch (notifErr) {
        console.error('[cpa-tasks task-review approve] notif creator error:', notifErr)
      }

      return NextResponse.json({
        ok: true,
        action: 'approve',
        message: 'Tarea aprobada y publicada a todos los usuarios.',
      })
    } else {
      // reject
      const notes = body.adminNotes?.trim()
      if (!notes) {
        return NextResponse.json(
          { error: 'Las notas del administrador son obligatorias al rechazar' },
          { status: 400 }
        )
      }

      await db.cpaTask.update({
        where: { id: taskId },
        data: { status: 'REJECTED' },
      })

      // Notificar al proveedor creador
      try {
        await db.notification.create({
          data: {
            userId: task.createdBy,
            type: 'CPA_TASK_NEW',
            title: `Tarea "${task.title}" rechazada`,
            message: `Tu tarea CPA fue rechazada. Motivo: ${notes}`,
            link: '/?module=supplier-backoffice',
          },
        })
      } catch (notifErr) {
        console.error('[cpa-tasks task-review reject] notif creator error:', notifErr)
      }

      return NextResponse.json({
        ok: true,
        action: 'reject',
        message: 'Tarea rechazada. El proveedor fue notificado.',
      })
    }
  } catch (err) {
    console.error('[cpa-tasks task-review] error:', err)
    return NextResponse.json({ error: 'No se pudo revisar la tarea' }, { status: 500 })
  }
}
