'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from '@/components/ui/tabs'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Store, Users, Share2, Camera, Gift, QrCode, TrendingUp, Wallet,
  CheckCircle2, Loader2, Plus, Link2, Copy, Store as StoreIcon,
  Package, MessageSquare, Megaphone, Star, ArrowRight, Zap,
  Truck, MapPin, User, Phone, ClipboardList, Send, Tag, Trash2, Image as ImageIcon, Calendar,
  Award, DollarSign, Eye, Pause, Play, Video,
  ShoppingCart, Search, Minus, Printer, Receipt, Banknote, CreditCard, Smartphone, Building2,
  Bot, Sparkles, Navigation, Pencil, Upload, ChevronLeft, ChevronRight, FileDown,
  ShoppingBag, Clock, Phone as PhoneIcon, RefreshCw, ArrowLeft,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { OnboardingTasksPanel } from '@/components/dimar/onboarding-tasks-panel'

const fmtUsd = (n: number) => `$${(n || 0).toFixed(2)}`

export function SupplierBackofficeModule() {
  // Al cargar, si hay un tab pendiente en sessionStorage (ej: viene de "Gestionar" en alertas), usarlo
  const [tab, setTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const pending = window.sessionStorage.getItem('supplierBackofficeTab')
      if (pending) {
        window.sessionStorage.removeItem('supplierBackofficeTab')
        return pending
      }
    }
    return 'productos'
  })

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-[1320px] mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Backoffice del Proveedor</h1>
        <p className="text-muted-foreground text-sm mt-1">Gestiona tu tienda, marketing, logística y tareas</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex flex-wrap w-full gap-1 h-auto bg-muted/50 p-1 rounded-lg">
          <TabsTrigger value="productos" className="flex-1 min-w-[80px]"><Package className="size-4 md:mr-1.5" /><span className="hidden md:inline">Productos</span></TabsTrigger>
          <TabsTrigger value="pedidos" className="flex-1 min-w-[80px]"><ShoppingBag className="size-4 md:mr-1.5" /><span className="hidden md:inline">Pedidos</span></TabsTrigger>
          <TabsTrigger value="overview" className="flex-1 min-w-[80px]"><Store className="size-4 md:mr-1.5" /><span className="hidden md:inline">Resumen</span></TabsTrigger>
          <TabsTrigger value="marketing" className="flex-1 min-w-[80px]"><Megaphone className="size-4 md:mr-1.5" /><span className="hidden md:inline">Marketing</span></TabsTrigger>
          <TabsTrigger value="logistics" className="flex-1 min-w-[80px]"><Truck className="size-4 md:mr-1.5" /><span className="hidden md:inline">Logística</span></TabsTrigger>
          <TabsTrigger value="tasks" className="flex-1 min-w-[80px]"><CheckCircle2 className="size-4 md:mr-1.5" /><span className="hidden md:inline">Tareas</span></TabsTrigger>
          <TabsTrigger value="tools" className="flex-1 min-w-[80px]"><Zap className="size-4 md:mr-1.5" /><span className="hidden md:inline">Herramientas</span></TabsTrigger>
          <TabsTrigger value="ofertas" className="flex-1 min-w-[80px]"><Tag className="size-4 md:mr-1.5" /><span className="hidden md:inline">Creador de Ofertas</span></TabsTrigger>
          <TabsTrigger value="cpa" className="flex-1 min-w-[80px]"><Award className="size-4 md:mr-1.5" /><span className="hidden md:inline">Creador de Tareas CPA</span></TabsTrigger>
          <TabsTrigger value="pos" className="flex-1 min-w-[80px]"><ShoppingCart className="size-4 md:mr-1.5" /><span className="hidden md:inline">POS</span></TabsTrigger>
          <TabsTrigger value="dima-frases" className="flex-1 min-w-[80px]"><Sparkles className="size-4 md:mr-1.5" /><span className="hidden md:inline">Dima · Frases</span></TabsTrigger>
          <TabsTrigger value="dima-sucursales" className="flex-1 min-w-[80px]"><MapPin className="size-4 md:mr-1.5" /><span className="hidden md:inline">Dima · Sucursales</span></TabsTrigger>
        </TabsList>

        <TabsContent value="productos" className="mt-4"><ProductosTab /></TabsContent>
        <TabsContent value="pedidos" className="mt-4"><PedidosTab /></TabsContent>
        <TabsContent value="overview" className="mt-4"><OverviewTab /></TabsContent>
        <TabsContent value="marketing" className="mt-4"><MarketingTab /></TabsContent>
        <TabsContent value="logistics" className="mt-4"><LogisticsTab /></TabsContent>
        <TabsContent value="tasks" className="mt-4"><TasksTab /></TabsContent>
        <TabsContent value="tools" className="mt-4"><ToolsTab /></TabsContent>
        <TabsContent value="ofertas" className="mt-4"><OfertasTab /></TabsContent>
        <TabsContent value="cpa" className="mt-4"><CpaTab /></TabsContent>
        <TabsContent value="pos" className="mt-4"><PosTab /></TabsContent>
        <TabsContent value="dima-frases" className="mt-4"><DimaFrasesTab /></TabsContent>
        <TabsContent value="dima-sucursales" className="mt-4"><DimaSucursalesTab /></TabsContent>
      </Tabs>
    </div>
  )
}

// ============ PEDIDOS (para armar/despachar) ============
function PedidosTab() {
  const toast = useAppStore((s) => s.toast)
  const setModule = useAppStore((s) => s.setModule)
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'PENDING' | 'CONFIRMED' | 'READY' | 'ALL'>('CONFIRMED')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [markingId, setMarkingId] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/suppliers/my-orders')
      if (!res.ok) {
        setOrders([])
        return
      }
      const data = await res.json()
      setOrders(Array.isArray(data) ? data : [])
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  // Filtrar pedidos por estado
  const filteredOrders = useMemo(() => {
    if (filter === 'ALL') return orders
    if (filter === 'READY') return orders.filter((o) => o.status === 'READY_FOR_PICKUP')
    if (filter === 'CONFIRMED') return orders.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED')
    return orders.filter((o) => o.status === filter)
  }, [orders, filter])

  // Stats
  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED').length
    const ready = orders.filter((o) => o.status === 'READY_FOR_PICKUP').length
    const shipped = orders.filter((o) => o.status === 'SHIPPED' || o.status === 'IN_TRANSIT').length
    const delivered = orders.filter((o) => o.status === 'DELIVERED').length
    const totalRevenue = orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((s, o) => s + (o.total || 0), 0)
    return { pending, ready, shipped, delivered, totalRevenue }
  }, [orders])

  // Marcar pedido como listo para recoger
  const markAsReady = async (orderId: string) => {
    setMarkingId(orderId)
    try {
      const res = await fetch(`/api/suppliers/orders/${orderId}/ready`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ready' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast(data?.error || 'No se pudo marcar el pedido como listo', 'error')
        return
      }
      toast('✓ Pedido marcado como listo. El Delta Master fue notificado para asignar un mensajero.', 'success')
      // Actualizar el estado en el array local
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'READY_FOR_PICKUP' } : o)))
    } catch {
      toast('Error de red al marcar el pedido', 'error')
    } finally {
      setMarkingId(null)
    }
  }

  // Revertir el pedido de "listo" a "confirmado"
  const unmarkReady = async (orderId: string) => {
    if (!confirm('¿Seguro que deseas revertir este pedido? Volverá a estado "Confirmado" y el Delta Master será notificado de que NO está listo.')) {
      return
    }
    setMarkingId(orderId)
    try {
      const res = await fetch(`/api/suppliers/orders/${orderId}/ready`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unmark' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast(data?.error || 'No se pudo revertir el pedido', 'error')
        return
      }
      toast('✓ Pedido revertido a "Confirmado". El Delta Master fue notificado.', 'info')
      // Actualizar el estado en el array local
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'CONFIRMED' } : o)))
    } catch {
      toast('Error de red al revertir el pedido', 'error')
    } finally {
      setMarkingId(null)
    }
  }

  const fmtDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('es-EC', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  const statusLabels: Record<string, string> = {
    PENDING: 'Pendiente',
    CONFIRMED: 'Confirmado',
    READY_FOR_PICKUP: 'Listo para recoger',
    SHIPPED: 'Enviado',
    IN_TRANSIT: 'En camino',
    DELIVERED: 'Entregado',
    CANCELLED: 'Cancelado',
  }

  const statusBadges: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-700 border-amber-300',
    CONFIRMED: 'bg-sky-100 text-sky-700 border-sky-300',
    READY_FOR_PICKUP: 'bg-teal-100 text-teal-700 border-teal-300',
    SHIPPED: 'bg-violet-100 text-violet-700 border-violet-300',
    IN_TRANSIT: 'bg-orange-100 text-orange-700 border-orange-300',
    DELIVERED: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    CANCELLED: 'bg-red-100 text-red-700 border-red-300',
  }

  const deliveryStatusLabels: Record<string, string> = {
    PENDING: 'Por asignar mensajero',
    ASSIGNED: 'Mensajero asignado',
    PICKED_UP: 'Recogido',
    IN_TRANSIT: 'En camino',
    DELIVERED: 'Entregado',
    FAILED: 'Fallido',
  }

  return (
    <div className="space-y-4">
      {/* Header con stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <Package className="size-5 mx-auto text-amber-600 mb-1" />
            <p className="text-2xl font-bold">{stats.pending}</p>
            <p className="text-xs text-muted-foreground">Por despachar</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle2 className="size-5 mx-auto text-teal-600 mb-1" />
            <p className="text-2xl font-bold">{stats.ready}</p>
            <p className="text-xs text-muted-foreground">Listos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Truck className="size-5 mx-auto text-violet-600 mb-1" />
            <p className="text-2xl font-bold">{stats.shipped}</p>
            <p className="text-xs text-muted-foreground">En ruta</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Package className="size-5 mx-auto text-emerald-600 mb-1" />
            <p className="text-2xl font-bold">{stats.delivered}</p>
            <p className="text-xs text-muted-foreground">Entregados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign className="size-5 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">{fmtUsd(stats.totalRevenue)}</p>
            <p className="text-xs text-muted-foreground">Ventas totales</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant={filter === 'CONFIRMED' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('CONFIRMED')}
        >
          Por despachar ({stats.pending})
        </Button>
        <Button
          variant={filter === 'READY' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('READY')}
        >
          Listos ({stats.ready})
        </Button>
        <Button
          variant={filter === 'PENDING' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('PENDING')}
        >
          Pendientes
        </Button>
        <Button
          variant={filter === 'ALL' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('ALL')}
        >
          Todos ({orders.length})
        </Button>
        <Button variant="ghost" size="sm" onClick={fetchOrders} className="ml-auto">
          <RefreshCw className="size-4 mr-1" /> Actualizar
        </Button>
      </div>

      {/* Lista de pedidos */}
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ShoppingBag className="size-12 mx-auto text-muted-foreground mb-3 opacity-30" />
            <p className="font-medium">No hay pedidos para mostrar</p>
            <p className="text-sm text-muted-foreground mt-1">
              Cuando un cliente compre tus productos, los pedidos aparecerán aquí con
              todo el detalle para que los armes y prepares.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const isExpanded = expandedId === order.id
            const items = order.items || []
            const itemsCount = items.reduce((s: number, i: any) => s + i.quantity, 0)
            const delivery = order.delivery
            const courier = delivery?.courier
            return (
              <Card key={order.id} className="overflow-hidden">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="w-full text-left p-4 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Package className="size-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.user?.name || 'Cliente'} · {itemsCount} {itemsCount === 1 ? 'artículo' : 'artículos'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className={cn('shrink-0', statusBadges[order.status] || '')}>
                        {statusLabels[order.status] || order.status}
                      </Badge>
                      {order.paymentMethod === 'CONTRA_ENTREGA' && (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 shrink-0">
                          Contra entrega
                        </Badge>
                      )}
                      <p className="text-sm font-bold tabular-nums">{fmtUsd(order.total)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    {fmtDate(order.createdAt)}
                    <ChevronRight className={cn('size-4 ml-auto transition-transform', isExpanded && 'rotate-90')} />
                  </div>
                </button>

                {/* Detalle expandible */}
                {isExpanded && (
                  <div className="border-t bg-muted/20 p-4 space-y-4">
                    {/* Productos a armar */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                        <Package className="size-3.5" /> Productos a armar
                      </p>
                      <div className="space-y-2">
                        {items.map((item: any) => (
                          <div key={item.id} className="flex items-center gap-3 rounded-lg border bg-card p-2">
                            <div className="size-12 rounded-md overflow-hidden bg-muted shrink-0">
                              {item.product?.imageUrl ? (
                                <img
                                  src={item.product.imageUrl}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="size-5 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{item.product?.name || 'Producto'}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.quantity} × {fmtUsd(item.price)}
                              </p>
                            </div>
                            <p className="text-sm font-semibold tabular-nums">
                              {fmtUsd(item.price * item.quantity)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Datos del cliente */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                        <User className="size-3.5" /> Cliente
                      </p>
                      <div className="rounded-lg border bg-card p-3 space-y-1 text-sm">
                        <p className="font-medium">{order.user?.name || 'Sin nombre'}</p>
                        {order.user?.email && (
                          <p className="text-xs text-muted-foreground">{order.user.email}</p>
                        )}
                        {order.user?.phone && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <PhoneIcon className="size-3" /> {order.user.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Dirección de entrega */}
                    {order.shippingAddress && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                          <MapPin className="size-3.5" /> Dirección de entrega
                        </p>
                        <div className="rounded-lg border bg-card p-3 text-sm">
                          <p>{order.shippingAddress}</p>
                          {order.city && (
                            <p className="text-xs text-muted-foreground mt-1">{order.city}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Estado del envío */}
                    {delivery && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                          <Truck className="size-3.5" /> Estado del envío
                        </p>
                        <div className="rounded-lg border bg-card p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Estado:</span>
                            <Badge variant="outline" className={cn(statusBadges[delivery.status] || '')}>
                              {deliveryStatusLabels[delivery.status] || delivery.status}
                            </Badge>
                          </div>
                          {delivery.pickupAddress && (
                            <div className="text-sm">
                              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mb-0.5">
                                <MapPin className="size-3" /> Retiro:
                              </p>
                              <p className="pl-4">{delivery.pickupAddress}</p>
                            </div>
                          )}
                          {courier?.user?.name && (
                            <div className="text-sm flex items-center gap-2 pt-2 border-t">
                              <User className="size-3.5 text-emerald-600" />
                              <span className="text-muted-foreground">Mensajero:</span>
                              <strong>{courier.user.name}</strong>
                              {courier.user.phone && (
                                <span className="text-xs text-muted-foreground">· {courier.user.phone}</span>
                              )}
                            </div>
                          )}
                          {delivery.notes && (
                            <div className="text-xs text-muted-foreground pt-2 border-t">
                              <strong>Notas:</strong> {delivery.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Acciones */}
                    <div className="space-y-3 pt-2 border-t">
                      {/* Acción principal: Marcar como listo */}
                      {order.status === 'PENDING' || order.status === 'CONFIRMED' ? (
                        <div className="rounded-lg bg-teal-50 border border-teal-200 p-3 dark:bg-teal-950/20 dark:border-teal-900/40">
                          <p className="text-sm text-teal-900 dark:text-teal-200 mb-2">
                            <strong>¿Pedido preparado?</strong> Marca este pedido como listo para que el Delta Master asigne un mensajero.
                          </p>
                          <Button
                            size="sm"
                            className="bg-teal-600 hover:bg-teal-700 text-white w-full sm:w-auto"
                            disabled={markingId === order.id}
                            onClick={() => markAsReady(order.id)}
                          >
                            {markingId === order.id ? (
                              <>
                                <Loader2 className="size-4 mr-1.5 animate-spin" /> Marcando…
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="size-4 mr-1.5" /> Marcar como listo
                              </>
                            )}
                          </Button>
                        </div>
                      ) : order.status === 'READY_FOR_PICKUP' ? (
                        <div className="rounded-lg bg-teal-50 border border-teal-200 p-3 dark:bg-teal-950/20 dark:border-teal-900/40">
                          <div className="flex items-start gap-2 mb-3">
                            <CheckCircle2 className="size-5 text-teal-600 shrink-0 mt-0.5" />
                            <div className="text-sm flex-1">
                              <p className="font-medium text-teal-900 dark:text-teal-200">Pedido marcado como listo</p>
                              <p className="text-teal-700 dark:text-teal-300 text-xs mt-0.5">
                                El Delta Master fue notificado. En cuanto asigne un mensajero, verás aquí su nombre.
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-teal-300 text-teal-700 hover:bg-teal-100 dark:border-teal-800 dark:text-teal-300 dark:hover:bg-teal-950/40"
                            disabled={markingId === order.id}
                            onClick={() => unmarkReady(order.id)}
                          >
                            {markingId === order.id ? (
                              <><Loader2 className="size-4 mr-1.5 animate-spin" /> Revirtiendo…</>
                            ) : (
                              <><ArrowLeft className="size-4 mr-1.5" /> Revertir / Cambiar</>
                            )}
                          </Button>
                        </div>
                      ) : null}

                      {/* Acciones secundarias */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setModule('logistics')}
                        >
                          <Truck className="size-4 mr-1.5" /> Ver en tablero de logística
                        </Button>
                        {order.shippingAddress && (
                          <a
                            href={`https://maps.google.com/?q=${encodeURIComponent(order.shippingAddress + (order.city ? ', ' + order.city : ''))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md border border-border hover:bg-muted/50 transition-colors"
                          >
                            <MapPin className="size-4" /> Ver en mapa
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============ OVERVIEW ============
function OverviewTab() {
  const currentUser = useAppStore((s) => s.currentUser)
  const setModule = useAppStore((s) => s.setModule)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/impulse/me').then((r) => r.ok ? r.json() : null).then(setData).catch(() => setData(null)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Skeleton className="h-64" />

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4 text-center"><Package className="size-5 mx-auto text-primary mb-1" /><p className="text-xl font-bold">{data?.subscription?.plan?.maxProducts || '—'}</p><p className="text-xs text-muted-foreground">Productos permitidos</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><Users className="size-5 mx-auto text-primary mb-1" /><p className="text-xl font-bold">{data?.subscription?.plan?.displayName || '—'}</p><p className="text-xs text-muted-foreground">Plan actual</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><Wallet className="size-5 mx-auto text-primary mb-1" /><p className="text-xl font-bold">{fmtUsd(data?.subscription?.amount || 0)}</p><p className="text-xs text-muted-foreground">Suscripción mensual</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><QrCode className="size-5 mx-auto text-primary mb-1" /><p className="text-xl font-bold">{data?.qrCodes?.length || 0}</p><p className="text-xs text-muted-foreground">Códigos QR</p></CardContent></Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Accesos rápidos</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('suppliers')}><Store className="size-4 mr-2" /> Gestionar productos</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('web-express')}><Package className="size-4 mr-2" /> Editar mi sitio web</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('logistics')}><TrendingUp className="size-4 mr-2" /> Ver pedidos y envíos</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('grid')}><QrCode className="size-4 mr-2" /> Grid publicitario</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('social-studio')}><Megaphone className="size-4 mr-2" /> Content Studio IA</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============ AFILIADOS ============
function AffiliatesTab() {
  const toast = useAppStore((s) => s.toast)
  const currentUser = useAppStore((s) => s.currentUser)
  const [tree, setTree] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', city: '', password: '' })

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/affiliates/tree?userId=${currentUser?.id}`)
      if (!res.ok) { setTree(null); return }
      setTree(await res.json())
    } catch { setTree(null) }
    finally { setLoading(false) }
  }, [currentUser?.id])

  useEffect(() => { fetchTree() }, [fetchTree])

  const registerAffiliate = async () => {
    if (!regForm.name || !regForm.email || !regForm.password) { toast('Completa los campos', 'error'); return }
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...regForm, role: 'AFFILIATE', sponsorCode: currentUser?.affiliateCode }),
      })
      const d = await res.json()
      if (!res.ok) { toast(d.error || 'Error', 'error'); return }
      toast(`¡Afiliado registrado: ${d.name}!`, 'success')
      setRegisterOpen(false)
      setRegForm({ name: '', email: '', phone: '', city: '', password: '' })
      fetchTree()
    } catch { toast('Error', 'error') }
  }

  if (loading) return <Skeleton className="h-64" />
  if (!tree) return <Card><CardContent className="py-8 text-center text-muted-foreground">No se pudo cargar la red.</CardContent></Card>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Mi red de afiliados</h2>
          <p className="text-sm text-muted-foreground">Registra nuevos afiliados y gestiona tu red de 3 niveles</p>
        </div>
        <Button onClick={() => setRegisterOpen(true)}><Plus className="size-4 mr-1" /> Nuevo afiliado</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-primary">{tree.stats?.referrals || 0}</p><p className="text-xs text-muted-foreground">Referidos directos</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{fmtUsd(tree.stats?.commissions || 0)}</p><p className="text-xs text-muted-foreground">Comisiones totales</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{tree.stats?.sales || 0}</p><p className="text-xs text-muted-foreground">Ventas</p></CardContent></Card>
      </div>

      {/* Árbol simplificado */}
      <Card>
        <CardHeader><CardTitle className="text-base">Mi red (N1 → N2 → N3)</CardTitle></CardHeader>
        <CardContent>
          {tree.children?.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">No tienes afiliados registrados todavía. ¡Registra tu primer afiliado!</p>
          ) : (
            <div className="space-y-3">
              {/* N1 */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">NIVEL 1 (Directos) — {tree.children?.length} afiliados</p>
                <div className="space-y-2">
                  {tree.children?.map((child: any) => (
                    <div key={child.id} className="flex items-center gap-3 rounded-lg border p-3">
                      <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{child.name?.slice(0, 2).toUpperCase()}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{child.name}</p>
                        <p className="text-xs text-muted-foreground">{child.email} · {child.city || '—'}</p>
                      </div>
                      <Badge variant="outline">{child.stats?.referrals || 0} referidos</Badge>
                      <Badge variant="outline" className="text-emerald-600">{fmtUsd(child.stats?.commissions || 0)}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog registrar afiliado */}
      <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Registrar nuevo afiliado</DialogTitle>
          <DialogDescription>Este afiliado se registrará bajo tu código: {currentUser?.affiliateCode}</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nombre completo *</Label><Input value={regForm.name} onChange={(e) => setRegForm({ ...regForm, name: e.target.value })} /></div>
            <div><Label>Email *</Label><Input type="email" value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Teléfono</Label><Input value={regForm.phone} onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })} /></div>
              <div><Label>Ciudad</Label><Input value={regForm.city} onChange={(e) => setRegForm({ ...regForm, city: e.target.value })} /></div>
            </div>
            <div><Label>Contraseña *</Label><Input type="password" value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} placeholder="Mínimo 6 caracteres" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRegisterOpen(false)}>Cancelar</Button>
            <Button onClick={registerAffiliate}><Plus className="size-4 mr-1" /> Registrar afiliado</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ MARKETING ============
function MarketingTab() {
  const toast = useAppStore((s) => s.toast)
  const currentUser = useAppStore((s) => s.currentUser)
  const setModule = useAppStore((s) => s.setModule)
  const [products, setProducts] = useState<any[]>([])
  const [shareUrl, setShareUrl] = useState('')

  useEffect(() => {
    fetch('/api/products?limit=10').then((r) => r.json()).then(setProducts).catch(() => setProducts([]))
  }, [])

  const shareProduct = (product: any) => {
    const url = `${window.location.origin}/?module=marketplace&product=${product.id}&ref=${currentUser?.affiliateCode}`
    setShareUrl(url)
    navigator.clipboard.writeText(url)
    toast('¡Enlace copiado! Compártelo en WhatsApp o redes', 'success')
  }

  const shareWhatsApp = (product: any) => {
    const url = `${window.location.origin}/?module=marketplace&product=${product.id}&ref=${currentUser?.affiliateCode}`
    const text = `¡Mira este producto en Dimarclub! ${product.name} - ${fmtUsd(product.price)}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank')
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Megaphone className="size-5 text-primary" /> Herramientas de marketing</CardTitle>
          <CardDescription>Comparte tus productos y registra afiliados</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Enlace de referido */}
          <div className="rounded-lg bg-primary/5 border p-4">
            <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Link2 className="size-4 text-primary" /> Mi enlace de referido</p>
            <div className="flex gap-2">
              <Input readOnly value={`${window.location.origin}/?ref=${currentUser?.affiliateCode}`} className="text-xs" />
              <Button size="sm" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/?ref=${currentUser?.affiliateCode}`); toast('Enlace copiado', 'success') }}><Copy className="size-4" /></Button>
            </div>
          </div>

          {/* Compartir productos */}
          <div>
            <p className="text-sm font-medium mb-3">Compartir productos</p>
            {products.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tienes productos. Agrega productos desde "Mi Tienda".</p>
            ) : (
              <div className="space-y-2">
                {products.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <img src={p.imageUrl || 'https://picsum.photos/seed/p/80/80'} alt={p.name} className="size-12 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{fmtUsd(p.price)}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => shareProduct(p)}><Copy className="size-3.5 mr-1" /> Copiar link</Button>
                    <Button size="sm" variant="outline" onClick={() => shareWhatsApp(p)}><Share2 className="size-3.5 mr-1" /> WhatsApp</Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Otras herramientas */}
          <div className="grid md:grid-cols-2 gap-3">
            <Button variant="outline" className="justify-start" onClick={() => setModule('social-studio')}><Megaphone className="size-4 mr-2" /> Content Studio IA (generar posts)</Button>
            <Button variant="outline" className="justify-start" onClick={() => setModule('social')}><TrendingUp className="size-4 mr-2" /> Social Dashboard</Button>
            <Button variant="outline" className="justify-start" onClick={() => setModule('email')}><MessageSquare className="size-4 mr-2" /> Email Marketing</Button>
            <Button variant="outline" className="justify-start" onClick={() => setModule('grid')}><QrCode className="size-4 mr-2" /> Grid publicitario</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============ TAREAS ============
function TasksTab() {
  return <OnboardingTasksPanel title="Tareas del bolso" subtitle="Completa las 6 tareas para recibir bolso + álbum + sticker" />
}

// ============ LOGÍSTICA (solicitar servicio de envío) ============
const LOGISTICS_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Por asignar',
  ASSIGNED: 'Asignado',
  PICKED_UP: 'Recogido',
  IN_TRANSIT: 'En camino',
  DELIVERED: 'Entregado',
  FAILED: 'Fallido',
}

const LOGISTICS_STATUS_BADGES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700 border-amber-300',
  ASSIGNED: 'bg-sky-100 text-sky-700 border-sky-300',
  PICKED_UP: 'bg-violet-100 text-violet-700 border-violet-300',
  IN_TRANSIT: 'bg-orange-100 text-orange-700 border-orange-300',
  DELIVERED: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  FAILED: 'bg-red-100 text-red-700 border-red-300',
}

const TASK_TYPE_LABEL: Record<string, string> = {
  SOBRE: 'Sobre',
  CARGA: 'Carga',
  EXPRESS: 'Express',
  MICRODISTRIBUCION: 'Microdist.',
}

function LogisticsTab() {
  const toast = useAppStore((s) => s.toast)
  const setModule = useAppStore((s) => s.setModule)
  const [form, setForm] = useState({
    taskType: 'SOBRE' as 'SOBRE' | 'CARGA',
    pickupAddress: '',
    deliveryAddress: '',
    recipientName: '',
    recipientPhone: '',
    notes: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [deliveries, setDeliveries] = useState<any[]>([])
  const [loadingList, setLoadingList] = useState(true)

  const fetchDeliveries = useCallback(async () => {
    setLoadingList(true)
    try {
      const res = await fetch('/api/deliveries/request')
      const d = await res.json()
      if (res.ok && d?.deliveries) setDeliveries(d.deliveries)
      else setDeliveries([])
    } catch {
      setDeliveries([])
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => { fetchDeliveries() }, [fetchDeliveries])

  const submit = async () => {
    if (!form.pickupAddress.trim() || !form.deliveryAddress.trim()) {
      toast('Completa las direcciones de recogida y entrega', 'error')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/deliveries/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: form.taskType,
          pickupAddress: form.pickupAddress.trim(),
          deliveryAddress: form.deliveryAddress.trim(),
          recipientName: form.recipientName.trim() || undefined,
          recipientPhone: form.recipientPhone.trim() || undefined,
          notes: form.notes.trim() || undefined,
        }),
      })
      const d = await res.json()
      if (!res.ok) {
        toast(d?.error || 'Error al enviar la solicitud', 'error')
        return
      }
      toast('Solicitud enviada. El Delta Master asignará un mensajero pronto.', 'success')
      setForm({
        taskType: 'SOBRE',
        pickupAddress: '',
        deliveryAddress: '',
        recipientName: '',
        recipientPhone: '',
        notes: '',
      })
      fetchDeliveries()
    } catch {
      toast('Error de red al enviar la solicitud', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Banner informativo: solo el Delta Master asigna mensajeros */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900/40 dark:bg-amber-950/20 p-3 flex items-start gap-3">
        <ClipboardList className="size-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-medium text-amber-900 dark:text-amber-200">¿Cómo funciona el servicio de logística?</p>
          <p className="text-amber-700 dark:text-amber-300 mt-0.5">
            Tú solicitas el envío y el <strong>Delta Master</strong> (administrador) asigna un mensajero.
            Recibirás el nombre del mensajero en cuanto sea asignado.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Formulario */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="size-5 text-primary" /> Solicitar servicio de logística
            </CardTitle>
            <CardDescription>
              ¿Necesitas enviar un sobre o carga? Solicita el servicio y nuestro Delta Master asignará un mensajero.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Tipo de envío */}
            <div className="space-y-1.5">
              <Label>Tipo de envío <span className="text-destructive">*</span></Label>
              <Select value={form.taskType} onValueChange={(v) => setForm({ ...form, taskType: v as 'SOBRE' | 'CARGA' })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="SOBRE">Sobre (documentos, sobres pequeños)</SelectItem>
                  <SelectItem value="CARGA">Carga (paquetes, bultos)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Dirección de recogida */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><MapPin className="size-3.5 text-muted-foreground" /> Dirección de recogida <span className="text-destructive">*</span></Label>
              <Input
                value={form.pickupAddress}
                onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
                placeholder="Ej. Av. Amazonas N34-451, Quito"
              />
            </div>

            {/* Dirección de entrega */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><MapPin className="size-3.5 text-muted-foreground" /> Dirección de entrega <span className="text-destructive">*</span></Label>
              <Input
                value={form.deliveryAddress}
                onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                placeholder="Ej. Calle Bolívar 12-34, Guayaquil"
              />
            </div>

            {/* Destinatario */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><User className="size-3.5 text-muted-foreground" /> Nombre del destinatario</Label>
                <Input
                  value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Phone className="size-3.5 text-muted-foreground" /> Teléfono del destinatario</Label>
                <Input
                  value={form.recipientPhone}
                  onChange={(e) => setForm({ ...form, recipientPhone: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
            </div>

            {/* Notas */}
            <div className="space-y-1.5">
              <Label>Notas</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Descripción del contenido, instrucciones especiales..."
                rows={3}
              />
            </div>

            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={submit}
              disabled={submitting}
            >
              {submitting ? (
                <><Loader2 className="size-4 mr-1.5 animate-spin" /> Enviando...</>
              ) : (
                <><Send className="size-4 mr-1.5" /> Enviar solicitud</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Tus solicitudes recientes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ClipboardList className="size-5 text-primary" /> Tus solicitudes recientes
            </CardTitle>
            <CardDescription>Solicitudes de logística que has creado</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingList ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : deliveries.length === 0 ? (
              <div className="text-center py-10 text-sm text-muted-foreground">
                <Truck className="size-10 mx-auto mb-2 opacity-30" />
                No tienes solicitudes de logística todavía.
                <br />Crea la primera con el formulario de la izquierda.
              </div>
            ) : (
              <div className="space-y-2 max-h-[28rem] overflow-y-auto pr-1">
                {deliveries.map((d) => {
                  const st = d.status || 'PENDING'
                  const stLabel = LOGISTICS_STATUS_LABELS[st] || st
                  const stBadge = LOGISTICS_STATUS_BADGES[st] || 'bg-muted text-muted-foreground border-border'
                  const courierName = d.courier?.user?.name
                  return (
                    <div key={d.id} className="rounded-lg border p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Badge variant="outline" className="shrink-0">
                            {TASK_TYPE_LABEL[d.taskType] || d.taskType}
                          </Badge>
                          <span className="text-xs text-muted-foreground font-mono truncate">
                            {d.order?.orderNumber || '—'}
                          </span>
                        </div>
                        <Badge variant="outline" className={cn('shrink-0', stBadge)}>{stLabel}</Badge>
                      </div>
                      <div className="text-sm">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
                          <span className="truncate">{d.deliveryAddress || '—'}</span>
                        </p>
                        {courierName && (
                          <p className="flex items-center gap-1.5 mt-1 text-emerald-700 dark:text-emerald-300">
                            <User className="size-3.5 shrink-0" /> Mensajero: <strong>{courierName}</strong>
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {d.createdAt ? new Date(d.createdAt).toLocaleString('es-EC', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full mt-3" onClick={() => setModule('logistics')}>
              <Truck className="size-4 mr-1.5" /> Ver tablero de logística
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============ HERRAMIENTAS ============
function ToolsTab() {
  const toast = useAppStore((s) => s.toast)
  const currentUser = useAppStore((s) => s.currentUser)
  const setModule = useAppStore((s) => s.setModule)

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Link2 className="size-5 text-primary" /> Enlaces y códigos</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Código de afiliado</Label>
              <div className="flex gap-2">
                <Input readOnly value={currentUser?.affiliateCode || ''} className="font-mono" />
                <Button size="sm" onClick={() => { navigator.clipboard.writeText(currentUser?.affiliateCode || ''); toast('Copiado', 'success') }}><Copy className="size-4" /></Button>
              </div>
            </div>
            <div>
              <Label>Enlace de referido</Label>
              <div className="flex gap-2">
                <Input readOnly value={`${typeof window !== 'undefined' ? window.location.origin : ''}/?ref=${currentUser?.affiliateCode || ''}`} className="text-xs" />
                <Button size="sm" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/?ref=${currentUser?.affiliateCode}`); toast('Copiado', 'success') }}><Copy className="size-4" /></Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Zap className="size-5 text-primary" /> Herramientas rápidas</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('suppliers')}><Store className="size-4 mr-2" /> Agregar productos</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('web-express')}><Package className="size-4 mr-2" /> Editar sitio web</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('social-studio')}><Megaphone className="size-4 mr-2" /> Crear post con IA</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('grid')}><QrCode className="size-4 mr-2" /> Comprar espacio grid</Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => setModule('cooperativa')}><Wallet className="size-4 mr-2" /> Mi cuenta cooperativa</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============ OFERTAS (enviar + mis ofertas) ============
const OFFER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  APPROVED: 'Aprobada',
  REJECTED: 'Rechazada',
  EXPIRED: 'Expirada',
}

const OFFER_STATUS_BADGES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700 border-amber-300',
  APPROVED: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  REJECTED: 'bg-red-100 text-red-700 border-red-300',
  EXPIRED: 'bg-muted text-muted-foreground border-border',
}

function toDateInputValue(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  if (isNaN(date.getTime())) return ''
  // Ajustar a zona horaria local para inputs type=date
  const tz = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - tz).toISOString().slice(0, 10)
}

function OfertasTab() {
  const toast = useAppStore((s) => s.toast)
  const [form, setForm] = useState({
    title: '',
    description: '',
    originalPrice: '',
    offerPrice: '',
    discountPct: '',
    imageUrl: '',
    startDate: toDateInputValue(new Date()),
    endDate: toDateInputValue(new Date(Date.now() + 7 * 86400000)),
  })
  const [submitting, setSubmitting] = useState(false)
  const [offers, setOffers] = useState<any[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchMine = useCallback(async () => {
    setLoadingList(true)
    try {
      const res = await fetch('/api/offers/mine')
      const d = await res.json()
      if (res.ok) setOffers(d.offers || [])
      else setOffers([])
    } catch {
      setOffers([])
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => { fetchMine() }, [fetchMine])

  // Auto-calcular % descuento cuando cambian los precios
  useEffect(() => {
    const orig = parseFloat(form.originalPrice)
    const off = parseFloat(form.offerPrice)
    if (!isNaN(orig) && !isNaN(off) && orig > 0 && off <= orig) {
      const pct = Math.round(((orig - off) / orig) * 100)
      if (pct !== parseFloat(form.discountPct)) {
        setForm((p) => ({ ...p, discountPct: String(pct) }))
      }
    }
  }, [form.originalPrice, form.offerPrice])

  const submit = async () => {
    if (!form.title.trim()) {
      toast('El título de la oferta es obligatorio', 'error')
      return
    }
    if (!form.startDate || !form.endDate) {
      toast('Las fechas de inicio y fin son obligatorias', 'error')
      return
    }
    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      }
      if (form.originalPrice) payload.originalPrice = Number(form.originalPrice)
      if (form.offerPrice) payload.offerPrice = Number(form.offerPrice)
      if (form.discountPct) payload.discountPct = Number(form.discountPct)

      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const d = await res.json()
      if (!res.ok) {
        toast(d?.error || 'Error al enviar la oferta', 'error')
        return
      }
      toast('Oferta enviada. El admin la revisará pronto.', 'success')
      setForm({
        title: '',
        description: '',
        originalPrice: '',
        offerPrice: '',
        discountPct: '',
        imageUrl: '',
        startDate: toDateInputValue(new Date()),
        endDate: toDateInputValue(new Date(Date.now() + 7 * 86400000)),
      })
      fetchMine()
    } catch {
      toast('Error de red al enviar la oferta', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const removeOffer = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/offers/${id}`, { method: 'DELETE' })
      const d = await res.json()
      if (!res.ok) {
        toast(d?.error || 'Error al eliminar', 'error')
        return
      }
      toast('Oferta eliminada', 'info')
      fetchMine()
    } catch {
      toast('Error de red', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 flex items-start gap-3">
        <Tag className="size-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-medium">¿Cómo funcionan las ofertas?</p>
          <p className="text-muted-foreground mt-0.5">
            Envías una oferta con tu imagen promocional → el <strong>admin</strong> la revisa
            → al aprobarla, se genera un <strong>código QR</strong> que apunta a tu sitio Web Express
            → la oferta aparece pública en el módulo <strong>Ofertas</strong> con la imagen + QR + "ESCANEA".
            Ese mismo diseño va impreso en los <strong>bolsos PubliBags</strong>.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Formulario */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Send className="size-5 text-primary" /> Enviar nueva oferta
            </CardTitle>
            <CardDescription>
              Completa los datos. El admin la aprobará y se generará el QR automáticamente.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Título de la oferta <span className="text-destructive">*</span></Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ej: Zapatos 2x1 — Black Friday"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Descripción</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Detalles de la oferta, condiciones, productos incluidos..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Precio original</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Precio oferta</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.offerPrice}
                  onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1.5">
                <Label>% Descuento</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={form.discountPct}
                  onChange={(e) => setForm({ ...form, discountPct: e.target.value })}
                  placeholder="auto"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground -mt-2">
              Si ingresas ambos precios, el % se calcula automáticamente.
            </p>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <ImageIcon className="size-3.5 text-muted-foreground" /> URL de imagen promocional
              </Label>
              <Input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://...  (URL directa a la imagen que irá en el bolso)"
              />
              {form.imageUrl && (
                <div className="mt-2 rounded-lg border overflow-hidden bg-muted/30">
                  <img
                    src={form.imageUrl}
                    alt="Vista previa"
                    className="w-full h-40 object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-muted-foreground" /> Fecha inicio
                </Label>
                <Input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-muted-foreground" /> Fecha fin
                </Label>
                <Input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                />
              </div>
            </div>

            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={submit}
              disabled={submitting}
            >
              {submitting ? (
                <><Loader2 className="size-4 mr-1.5 animate-spin" /> Enviando...</>
              ) : (
                <><Send className="size-4 mr-1.5" /> Enviar oferta</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Mis ofertas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Tag className="size-5 text-primary" /> Mis ofertas
            </CardTitle>
            <CardDescription>
              Estado de las ofertas que has enviado ({offers.length})
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingList ? (
              <div className="space-y-2">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : offers.length === 0 ? (
              <div className="text-center py-10 text-sm text-muted-foreground">
                <Tag className="size-10 mx-auto mb-2 opacity-30" />
                No has enviado ofertas todavía.
                <br />Crea la primera con el formulario de la izquierda.
              </div>
            ) : (
              <div className="space-y-3 max-h-[36rem] overflow-y-auto pr-1 scroll-thin">
                {offers.map((o) => {
                  const st = o.status || 'PENDING'
                  const stLabel = OFFER_STATUS_LABELS[st] || st
                  const stBadge = OFFER_STATUS_BADGES[st] || 'bg-muted text-muted-foreground border-border'
                  const qrUrl = o.qrTargetUrl
                    ? `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`${typeof window !== 'undefined' ? window.location.origin : ''}${o.qrTargetUrl}`)}`
                    : null
                  const canDelete = st === 'PENDING' || st === 'REJECTED' || st === 'EXPIRED'
                  return (
                    <div key={o.id} className="rounded-lg border p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{o.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {new Date(o.startDate).toLocaleDateString('es-EC', { day: '2-digit', month: 'short' })} → {new Date(o.endDate).toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <Badge variant="outline" className={cn('shrink-0', stBadge)}>{stLabel}</Badge>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        {o.originalPrice != null && (
                          <span className="text-muted-foreground line-through">{fmtUsd(o.originalPrice)}</span>
                        )}
                        {o.offerPrice != null && (
                          <span className="font-bold text-emerald-700">{fmtUsd(o.offerPrice)}</span>
                        )}
                        {o.discountPct != null && o.discountPct > 0 && (
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">-{o.discountPct}%</Badge>
                        )}
                      </div>

                      {o.adminNotes && st === 'REJECTED' && (
                        <div className="rounded-md bg-red-50 border border-red-200 p-2 text-xs text-red-700">
                          <strong>Nota del admin:</strong> {o.adminNotes}
                        </div>
                      )}

                      {st === 'APPROVED' && qrUrl && (
                        <div className="flex items-center gap-3 rounded-md bg-emerald-50 border border-emerald-200 p-3">
                          <img
                            src={qrUrl}
                            alt="QR de la oferta"
                            className="size-20 rounded bg-white p-1"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-emerald-700 font-semibold">¡Aprobada y pública!</p>
                            <p className="text-[11px] text-emerald-600 mt-0.5">
                              Código: <span className="font-mono">{o.qrCode}</span>
                            </p>
                            <p className="text-[11px] text-emerald-600 truncate">
                              Apunta a: {o.qrTargetUrl}
                            </p>
                            <p className="text-emerald-700 font-bold text-sm mt-1">ESCANEA →</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1">
                        {o.imageUrl ? (
                          <a
                            href={o.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline truncate flex items-center gap-1"
                          >
                            <ImageIcon className="size-3" /> Ver imagen
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">Sin imagen</span>
                        )}
                        {canDelete && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 h-7"
                            disabled={deletingId === o.id}
                            onClick={() => removeOffer(o.id)}
                          >
                            {deletingId === o.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <><Trash2 className="size-3.5 mr-1" /> Eliminar</>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


// ============ TAREAS CPA ============
const CPA_TYPE_LABELS: Record<string, string> = {
  VIDEO: '🎬 Video',
  SHARE: '📤 Compartir',
  VISIT: '🔗 Visitar',
  SUBSCRIBE: '🔔 Suscribirse',
  PHOTO_BOLSO: '📸 Foto bolso',
  PHOTO_STORE: '📸 Foto tienda',
  PHOTO_STICKER: '📸 Foto sticker',
}

const CPA_STATUS_BADGES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700 border-amber-300',
  ACTIVE: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  PAUSED: 'bg-amber-100 text-amber-700 border-amber-300',
  COMPLETED: 'bg-sky-100 text-sky-700 border-sky-300',
  EXPIRED: 'bg-muted text-muted-foreground border-border',
  REJECTED: 'bg-red-100 text-red-700 border-red-300',
}

const CPA_STATUS_LABELS: Record<string, string> = {
  PENDING: 'En revisión',
  ACTIVE: 'Publicada',
  PAUSED: 'Pausada',
  COMPLETED: 'Completada',
  EXPIRED: 'Expirada',
  REJECTED: 'Rechazada',
}

function CpaTab() {
  const toast = useAppStore((s) => s.toast)
  const currentUser = useAppStore((s) => s.currentUser)
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'VIDEO',
    videoUrl: '',
    imageUrl: '',
    offerTitle: '',
    offerUrl: '',
    commission: '0.25',
    maxParticipants: '',
    endDate: toDateInputValue(new Date(Date.now() + 7 * 86400000)),
  })
  const [submitting, setSubmitting] = useState(false)
  const [tasks, setTasks] = useState<any[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const fetchMine = useCallback(async () => {
    setLoadingList(true)
    try {
      // Endpoint propio: devuelve TODAS las tareas creadas por el proveedor
      // en cualquier estado (PENDING, ACTIVE, REJECTED, etc.)
      const res = await fetch('/api/cpa-tasks/my-created')
      const d = await res.json()
      setTasks(d.tasks || [])
    } catch {
      setTasks([])
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => { fetchMine() }, [fetchMine])

  const isPhoto = form.type.startsWith('PHOTO_')

  const submit = async () => {
    if (!form.title.trim()) { toast('El título es obligatorio', 'error'); return }
    if (!form.endDate) { toast('La fecha de fin es obligatoria', 'error'); return }
    if (!isPhoto && !form.videoUrl.trim()) {
      toast('La URL del video es obligatoria para tareas de video', 'error'); return
    }
    const commission = Number(form.commission)
    if (isNaN(commission) || commission < 0) { toast('Comisión inválida', 'error'); return }

    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        type: form.type,
        videoUrl: form.videoUrl.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        offerTitle: form.offerTitle.trim() || undefined,
        offerUrl: form.offerUrl.trim() || undefined,
        commission,
        endDate: new Date(form.endDate).toISOString(),
      }
      if (form.maxParticipants) payload.maxParticipants = Number(form.maxParticipants)

      const res = await fetch('/api/cpa-tasks', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const d = await res.json()
      if (!res.ok) { toast(d.error || 'Error al crear', 'error'); return }
      toast(`Tarea CPA "${form.title}" enviada al Delta Master para aprobación`, 'success')
      setForm({
        title: '', description: '', type: 'VIDEO', videoUrl: '', imageUrl: '',
        offerTitle: '', offerUrl: '', commission: '0.25', maxParticipants: '',
        endDate: toDateInputValue(new Date(Date.now() + 7 * 86400000)),
      })
      fetchMine()
    } catch {
      toast('Error de red', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const removeTask = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/cpa-tasks/${id}`, { method: 'DELETE' })
      if (!res.ok) { toast('Error al eliminar', 'error'); return }
      toast('Tarea eliminada', 'success')
      fetchMine()
    } catch {
      toast('Error de red', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  const togglePause = async (task: any) => {
    setTogglingId(task.id)
    const next = task.status === 'PAUSED' ? 'ACTIVE' : 'PAUSED'
    try {
      const res = await fetch(`/api/cpa-tasks/${task.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        toast(d.error || 'No tienes permiso para editar (solo el admin)', 'error'); return
      }
      toast(next === 'PAUSED' ? 'Tarea pausada' : 'Tarea reactivada', 'success')
      fetchMine()
    } catch {
      toast('Error de red', 'error')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {/* Create form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Award className="size-5 text-primary" /> Publicar tarea CPA
          </CardTitle>
          <CardDescription>
            Crea una tarea con video o foto + oferta. Todos los usuarios la verán y ganarán la comisión al completarla.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Título *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ej: Zapatos 2x1 - TecnoExpress" />
          </div>
          <div>
            <Label>Tipo de tarea *</Label>
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="VIDEO">🎬 Video (ver completo)</SelectItem>
                <SelectItem value="SHARE">📤 Compartir contenido</SelectItem>
                <SelectItem value="VISIT">🔗 Visitar enlace</SelectItem>
                <SelectItem value="SUBSCRIBE">🔔 Suscribirse</SelectItem>
                <SelectItem value="PHOTO_BOLSO">📸 Foto con bolso PubliBags</SelectItem>
                <SelectItem value="PHOTO_STORE">📸 Foto en la tienda</SelectItem>
                <SelectItem value="PHOTO_STICKER">📸 Foto con sticker</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Descripción</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Instrucciones para el usuario…" rows={2} />
          </div>
          {!isPhoto && (
            <div>
              <Label className="flex items-center gap-1.5"><Video className="size-3.5" /> URL del video *</Label>
              <Input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                placeholder="https://…mp4 (URL directa, no YouTube)" />
            </div>
          )}
          <div>
            <Label className="flex items-center gap-1.5"><ImageIcon className="size-3.5" /> URL de imagen</Label>
            <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://… (opcional)" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Título oferta</Label>
              <Input value={form.offerTitle} onChange={(e) => setForm({ ...form, offerTitle: e.target.value })} placeholder="2x1 en zapatos" /></div>
            <div><Label>URL oferta (comprar)</Label>
              <Input value={form.offerUrl} onChange={(e) => setForm({ ...form, offerUrl: e.target.value })} placeholder="/w/mi-sitio" /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><Label>Comisión *</Label>
              <Input type="number" step="0.01" min="0" value={form.commission}
                onChange={(e) => setForm({ ...form, commission: e.target.value })} /></div>
            <div><Label>Máx. participantes</Label>
              <Input type="number" min="1" value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
                placeholder="Vacío = ∞" /></div>
            <div><Label>Fecha fin *</Label>
              <Input type="date" value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
          </div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={submit} disabled={submitting}>
            {submitting ? <><Loader2 className="size-4 mr-1.5 animate-spin" /> Enviando…</> : <><Send className="size-4 mr-1.5" /> Enviar tarea al Delta Master</>}
          </Button>
        </CardContent>
      </Card>

      {/* List of own tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Eye className="size-5 text-primary" /> Mis tareas CPA
          </CardTitle>
          <CardDescription>{tasks.length} tarea(s) en total</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingList ? (
            <div className="space-y-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-10 text-sm text-muted-foreground">
              <Award className="size-10 mx-auto mb-2 opacity-30" />
              No has publicado tareas CPA todavía.
              <br />Crea la primera con el formulario de la izquierda.
            </div>
          ) : (
            <div className="space-y-2 max-h-[36rem] overflow-y-auto pr-1 scroll-thin">
              {tasks.map((t) => {
                const st = t.status || 'ACTIVE'
                return (
                  <div key={t.id} className="rounded-lg border p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{t.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {CPA_TYPE_LABELS[t.type] || t.type} · {fmtUsd(t.commission)} · {t.currentParticipants}/{t.maxParticipants || '∞'} cupos
                        </p>
                      </div>
                      <Badge variant="outline" className={cn('shrink-0', CPA_STATUS_BADGES[st] || '')}>{CPA_STATUS_LABELS[st] || st}</Badge>
                    </div>
                    {t.offerTitle && <p className="text-xs text-muted-foreground">Oferta: {t.offerTitle}</p>}
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" className="h-7"
                        onClick={() => togglePause(t)} disabled={togglingId === t.id}>
                        {togglingId === t.id ? <Loader2 className="size-3.5 animate-spin" /> :
                          st === 'PAUSED' ? <><Play className="size-3.5 mr-1" /> Activar</> : <><Pause className="size-3.5 mr-1" /> Pausar</>}
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => removeTask(t.id)} disabled={deletingId === t.id}>
                        {deletingId === t.id ? <Loader2 className="size-3.5 animate-spin" /> : <><Trash2 className="size-3.5 mr-1" /> Eliminar</>}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ============ POS (PUNTO DE VENTA) ============
const PAYMENT_METHODS = [
  { value: 'EFECTIVO', label: 'Efectivo', icon: Banknote },
  { value: 'TARJETA', label: 'Tarjeta', icon: CreditCard },
  { value: 'TRANSFERENCIA', label: 'Transferencia', icon: Building2 },
  { value: 'SALDO_BILLETERA', label: 'Saldo Billetera', icon: Wallet },
  { value: 'QR', label: 'QR', icon: Smartphone },
] as const

interface CartLine {
  productId: string
  name: string
  price: number
  imageUrl?: string | null
  stock: number
  quantity: number
}

function PosTab() {
  const toast = useAppStore((s) => s.toast)
  const [products, setProducts] = useState<any[]>([])
  const [fairs, setFairs] = useState<any[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [paymentMethod, setPaymentMethod] = useState<string>('EFECTIVO')
  const [fairId, setFairId] = useState<string>('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [affiliateCode, setAffiliateCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [receipt, setReceipt] = useState<any | null>(null)

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true)
    try {
      const res = await fetch('/api/products/mine')
      const d = await res.json()
      if (res.ok && Array.isArray(d)) setProducts(d)
      else if (d?.error) {
        toast(d.error, 'error')
        setProducts([])
      } else setProducts([])
    } catch {
      setProducts([])
    } finally {
      setLoadingProducts(false)
    }
  }, [toast])

  const fetchFairs = useCallback(async () => {
    try {
      const res = await fetch('/api/ferias?onlyActive=true')
      const d = await res.json()
      if (res.ok) setFairs(d.fairs || [])
      else setFairs([])
    } catch { setFairs([]) }
  }, [])

  useEffect(() => { fetchProducts(); fetchFairs() }, [fetchProducts, fetchFairs])

  const filtered = products.filter((p) =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase())
  )

  const addToCart = (p: any) => {
    if (!p || p.stock <= 0) {
      toast('Producto sin stock', 'error')
      return
    }
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === p.id)
      if (existing) {
        if (existing.quantity >= p.stock) {
          toast(`Stock máximo alcanzado (${p.stock})`, 'warning')
          return prev
        }
        return prev.map((l) => l.productId === p.id ? { ...l, quantity: l.quantity + 1 } : l)
      }
      return [...prev, {
        productId: p.id,
        name: p.name,
        price: p.price,
        imageUrl: p.imageUrl,
        stock: p.stock,
        quantity: 1,
      }]
    })
  }

  const changeQty = (productId: string, delta: number) => {
    setCart((prev) => prev.flatMap((l) => {
      if (l.productId !== productId) return [l]
      const next = l.quantity + delta
      if (next <= 0) return [] // remove
      if (next > l.stock) {
        toast(`Stock máximo alcanzado (${l.stock})`, 'warning')
        return [l]
      }
      return [{ ...l, quantity: next }]
    }))
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((l) => l.productId !== productId))
  }

  const subtotal = cart.reduce((s, l) => s + l.price * l.quantity, 0)
  const totalItems = cart.reduce((s, l) => s + l.quantity, 0)

  const checkout = async () => {
    if (cart.length === 0) {
      toast('El carrito está vacío', 'error')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/pos/sell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity, price: l.price })),
          paymentMethod,
          fairId: fairId || undefined,
          customerName: customerName.trim() || undefined,
          customerPhone: customerPhone.trim() || undefined,
          affiliateCode: affiliateCode.trim() || undefined,
        }),
      })
      const d = await res.json()
      if (!res.ok) {
        toast(d?.error || 'Error al registrar la venta', 'error')
        return
      }
      toast(`Venta registrada: ${d.order.orderNumber}`, 'success')
      setReceipt(d.order)
      setCart([])
      setCustomerName('')
      setCustomerPhone('')
      setAffiliateCode('')
      setFairId('')
      setPaymentMethod('EFECTIVO')
      // Refrescar productos para ver stock actualizado
      fetchProducts()
    } catch {
      toast('Error de red', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-[1fr_380px] gap-4">
        {/* ===== LADO IZQUIERDO: Productos (70%) ===== */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <ShoppingCart className="size-5 text-primary" /> Productos
                </CardTitle>
                <CardDescription>
                  Haz clic en un producto para agregarlo al carrito
                </CardDescription>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="Buscar producto..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loadingProducts ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-44 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12 text-sm text-muted-foreground">
                <Package className="size-10 mx-auto mb-2 opacity-30" />
                {products.length === 0
                  ? 'No tienes productos. Agrega productos desde "Mi Tienda".'
                  : 'No se encontraron productos con ese criterio.'}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[calc(100vh-22rem)] overflow-y-auto pr-1 scroll-thin">
                {filtered.map((p) => {
                  const out = !p.stock || p.stock <= 0
                  const inCart = cart.find((l) => l.productId === p.id)?.quantity || 0
                  return (
                    <button
                      key={p.id}
                      onClick={() => addToCart(p)}
                      disabled={out}
                      className={cn(
                        'group text-left rounded-xl border overflow-hidden transition-all',
                        out
                          ? 'opacity-50 cursor-not-allowed bg-muted/30'
                          : 'hover:border-primary hover:shadow-md hover:-translate-y-0.5 bg-card'
                      )}
                    >
                      <div className="aspect-square bg-muted/40 relative overflow-hidden">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/pos/200/200' }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <Package className="size-8" />
                          </div>
                        )}
                        {out && (
                          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">Agotado</Badge>
                          </div>
                        )}
                        {!out && inCart > 0 && (
                          <div className="absolute top-1.5 right-1.5 size-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                            {inCart}
                          </div>
                        )}
                      </div>
                      <div className="p-2 space-y-1">
                        <p className="text-xs font-medium line-clamp-2 leading-tight min-h-8">{p.name}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{fmtUsd(p.price)}</span>
                          <Badge variant="outline" className={cn(
                            'text-[10px] px-1.5 py-0',
                            out ? 'bg-red-50 text-red-600 border-red-200'
                              : p.stock <= 5 ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          )}>
                            {p.stock}u
                          </Badge>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ===== LADO DERECHO: Carrito / Checkout (30%) ===== */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2"><ShoppingCart className="size-5 text-primary" /> Carrito</span>
              {cart.length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs"
                  onClick={() => setCart([])}
                >
                  Vaciar
                </Button>
              )}
            </CardTitle>
            <CardDescription>
              {totalItems} artículo{totalItems !== 1 ? 's' : ''} · {fmtUsd(subtotal)}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            {/* Items */}
            <div className="flex-1 min-h-0">
              {cart.length === 0 ? (
                <div className="text-center py-10 text-sm text-muted-foreground">
                  <ShoppingCart className="size-10 mx-auto mb-2 opacity-30" />
                  Carrito vacío.
                  <br />Haz clic en un producto para agregarlo.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1 scroll-thin">
                  {cart.map((l) => (
                    <div key={l.productId} className="flex items-center gap-2 rounded-lg border p-2">
                      <img
                        src={l.imageUrl || 'https://picsum.photos/seed/cart/40/40'}
                        alt={l.name}
                        className="size-10 rounded-md object-cover shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/cart/40/40' }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{l.name}</p>
                        <p className="text-xs text-muted-foreground">{fmtUsd(l.price)} c/u</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          size="icon"
                          variant="outline"
                          className="size-7"
                          onClick={() => changeQty(l.productId, -1)}
                          aria-label="Restar"
                        >
                          <Minus className="size-3" />
                        </Button>
                        <span className="w-6 text-center text-sm font-semibold">{l.quantity}</span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="size-7"
                          onClick={() => changeQty(l.productId, 1)}
                          disabled={l.quantity >= l.stock}
                          aria-label="Sumar"
                        >
                          <Plus className="size-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="size-7 text-red-600 hover:bg-red-50"
                          onClick={() => removeFromCart(l.productId)}
                          aria-label="Eliminar"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Campos de checkout */}
            <div className="space-y-3 border-t pt-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">{fmtUsd(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-emerald-700 dark:text-emerald-300">{fmtUsd(subtotal)}</span>
              </div>

              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs">
                  <Calendar className="size-3.5 text-muted-foreground" /> Feria (opcional)
                </Label>
                <Select value={fairId} onValueChange={(v) => setFairId(v === '__none__' ? '' : v)}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Sin feria" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Sin feria</SelectItem>
                    {fairs.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.name} — {new Date(f.startDate).toLocaleDateString('es-EC', { day: '2-digit', month: 'short' })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs">
                  <CreditCard className="size-3.5 text-muted-foreground" /> Método de pago *
                </Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs">
                  <User className="size-3.5 text-muted-foreground" /> Cliente (opcional)
                </Label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nombre del cliente"
                  className="h-9"
                />
                <Input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Teléfono (opcional)"
                  className="h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs">
                  <QrCode className="size-3.5 text-muted-foreground" /> Código de afiliado (opcional)
                </Label>
                <Input
                  value={affiliateCode}
                  onChange={(e) => setAffiliateCode(e.target.value.toUpperCase())}
                  placeholder="Atribuye comisión a este afiliado"
                  className="h-9 font-mono"
                />
                <p className="text-[10px] text-muted-foreground">
                  Si ingresas un código válido, la venta se atribuirá a esa red de afiliados.
                </p>
              </div>

              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base h-12"
                onClick={checkout}
                disabled={submitting || cart.length === 0}
              >
                {submitting ? (
                  <><Loader2 className="size-5 mr-2 animate-spin" /> Cobrando...</>
                ) : (
                  <><Receipt className="size-5 mr-2" /> Cobrar {fmtUsd(subtotal)}</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ===== MODAL DE RECIBO ===== */}
      <Dialog open={!!receipt} onOpenChange={(o) => !o && setReceipt(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="size-5 text-emerald-600" /> Recibo de venta
            </DialogTitle>
            <DialogDescription>
              La venta se registró correctamente.
            </DialogDescription>
          </DialogHeader>
          {receipt && (
            <div className="space-y-4">
              <div className="text-center pb-3 border-b">
                <div className="size-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="size-7" />
                </div>
                <p className="text-xs text-muted-foreground">Número de orden</p>
                <p className="text-xl font-bold font-mono">{receipt.orderNumber}</p>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                  {fmtUsd(receipt.total)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Pagado con: <strong>{receipt.paymentMethod}</strong>
                </p>
              </div>

              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 scroll-thin">
                {receipt.items?.map((it: any, idx: number) => (
                  <div key={it.id || idx} className="flex items-center gap-2 text-sm py-1 border-b last:border-0">
                    <img
                      src={it.imageUrl || 'https://picsum.photos/seed/rec/32/32'}
                      alt={it.name}
                      className="size-8 rounded object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/rec/32/32' }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{it.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {it.quantity} × {fmtUsd(it.price)}
                      </p>
                    </div>
                    <span className="font-semibold text-sm">{fmtUsd(it.price * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-sm pt-2 border-t">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{fmtUsd(receipt.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Comisión marketplace</span>
                <span className="text-amber-700 dark:text-amber-300">{fmtUsd(receipt.commission)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-bold pt-1 border-t">
                <span>Total</span>
                <span className="text-emerald-700 dark:text-emerald-300">{fmtUsd(receipt.total)}</span>
              </div>
            </div>
          )}
          <DialogFooter className="flex-row gap-2 sm:gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => window.print()}
            >
              <Printer className="size-4 mr-1.5" /> Imprimir
            </Button>
            <Button
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => setReceipt(null)}
            >
              <ShoppingCart className="size-4 mr-1.5" /> Nueva venta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ DIMA — FRASES ============
function DimaFrasesTab() {
  const toast = useAppStore((s) => s.toast)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [phraseOpen, setPhraseOpen] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/dima/phrases')
      if (!r.ok) { setData(null); return }
      setData(await r.json())
    } catch { setData(null) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) return <Skeleton className="h-64" />

  const phrases = data?.phrases || []
  const planLimit = data?.planLimit || 5
  const includedCount = data?.includedCount || 0
  const extraCount = data?.extraCount || 0
  const extraCost = data?.extraCost || 0

  const toggleStatus = async (p: any) => {
    const next = p.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'
    try {
      const r = await fetch(`/api/dima/phrases/${p.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      })
      if (!r.ok) { toast('Error', 'error'); return }
      toast(`Frase ${next === 'ACTIVE' ? 'activada' : 'pausada'}`, 'success')
      fetchData()
    } catch { toast('Error', 'error') }
  }

  const remove = async (p: any) => {
    if (!confirm('¿Eliminar esta frase?')) return
    try {
      const r = await fetch(`/api/dima/phrases/${p.id}`, { method: 'DELETE' })
      if (!r.ok) { toast('Error', 'error'); return }
      toast('Frase eliminada', 'success')
      fetchData()
    } catch { toast('Error', 'error') }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4 text-center"><Sparkles className="size-5 mx-auto text-primary mb-1" /><p className="text-xl font-bold">{phrases.length}</p><p className="text-xs text-muted-foreground">Frases totales</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><CheckCircle2 className="size-5 mx-auto text-emerald-600 mb-1" /><p className="text-xl font-bold text-emerald-600">{includedCount}</p><p className="text-xs text-muted-foreground">Incluidas en el plan</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><Plus className="size-5 mx-auto text-amber-600 mb-1" /><p className="text-xl font-bold text-amber-600">{extraCount}</p><p className="text-xs text-muted-foreground">Frases extra</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><DollarSign className="size-5 mx-auto text-amber-600 mb-1" /><p className="text-xl font-bold text-amber-600">{fmtUsd(extraCost)}</p><p className="text-xs text-muted-foreground">Costo mensual extra</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="text-base flex items-center gap-2"><Bot className="size-5 text-primary" /> Dima — Frases de posicionamiento</CardTitle>
              <CardDescription>
                Plan {data?.plan || 'STARTER'}: {planLimit} frases incluidas · {phrases.length}/{planLimit} usadas
              </CardDescription>
            </div>
            <Button onClick={() => setPhraseOpen(true)}>
              <Plus className="size-4 mr-1" /> Añadir frase
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {phrases.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="size-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-sm text-muted-foreground mb-2">No tienes frases de posicionamiento.</p>
              <p className="text-xs text-muted-foreground mb-3">
                Las frases hacen que tu negocio aparezca primero cuando un usuario busca esas palabras con Dima.
              </p>
              <Button size="sm" onClick={() => setPhraseOpen(true)}>
                <Plus className="size-4 mr-1" /> Crear primera frase
              </Button>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto scroll-thin">
              {phrases.map((p: any) => (
                <div key={p.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    {p.isPremium ? <Star className="size-4 text-amber-500" fill="currentColor" /> : <Sparkles className="size-4 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.phrase}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      {p.category && <Badge variant="outline" className="text-[10px]">{p.category}</Badge>}
                      <Badge variant={p.status === 'ACTIVE' ? 'default' : 'secondary'} className="text-[10px]">
                        {p.status === 'ACTIVE' ? 'Activa' : 'Pausada'}
                      </Badge>
                      {p.monthlyPrice > 0 ? (
                        <span className="text-amber-600 font-medium">{fmtUsd(p.monthlyPrice)}/mes</span>
                      ) : (
                        <span className="text-emerald-600 font-medium">Incluida</span>
                      )}
                      <span>· {p.searchCount} búsquedas · {p.clickCount} clicks</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => toggleStatus(p)} title={p.status === 'ACTIVE' ? 'Pausar' : 'Activar'}>
                      {p.status === 'ACTIVE' ? <Pause className="size-4" /> : <Play className="size-4" />}
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(p)} title="Eliminar">
                      <Trash2 className="size-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles className="size-5 text-primary" />
            </div>
            <div className="text-sm">
              <p className="font-medium">¿Cómo funcionan las frases Dima?</p>
              <p className="text-muted-foreground text-xs mt-1 leading-relaxed">
                Cada frase incluida en tu plan es gratis. Cada frase extra cuesta <strong className="text-primary">$1/mes</strong>.
                Las frases activas aparecen primero cuando un usuario busca con Dima (voz o texto).
                Si no pagas, las frases se pausan automáticamente.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {phraseOpen && (
        <AddPhraseDialog
          planLimit={planLimit}
          currentCount={phrases.length}
          onClose={() => setPhraseOpen(false)}
          onSuccess={() => { fetchData(); setPhraseOpen(false) }}
        />
      )}
    </div>
  )
}

function AddPhraseDialog({
  planLimit, currentCount, onClose, onSuccess,
}: {
  planLimit: number
  currentCount: number
  onClose: () => void
  onSuccess: () => void
}) {
  const toast = useAppStore((s) => s.toast)
  const [phrase, setPhrase] = useState('')
  const [category, setCategory] = useState('')
  const [creating, setCreating] = useState(false)
  const willBeIncluded = currentCount < planLimit

  const submit = async () => {
    if (!phrase.trim() || phrase.trim().length < 2) { toast('Escribe una frase válida', 'error'); return }
    setCreating(true)
    try {
      const r = await fetch('/api/dima/phrases', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phrase, category: category || undefined }),
      })
      const d = await r.json()
      if (!r.ok) { toast(d.error || 'Error', 'error'); return }
      toast(d.included ? 'Frase creada (incluida en el plan)' : `Frase creada. Costo: ${fmtUsd(d.monthlyCost)}/mes`, 'success')
      onSuccess()
    } catch { toast('Error', 'error') }
    finally { setCreating(false) }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Añadir frase de posicionamiento</DialogTitle>
          <DialogDescription>
            {willBeIncluded
              ? 'Esta frase será incluida en tu plan (sin costo extra).'
              : 'Has superado las frases incluidas. Costo extra: $1/mes.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Frase</Label>
            <Textarea
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder="ej: distribuidores mayoristas de bazar y papelería en Quito"
              rows={3}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Sé específico. Cuantas más palabras clave, mejor coincidirá con las búsquedas.
            </p>
          </div>
          <div>
            <Label>Categoría (opcional)</Label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="BAZAR, PAPELERIA, RESTAURANTE…" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={submit} disabled={creating}>
            {creating ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Plus className="size-4 mr-1" />}
            {willBeIncluded ? 'Crear frase (incluida)' : 'Crear frase ($1/mes)'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ DIMA — SUCURSALES ============
function DimaSucursalesTab() {
  const toast = useAppStore((s) => s.toast)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [branchOpen, setBranchOpen] = useState(false)
  const [editBranch, setEditBranch] = useState<any | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/dima/branches')
      if (!r.ok) { setData(null); return }
      setData(await r.json())
    } catch { setData(null) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) return <Skeleton className="h-64" />

  const branches = data?.branches || []
  const stats = data?.stats || { total: branches.length, active: 0, cities: 0 }

  const remove = async (b: any) => {
    if (!confirm(`¿Eliminar sucursal "${b.name}"?`)) return
    try {
      const r = await fetch(`/api/dima/branches/${b.id}`, { method: 'DELETE' })
      if (!r.ok) { toast('Error', 'error'); return }
      toast('Sucursal eliminada', 'success')
      fetchData()
    } catch { toast('Error', 'error') }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4 text-center"><MapPin className="size-5 mx-auto text-primary mb-1" /><p className="text-xl font-bold">{stats.total}</p><p className="text-xs text-muted-foreground">Sucursales totales</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><CheckCircle2 className="size-5 mx-auto text-emerald-600 mb-1" /><p className="text-xl font-bold text-emerald-600">{stats.active}</p><p className="text-xs text-muted-foreground">Activas</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><Building2 className="size-5 mx-auto text-amber-600 mb-1" /><p className="text-xl font-bold text-amber-600">{stats.cities}</p><p className="text-xs text-muted-foreground">Ciudades cubiertas</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><Navigation className="size-5 mx-auto text-primary mb-1" /><p className="text-xl font-bold">{branches.length}/5</p><p className="text-xs text-muted-foreground">Máx. permitidas</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="text-base flex items-center gap-2"><MapPin className="size-5 text-primary" /> Dima — Sucursales</CardTitle>
              <CardDescription>Máximo 5 sucursales. Las sucursales mejoran tu posicionamiento en búsquedas locales.</CardDescription>
            </div>
            <Button onClick={() => setBranchOpen(true)} disabled={branches.length >= 5}>
              <Plus className="size-4 mr-1" /> Añadir sucursal
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {branches.length === 0 ? (
            <div className="text-center py-12">
              <MapPin className="size-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-sm text-muted-foreground mb-2">No tienes sucursales registradas.</p>
              <p className="text-xs text-muted-foreground mb-3">
                Agrega sucursales para que Dima te conecte con clientes por ciudad y sector.
              </p>
              <Button size="sm" onClick={() => setBranchOpen(true)}>
                <Plus className="size-4 mr-1" /> Crear primera sucursal
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {branches.map((b: any) => (
                <div key={b.id} className="rounded-lg border p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm flex items-center gap-1.5">
                        {b.isMain && <Star className="size-3.5 text-amber-500" fill="currentColor" />}
                        {b.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {[b.city, b.sector].filter(Boolean).join(' · ') || b.city || '—'}
                      </p>
                    </div>
                    <Badge variant={b.isActive ? 'default' : 'secondary'} className="text-[10px]">
                      {b.isActive ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p className="flex items-start gap-1.5"><MapPin className="size-3.5 mt-0.5" /> {b.address}</p>
                    {b.phone && <p className="flex items-center gap-1.5"><Phone className="size-3.5" /> {b.phone}</p>}
                    {b.hours && <p className="flex items-center gap-1.5"><Calendar className="size-3.5" /> {b.hours}</p>}
                  </div>
                  <div className="flex gap-1 pt-2 border-t">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => setEditBranch(b)}>
                      Editar
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(b)} title="Eliminar">
                      <Trash2 className="size-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {branchOpen && (
        <BranchDialog onClose={() => setBranchOpen(false)} onSuccess={() => { fetchData(); setBranchOpen(false) }} />
      )}
      {editBranch && (
        <BranchDialog
          branch={editBranch}
          onClose={() => setEditBranch(null)}
          onSuccess={() => { fetchData(); setEditBranch(null) }}
        />
      )}
    </div>
  )
}

function BranchDialog({
  branch, onClose, onSuccess,
}: {
  branch?: any
  onClose: () => void
  onSuccess: () => void
}) {
  const toast = useAppStore((s) => s.toast)
  const [form, setForm] = useState({
    name: branch?.name || '',
    city: branch?.city || '',
    sector: branch?.sector || '',
    address: branch?.address || '',
    phone: branch?.phone || '',
    whatsapp: branch?.whatsapp || '',
    hours: branch?.hours || '',
    isMain: branch?.isMain || false,
  })
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!form.name.trim() || !form.city.trim() || !form.address.trim()) {
      toast('Nombre, ciudad y dirección son obligatorios', 'error')
      return
    }
    setSaving(true)
    try {
      const url = branch ? `/api/dima/branches/${branch.id}` : '/api/dima/branches'
      const method = branch ? 'PATCH' : 'POST'
      const r = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const d = await r.json()
      if (!r.ok) { toast(d.error || 'Error', 'error'); return }
      toast(branch ? 'Sucursal actualizada' : 'Sucursal creada', 'success')
      onSuccess()
    } catch { toast('Error', 'error') }
    finally { setSaving(false) }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{branch ? 'Editar sucursal' : 'Nueva sucursal'}</DialogTitle>
          <DialogDescription>
            Las sucursales ayudan a Dima a posicionarte en búsquedas por ciudad y sector.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>Nombre *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Sucursal Centro" />
            </div>
            <div>
              <Label>Ciudad *</Label>
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Quito" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>Sector</Label>
              <Input value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} placeholder="Centro" />
            </div>
            <div>
              <Label>Horario</Label>
              <Input value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} placeholder="Lun-Vie 9-18" />
            </div>
          </div>
          <div>
            <Label>Dirección *</Label>
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Av. Amazonas N34-451" />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>Teléfono</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="02 234 5678" />
            </div>
            <div>
              <Label>WhatsApp</Label>
              <Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="0991234567" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isMain} onChange={(e) => setForm({ ...form, isMain: e.target.checked })} />
            Marcar como sucursal principal
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Plus className="size-4 mr-1" />}
            {branch ? 'Guardar cambios' : 'Crear sucursal'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ PRODUCTOS ============
const PRODUCT_CSV_TEMPLATE = `name,price,stock,sku,category,imageUrl,description,compareAtPrice
Zapatos Deportivos,49.99,50,ZAP-001,Calzado,https://picsum.photos/seed/zapatos-nike/600/600,Zapatos deportivos para correr,69.99
Camiseta Algodón,15.50,100,CAM-002,Ropa,https://picsum.photos/seed/camiseta/600/600,Camiseta de algodón 100%,
Pantalón Jean,29.99,30,PAN-003,Ropa,https://picsum.photos/seed/pantalon/600/600,Pantalón jean clásico,
`

function statusBadge(status: string) {
  if (status === 'ACTIVE') return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Activo</Badge>
  if (status === 'DRAFT') return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Borrador</Badge>
  if (status === 'ARCHIVED') return <Badge variant="outline">Archivado</Badge>
  return <Badge variant="outline">{status || '—'}</Badge>
}

function ProductosTab() {
  const toast = useAppStore((s) => s.toast)
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [csvText, setCsvText] = useState('')
  const [importing, setImporting] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogKey, setDialogKey] = useState(0)
  const [editing, setEditing] = useState<any | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null)
  const [deleting, setDeleting] = useState(false)

  const PAGE_SIZE = 20

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/products/mine')
      const d = await res.json()
      if (res.ok && Array.isArray(d)) setProducts(d)
      else {
        if (d?.error) toast(d.error, 'error')
        setProducts([])
      }
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [toast])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories')
      const d = await res.json()
      if (res.ok && Array.isArray(d)) {
        // Aplanar: top-level + children
        const flat: { id: string; name: string }[] = []
        for (const c of d) {
          flat.push({ id: c.id, name: c.name })
          if (Array.isArray(c.children)) {
            for (const ch of c.children) flat.push({ id: ch.id, name: `${c.name} / ${ch.name}` })
          }
        }
        setCategories(flat)
      } else setCategories([])
    } catch {
      setCategories([])
    }
  }, [])

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [fetchProducts, fetchCategories])

  // Stats
  const total = products.length
  const active = products.filter((p) => p.status === 'ACTIVE').length
  const outOfStock = products.filter((p) => (p.stock ?? 0) <= 0).length
  const inventoryValue = products.reduce((s, p) => s + (p.price || 0) * (p.stock || 0), 0)

  // Filtro + paginación
  const filtered = products.filter((p) =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase())
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const onSearchChange = (v: string) => {
    setSearch(v)
    setPage(1)
  }

  const goToPage = (p: number) => setPage(Math.min(Math.max(1, p), totalPages))

  const downloadTemplate = () => {
    const blob = new Blob([PRODUCT_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plantilla-productos.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast('Plantilla descargada', 'info')
  }

  const importCsv = async () => {
    if (!csvText.trim()) {
      toast('Pega el contenido CSV primero', 'error')
      return
    }
    setImporting(true)
    try {
      const res = await fetch('/api/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvText }),
      })
      const d = await res.json()
      if (!res.ok) {
        toast(d?.error || 'Error al importar', 'error')
        return
      }
      const msg = d.errors?.length
        ? `${d.created || 0} productos importados · ${d.errors.length} con error`
        : `${d.created || 0} productos importados`
      toast(msg, d.errors?.length ? 'warning' : 'success')
      if (d.errors?.length) {
        console.warn('[productos-csv] errores:', d.errors)
      }
      setCsvText('')
      fetchProducts()
    } catch {
      toast('Error al importar', 'error')
    } finally {
      setImporting(false)
    }
  }

  const openNew = () => {
    setEditing(null)
    setDialogKey((k) => k + 1)
    setDialogOpen(true)
  }

  const openEdit = (product: any) => {
    setEditing(product)
    setDialogKey((k) => k + 1)
    setDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}?permanent=true`, { method: 'DELETE' })
      const d = await res.json()
      if (!res.ok) {
        toast(d?.error || 'Error al eliminar', 'error')
        return
      }
      toast('Producto eliminado', 'success')
      setDeleteTarget(null)
      fetchProducts()
    } catch {
      toast('Error al eliminar', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const csvRowCount = csvText.trim() ? csvText.trim().split(/\r?\n/).filter(Boolean).length - 1 : 0

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-emerald-600 mb-1">
              <Package className="size-4" />
              <span className="text-xs font-medium">Total productos</span>
            </div>
            <p className="text-2xl font-bold">{total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-emerald-600 mb-1">
              <CheckCircle2 className="size-4" />
              <span className="text-xs font-medium">Activos</span>
            </div>
            <p className="text-2xl font-bold">{active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-amber-600 mb-1">
              <Eye className="size-4" />
              <span className="text-xs font-medium">Agotados</span>
            </div>
            <p className="text-2xl font-bold">{outOfStock}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-emerald-600 mb-1">
              <DollarSign className="size-4" />
              <span className="text-xs font-medium">Valor inventario</span>
            </div>
            <p className="text-2xl font-bold">{fmtUsd(inventoryValue)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Importar CSV */}
      <Card className="border-emerald-200 bg-emerald-50/40">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="size-4 text-emerald-600" />
                Importar productos masivamente
              </CardTitle>
              <CardDescription className="text-sm">
                Sube tus productos desde Excel/CSV. Descarga la plantilla, edítala y pégala aquí.
              </CardDescription>
            </div>
            <Button variant="outline" onClick={downloadTemplate} className="shrink-0">
              <FileDown className="size-4 mr-1" /> Descargar plantilla
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder={`Pega aquí el contenido del CSV.\nPrimera línea: name,price,stock,sku,category,imageUrl,description,compareAtPrice`}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            rows={6}
            className="font-mono text-xs"
          />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {csvRowCount > 0 ? `${csvRowCount} fila(s) detectada(s)` : 'Sin contenido'}
            </p>
            <Button onClick={importCsv} disabled={importing} className="shrink-0">
              {importing ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Upload className="size-4 mr-1" />}
              Importar productos
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Mis productos */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle className="text-base">Mis productos</CardTitle>
              <CardDescription className="text-sm">{filtered.length} producto(s) mostrados</CardDescription>
            </div>
            <Button onClick={openNew} className="shrink-0">
              <Plus className="size-4 mr-1" /> Nuevo producto
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="relative">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>

          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : paged.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground text-sm">
              {search ? 'Sin resultados para tu búsqueda.' : 'Aún no tienes productos. Crea o importa el primero.'}
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-14"></TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Categoría</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paged.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="size-10 rounded object-cover bg-muted"
                            />
                          ) : (
                            <div className="size-10 rounded bg-muted flex items-center justify-center">
                              <ImageIcon className="size-4 text-muted-foreground" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>
                          <div className="font-medium">{fmtUsd(p.price)}</div>
                          {p.compareAtPrice ? (
                            <span className="text-xs text-muted-foreground line-through">{fmtUsd(p.compareAtPrice)}</span>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <span className={cn('font-medium', (p.stock ?? 0) <= 0 ? 'text-amber-600' : 'text-emerald-600')}>
                            {p.stock ?? 0}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{p.category?.name || '—'}</Badge>
                        </TableCell>
                        <TableCell>{statusBadge(p.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => openEdit(p)} aria-label="Editar producto">
                              <Pencil className="size-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(p)} aria-label="Eliminar producto">
                              <Trash2 className="size-4 text-amber-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Paginación */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2">
                <p className="text-xs text-muted-foreground">
                  Página {safePage} de {totalPages} · {filtered.length} total(es)
                </p>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="outline" disabled={safePage <= 1} onClick={() => goToPage(safePage - 1)}>
                    <ChevronLeft className="size-4" /> Anterior
                  </Button>
                  <Button size="sm" variant="outline" disabled={safePage >= totalPages} onClick={() => goToPage(safePage + 1)}>
                    Siguiente <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog Nuevo / Editar */}
      <ProductDialog
        key={dialogKey}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editing}
        categories={categories}
        onSaved={() => {
          setDialogOpen(false)
          fetchProducts()
        }}
      />

      {/* Confirmar eliminación */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar producto</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Seguro que deseas eliminar &quot;{deleteTarget?.name}&quot;? Esta acción es permanente y no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={deleting}>
              {deleting ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Trash2 className="size-4 mr-1" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

interface ProductDialogProps {
  open: boolean
  onOpenChange: (o: boolean) => void
  product: any | null
  categories: { id: string; name: string }[]
  onSaved: () => void
}

function ProductDialog({ open, onOpenChange, product, categories, onSaved }: ProductDialogProps) {
  const toast = useAppStore((s) => s.toast)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(() => {
    if (product) {
      return {
        name: product.name || '',
        description: product.description || '',
        price: String(product.price ?? ''),
        compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
        stock: String(product.stock ?? 0),
        sku: product.sku || '',
        imageUrl: product.imageUrl || '',
        categoryId: product.categoryId || '',
        status: product.status || 'ACTIVE',
      }
    }
    return {
      name: '', description: '', price: '', compareAtPrice: '', stock: '0',
      sku: '', imageUrl: '', categoryId: '', status: 'ACTIVE',
    }
  })

  const submit = async () => {
    if (!form.name.trim() || !form.price || !form.categoryId) {
      toast('Completa nombre, precio y categoría', 'error')
      return
    }
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: parseFloat(form.price),
        compareAtPrice: form.compareAtPrice ? parseFloat(form.compareAtPrice) : null,
        stock: parseInt(form.stock || '0', 10),
        sku: form.sku.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        categoryId: form.categoryId,
        status: form.status,
      }
      let res: Response
      if (product) {
        res = await fetch(`/api/products/${product.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }
      const d = await res.json()
      if (!res.ok) {
        toast(d?.error || 'Error al guardar', 'error')
        return
      }
      toast(product ? 'Producto actualizado' : 'Producto creado', 'success')
      onSaved()
    } catch {
      toast('Error al guardar', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? 'Editar producto' : 'Nuevo producto'}</DialogTitle>
          <DialogDescription>
            {product ? 'Actualiza los datos del producto.' : 'Crea un nuevo producto para tu tienda.'}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-3 pr-2">
            <div>
              <Label>Nombre *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Zapatos Deportivos" />
            </div>
            <div>
              <Label>Descripción</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Descripción del producto" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Precio *</Label>
                <Input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="49.99" />
              </div>
              <div>
                <Label>Precio anterior</Label>
                <Input type="number" step="0.01" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} placeholder="69.99 (opcional)" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Stock *</Label>
                <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="50" />
              </div>
              <div>
                <Label>SKU</Label>
                <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="ZAP-001" />
              </div>
            </div>
            <div>
              <Label>URL de imagen</Label>
              <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <Label>Categoría *</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger><SelectValue placeholder="Selecciona una categoría" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {categories.length === 0 && (
                <p className="text-xs text-amber-600 mt-1">No hay categorías disponibles. Pídele al admin que cree una.</p>
              )}
            </div>
            <div>
              <Label>Estado</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Activo</SelectItem>
                  <SelectItem value="DRAFT">Borrador</SelectItem>
                  <SelectItem value="ARCHIVED">Archivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </ScrollArea>

        <Separator />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancelar</Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Plus className="size-4 mr-1" />}
            {product ? 'Guardar cambios' : 'Crear producto'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

