'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Plus, RefreshCw, Pencil, Trash2, Eye, Search,
  FileText, Sparkles, BarChart3, ArrowRight, Copy,
  Loader2, CheckCircle2, TrendingUp, BookOpen, PenTool,
  Eye as EyeIcon, ClipboardList, FileStack,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'

/* ----------------------------- Tipos ----------------------------- */

type ArticleStatus = 'PUBLISHED' | 'DRAFT' | 'ARCHIVED'

interface ContentArticle {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  category?: string | null
  tags?: string | null
  imageUrl?: string | null
  ctaText?: string | null
  ctaUrl?: string | null
  status: ArticleStatus
  views: number
  createdBy?: string | null
  createdAt: string
  updatedAt: string
}

interface ContentStats {
  total: number
  published: number
  draft: number
  totalViews: number
}

type GenType = 'article' | 'post' | 'script' | 'newsletter'

interface GeneratedContent {
  title: string
  content: string
  excerpt: string
  ctaText: string
  ctaUrl: string
}

/* ----------------------------- Constantes ----------------------------- */

const CATEGORIES = [
  'Desarrollo Personal',
  'Salud',
  'Recetas',
  'Negocios',
  'Consejos',
  'Hogar',
  'Tecnología',
  'Moda',
  'Educación',
  'Turismo',
] as const

const TONES = ['Casual', 'Profesional', 'Motivacional', 'Educativo'] as const

const GEN_TYPES: { value: GenType; label: string; icon: typeof FileText; desc: string }[] = [
  { value: 'article', label: 'Artículo (blog)', icon: FileText, desc: '500-800 palabras útiles sobre el tema' },
  { value: 'post', label: 'Post redes', icon: Sparkles, desc: '3 líneas para Instagram/Facebook' },
  { value: 'script', label: 'Script TikTok', icon: EyeIcon, desc: 'Guion de 30-60 segundos' },
  { value: 'newsletter', label: 'Newsletter', icon: ClipboardList, desc: 'Email semanal con 3 tips + CTA a Dima' },
]

const STATUS_LABELS: Record<ArticleStatus, string> = {
  PUBLISHED: 'Publicado',
  DRAFT: 'Borrador',
  ARCHIVED: 'Archivado',
}

const STATUS_COLORS: Record<ArticleStatus, string> = {
  PUBLISHED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  DRAFT: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  ARCHIVED: 'bg-muted text-muted-foreground',
}

const shortDate = (s?: string | null) => {
  if (!s) return '—'
  const d = new Date(s)
  if (isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' })
}

const formatViews = (n: number) => {
  if (!n) return '0'
  if (n < 1000) return String(n)
  return `${(n / 1000).toFixed(1)}k`
}

/* ----------------------------- Módulo ----------------------------- */

export function ContentCreatorModule() {
  const toast = useAppStore((s) => s.toast)
  const [tab, setTab] = useState<'articles' | 'generate' | 'stats'>('articles')

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-gradient flex items-center gap-2">
              <PenTool className="size-6" />
              Creador de Contenido
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Dima funciona como el Google de Ecuador. Crea artículos útiles que aparecen en las búsquedas y terminan con un CTA hacia los proveedores.
            </p>
          </div>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="articles" className="gap-1.5">
              <FileStack className="size-4" />
              Artículos
            </TabsTrigger>
            <TabsTrigger value="generate" className="gap-1.5">
              <Sparkles className="size-4" />
              Generar con IA
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-1.5">
              <BarChart3 className="size-4" />
              Estadísticas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="articles" className="space-y-4">
            <ArticlesTab toast={toast} />
          </TabsContent>

          <TabsContent value="generate" className="space-y-4">
            <GenerateTab toast={toast} onUseContent={(gen) => {
              setTab('articles')
              // Activar el dialog con los datos generados prellenados
              window.dispatchEvent(new CustomEvent('content-creator-prefill', { detail: gen }))
            }} />
          </TabsContent>

          <TabsContent value="stats" className="space-y-4">
            <StatsTab toast={toast} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

/* ----------------------------- Tab 1: Artículos ----------------------------- */

function ArticlesTab({ toast }: { toast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void }) {
  const [articles, setArticles] = useState<ContentArticle[]>([])
  const [stats, setStats] = useState<ContentStats>({ total: 0, published: 0, draft: 0, totalViews: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<ContentArticle | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ContentArticle | null>(null)
  const [prefillData, setPrefillData] = useState<Partial<ContentArticle> | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/content', { cache: 'no-store' })
      if (!res.ok) throw new Error('Error al cargar artículos')
      const data = await res.json()
      setArticles(data.articles ?? [])
      setStats(data.stats ?? { total: 0, published: 0, draft: 0, totalViews: 0 })
    } catch (e: any) {
      toast(e?.message || 'Error', 'error')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    load()
  }, [load])

  // Escuchar evento de prefill desde la tab "Generar con IA"
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as Partial<ContentArticle>
      setPrefillData(detail)
      setEditing(null)
      setEditorOpen(true)
    }
    window.addEventListener('content-creator-prefill', handler)
    return () => window.removeEventListener('content-creator-prefill', handler)
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return articles
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.excerpt || '').toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q)
    )
  }, [articles, search])

  const handleNew = () => {
    setEditing(null)
    setPrefillData(null)
    setEditorOpen(true)
  }

  const handleEdit = (a: ContentArticle) => {
    setEditing(a)
    setPrefillData(null)
    setEditorOpen(true)
  }

  const handleSaved = () => {
    setEditorOpen(false)
    setEditing(null)
    setPrefillData(null)
    load()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      const res = await fetch(`/api/admin/content/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('No se pudo eliminar')
      toast('Artículo eliminado')
      setDeleteTarget(null)
      load()
    } catch (e: any) {
      toast(e?.message || 'Error al eliminar', 'error')
    }
  }

  return (
    <div className="space-y-4">
      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total artículos"
          value={stats.total}
          icon={<FileStack className="size-5" />}
          color="emerald"
          loading={loading}
        />
        <StatCard
          label="Publicados"
          value={stats.published}
          icon={<CheckCircle2 className="size-5" />}
          color="emerald"
          loading={loading}
        />
        <StatCard
          label="Borradores"
          value={stats.draft}
          icon={<Pencil className="size-5" />}
          color="amber"
          loading={loading}
        />
        <StatCard
          label="Vistas totales"
          value={formatViews(stats.totalViews)}
          icon={<Eye className="size-5" />}
          color="emerald"
          loading={loading}
        />
      </div>

      {/* Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar por título, excerpt o categoría…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" size="sm" onClick={load} disabled={loading}>
              <RefreshCw className={loading ? 'animate-spin' : ''} />
              Actualizar
            </Button>
            <Button size="sm" onClick={handleNew} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus />
              Nuevo artículo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de artículos */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center ring-1 ring-emerald-200 mb-3 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800">
                <FileText className="size-6" />
              </div>
              <CardTitle className="text-lg mb-1">
                {search ? 'Sin resultados' : 'No hay artículos aún'}
              </CardTitle>
              <CardDescription className="text-sm mb-4">
                {search
                  ? 'Prueba con otra búsqueda o crea uno nuevo.'
                  : 'Crea tu primer artículo para que aparezca en las búsquedas de Dima.'}
              </CardDescription>
              <Button onClick={handleNew} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus />
                Crear artículo
              </Button>
            </div>
          ) : (
            <ScrollArea className="h-[60vh]">
              <Table>
                <TableHeader className="sticky top-0 bg-background z-10">
                  <TableRow>
                    <TableHead className="min-w-[260px]">Título</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Vistas</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>
                        <div className="font-medium text-foreground line-clamp-1">
                          {a.title}
                        </div>
                        {a.excerpt && (
                          <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                            {a.excerpt}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {a.category ? (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                            {a.category}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[a.status]}`}>
                          {STATUS_LABELS[a.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                          <Eye className="size-3.5" />
                          {formatViews(a.views)}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {shortDate(a.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(a)} title="Editar">
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(a)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                            title="Eliminar"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Editor dialog */}
      <EditorDialog
        open={editorOpen}
        onOpenChange={(o) => {
          setEditorOpen(o)
          if (!o) {
            setEditing(null)
            setPrefillData(null)
          }
        }}
        editing={editing}
        prefill={prefillData}
        onSaved={handleSaved}
        toast={toast}
      />

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar artículo?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará el artículo <strong>{deleteTarget?.title}</strong> de forma
              permanente. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  color,
  loading,
}: {
  label: string
  value: number | string
  icon: React.ReactNode
  color: 'emerald' | 'amber'
  loading?: boolean
}) {
  const colorClasses = color === 'emerald'
    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300'
    : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300'
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`size-10 rounded-lg flex items-center justify-center ${colorClasses}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground truncate">{label}</div>
          {loading ? (
            <Skeleton className="h-6 w-12 mt-1" />
          ) : (
            <div className="text-2xl font-bold tabular-nums">{value}</div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

/* ----------------------------- Editor Dialog ----------------------------- */

function EditorDialog({
  open,
  onOpenChange,
  editing,
  prefill,
  onSaved,
  toast,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing: ContentArticle | null
  prefill: Partial<ContentArticle> | null
  onSaved: () => void
  toast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void
}) {
  const isEdit = !!editing
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [category, setCategory] = useState('')
  const [tags, setTags] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [ctaText, setCtaText] = useState('')
  const [ctaUrl, setCtaUrl] = useState('')
  const [status, setStatus] = useState<ArticleStatus>('PUBLISHED')

  // Sincronizar campos cuando se abre el dialog (edit o prefill)
  useEffect(() => {
    if (!open) return
    if (editing) {
      setTitle(editing.title || '')
      setContent((editing as any).content || '')
      setExcerpt(editing.excerpt || '')
      setCategory(editing.category || '')
      setTags(editing.tags || '')
      setImageUrl(editing.imageUrl || '')
      setCtaText(editing.ctaText || '')
      setCtaUrl(editing.ctaUrl || '')
      setStatus(editing.status || 'PUBLISHED')
    } else if (prefill) {
      setTitle(prefill.title || '')
      setContent((prefill as any).content || '')
      setExcerpt(prefill.excerpt || '')
      setCategory(prefill.category || '')
      setTags(prefill.tags || '')
      setImageUrl(prefill.imageUrl || '')
      setCtaText(prefill.ctaText || '')
      setCtaUrl(prefill.ctaUrl || '')
      setStatus('PUBLISHED')
    } else {
      setTitle('')
      setContent('')
      setExcerpt('')
      setCategory('')
      setTags('')
      setImageUrl('')
      setCtaText('')
      setCtaUrl('')
      setStatus('PUBLISHED')
    }
  }, [open, editing, prefill])

  // Si es edición, necesitamos el content completo (la tabla de lista no lo trae)
  useEffect(() => {
    if (!open || !editing) return
    let cancelled = false
    fetch(`/api/admin/content/${editing.id}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.ok) return
        setContent(d.article?.content || '')
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [open, editing])

  const canSave = title.trim().length >= 3 && content.trim().length >= 10

  const handleSave = async () => {
    if (!canSave) {
      toast('Completa título (mín. 3) y contenido (mín. 10)', 'warning')
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        excerpt: excerpt.trim() || undefined,
        category: category.trim() || undefined,
        tags: tags.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        ctaText: ctaText.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
        status,
      }
      let res: Response
      if (isEdit && editing) {
        res = await fetch(`/api/admin/content/${editing.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/admin/content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error(data.error || 'Error guardando artículo')
      toast(isEdit ? 'Artículo actualizado' : 'Artículo creado')
      onSaved()
    } catch (e: any) {
      toast(e?.message || 'Error', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar artículo' : 'Nuevo artículo'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Modifica los campos y guarda los cambios.'
              : 'Crea un artículo que aparecerá en las búsquedas de Dima.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto scroll-thin pr-2 space-y-4">
          {/* Título */}
          <div className="space-y-2">
            <Label htmlFor="art-title">Título *</Label>
            <Input
              id="art-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Cómo controlar el estrés en el trabajo"
              maxLength={200}
            />
          </div>

          {/* Excerpt */}
          <div className="space-y-2">
            <Label htmlFor="art-excerpt">
              Resumen <span className="text-muted-foreground">(excerpt — máx. 280)</span>
            </Label>
            <Textarea
              id="art-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Breve descripción que aparece en la tarjeta de búsqueda."
              maxLength={280}
              rows={2}
            />
          </div>

          {/* Contenido */}
          <div className="space-y-2">
            <Label htmlFor="art-content">
              Contenido * <span className="text-muted-foreground">(HTML básico: h2, p, ul, li, strong)</span>
            </Label>
            <Textarea
              id="art-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="<h2>Introducción</h2><p>Texto del artículo…</p>"
              rows={12}
              className="font-mono text-xs"
            />
          </div>

          {/* Categoría + Tags */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Categoría</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona categoría" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="art-tags">
                Tags <span className="text-muted-foreground">(separados por coma)</span>
              </Label>
              <Input
                id="art-tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="estrés, trabajo, salud mental"
              />
            </div>
          </div>

          {/* Imagen + Estado */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="art-image">
                URL de imagen <span className="text-muted-foreground">(opcional)</span>
              </Label>
              <Input
                id="art-image"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://…"
              />
            </div>
            <div className="space-y-2">
              <Label>Estado</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as ArticleStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PUBLISHED">Publicado</SelectItem>
                  <SelectItem value="DRAFT">Borrador</SelectItem>
                  <SelectItem value="ARCHIVED">Archivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          {/* CTA */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Call To Action (CTA)</Label>
            <p className="text-xs text-muted-foreground">
              El botón que aparece al final del artículo. Suele redirigir al usuario a buscar proveedores en Dima.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="art-cta-text">Texto del CTA</Label>
                <Input
                  id="art-cta-text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="Encuentra un psicólogo cerca de ti"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="art-cta-url">URL del CTA</Label>
                <Input
                  id="art-cta-url"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="/dima?q=psicólogo"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2 border-t pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!canSave || saving} className="bg-emerald-600 hover:bg-emerald-700">
            {saving ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
            {isEdit ? 'Guardar cambios' : 'Crear artículo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ----------------------------- Tab 2: Generar con IA ----------------------------- */

function GenerateTab({
  toast,
  onUseContent,
}: {
  toast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void
  onUseContent: (gen: GeneratedContent) => void
}) {
  const [type, setType] = useState<GenType>('article')
  const [topic, setTopic] = useState('')
  const [category, setCategory] = useState('')
  const [tone, setTone] = useState<(typeof TONES)[number]>('Casual')
  const [ctaSuggestion, setCtaSuggestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState<GeneratedContent | null>(null)
  const [editedContent, setEditedContent] = useState('')

  // Sincronizar el contenido editable con el generado
  useEffect(() => {
    if (generated) {
      setEditedContent(generated.content || '')
    } else {
      setEditedContent('')
    }
  }, [generated])

  const canGenerate = topic.trim().length >= 3

  const handleGenerate = async () => {
    if (!canGenerate) {
      toast('Indica un tema (mínimo 3 caracteres)', 'warning')
      return
    }
    setLoading(true)
    setGenerated(null)
    try {
      const res = await fetch('/api/admin/content/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          topic: topic.trim(),
          category: category || undefined,
          tone,
          ctaText: ctaSuggestion || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error(data.error || 'Error generando contenido')
      setGenerated(data.generated as GeneratedContent)
      toast('Contenido generado')
    } catch (e: any) {
      toast(e?.message || 'Error', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    if (!generated) return
    try {
      const text = `# ${generated.title}\n\n${generated.excerpt}\n\n${editedContent}\n\nCTA: ${generated.ctaText} → ${generated.ctaUrl}`
      await navigator.clipboard.writeText(text)
      toast('Contenido copiado al portapapeles')
    } catch {
      toast('No se pudo copiar', 'error')
    }
  }

  const handleUseContent = () => {
    if (!generated) return
    onUseContent({
      ...generated,
      content: editedContent,
      category,
    } as GeneratedContent & { category?: string })
    setGenerated(null)
    setTopic('')
    toast('Contenido enviado al editor de artículos')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-emerald-600" />
            Generar contenido con IA
          </CardTitle>
          <CardDescription>
            La IA crea contenido útil que termina con un CTA hacia los proveedores en Dima.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Tipo */}
          <div className="space-y-2">
            <Label>Tipo de contenido</Label>
            <div className="grid grid-cols-2 gap-2">
              {GEN_TYPES.map((t) => {
                const Icon = t.icon
                const active = type === t.value
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setType(t.value)}
                    className={`flex flex-col items-start gap-0.5 rounded-lg border p-3 text-left transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-700'
                        : 'border-border hover:border-emerald-300 hover:bg-muted/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-sm font-semibold">
                      <Icon className="size-4 text-emerald-600" />
                      {t.label}
                    </div>
                    <span className="text-xs text-muted-foreground">{t.desc}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tema */}
          <div className="space-y-2">
            <Label htmlFor="gen-topic">Tema / Topic *</Label>
            <Input
              id="gen-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ej: Cómo controlar el estrés"
            />
          </div>

          {/* Categoría + Tono */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Categoría</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Sin categoría" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tono</Label>
              <Select value={tone} onValueChange={(v) => setTone(v as (typeof TONES)[number])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* CTA sugerido */}
          <div className="space-y-2">
            <Label htmlFor="gen-cta">CTA sugerido</Label>
            <Input
              id="gen-cta"
              value={ctaSuggestion}
              onChange={(e) => setCtaSuggestion(e.target.value)}
              placeholder="Encuentra un psicólogo cerca de ti"
            />
            <p className="text-xs text-muted-foreground">
              Si lo dejas vacío, se usa "Dima lo encuentra por ti".
            </p>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={!canGenerate || loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Generando…
              </>
            ) : (
              <>
                <Sparkles />
                Generar con IA
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Resultado */}
      <Card className="lg:sticky lg:top-4 lg:self-start">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="size-5 text-emerald-600" />
            Resultado
          </CardTitle>
          <CardDescription>
            Edita el contenido si quieres y luego úsalo en un nuevo artículo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
                <Loader2 className="size-4 animate-spin text-emerald-600" />
                Dima está redactando…
              </div>
            </div>
          ) : !generated ? (
            <div className="py-16 text-center">
              <div className="mx-auto size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center ring-1 ring-emerald-200 mb-3 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-800">
                <Sparkles className="size-6" />
              </div>
              <p className="text-sm text-muted-foreground">
                Llena el formulario y genera contenido con IA.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label className="text-xs uppercase text-muted-foreground">Título</Label>
                <p className="text-lg font-semibold mt-1">{generated.title}</p>
              </div>
              {generated.excerpt && (
                <div>
                  <Label className="text-xs uppercase text-muted-foreground">Resumen</Label>
                  <p className="text-sm text-muted-foreground mt-1">{generated.excerpt}</p>
                </div>
              )}
              <div>
                <Label htmlFor="gen-content-edit" className="text-xs uppercase text-muted-foreground">
                  Contenido (editable)
                </Label>
                <Textarea
                  id="gen-content-edit"
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  rows={14}
                  className="mt-1 font-mono text-xs"
                />
              </div>
              {generated.ctaText && (
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3">
                  <Label className="text-xs uppercase text-emerald-700 dark:text-emerald-300">CTA</Label>
                  <p className="text-sm font-medium mt-1">
                    {generated.ctaText}{' '}
                    <span className="text-muted-foreground font-normal">→ {generated.ctaUrl}</span>
                  </p>
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  onClick={handleUseContent}
                  className="bg-emerald-600 hover:bg-emerald-700 flex-1 min-w-[140px]"
                >
                  <ArrowRight />
                  Usar este contenido
                </Button>
                <Button variant="outline" onClick={handleGenerate} disabled={loading}>
                  <RefreshCw />
                  Regenerar
                </Button>
                <Button variant="outline" onClick={handleCopy}>
                  <Copy />
                  Copiar
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

/* ----------------------------- Tab 3: Estadísticas ----------------------------- */

interface ArticleStat {
  id: string
  title: string
  slug: string
  views: number
  category?: string | null
  status: string
}

function StatsTab({ toast }: { toast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void }) {
  const [loading, setLoading] = useState(true)
  const [articles, setArticles] = useState<ArticleStat[]>([])
  const [stats, setStats] = useState<ContentStats>({ total: 0, published: 0, draft: 0, totalViews: 0 })

  useEffect(() => {
    let cancelled = false
    fetch('/api/admin/content', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.ok) return
        setArticles(d.articles ?? [])
        setStats(d.stats ?? { total: 0, published: 0, draft: 0, totalViews: 0 })
      })
      .catch((e) => toast(e?.message || 'Error', 'error'))
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [toast])

  const topArticles = useMemo(() => {
    return [...articles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5)
  }, [articles])

  const categories = useMemo(() => {
    const map = new Map<string, number>()
    for (const a of articles) {
      const cat = a.category || 'Sin categoría'
      map.set(cat, (map.get(cat) || 0) + 1)
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [articles])

  const maxViews = topArticles[0]?.views || 1
  const maxCatCount = categories[0]?.count || 1

  return (
    <div className="space-y-4">
      {/* Resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total artículos" value={stats.total} icon={<FileStack className="size-5" />} color="emerald" loading={loading} />
        <StatCard label="Vistas totales" value={formatViews(stats.totalViews)} icon={<Eye className="size-5" />} color="emerald" loading={loading} />
        <StatCard label="Publicados" value={stats.published} icon={<CheckCircle2 className="size-5" />} color="emerald" loading={loading} />
        <StatCard label="Borradores" value={stats.draft} icon={<Pencil className="size-5" />} color="amber" loading={loading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top 5 artículos más vistos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-5 text-emerald-600" />
              Artículos más vistos (Top 5)
            </CardTitle>
            <CardDescription>
              Los artículos que más interés despiertan en los usuarios de Dima.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : topArticles.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Aún no hay artículos publicados.
              </div>
            ) : (
              <div className="space-y-3">
                {topArticles.map((a, idx) => (
                  <div key={a.id} className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="size-6 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </span>
                      <a
                        href={`/contenido/${a.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-foreground hover:text-emerald-700 dark:hover:text-emerald-300 line-clamp-1 flex-1"
                        title={a.title}
                      >
                        {a.title}
                      </a>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                        <Eye className="size-3" />
                        {formatViews(a.views || 0)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden ml-9">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{ width: `${Math.max(4, ((a.views || 0) / maxViews) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Categorías más populares */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="size-5 text-amber-600" />
              Categorías más populares
            </CardTitle>
            <CardDescription>
              Número de artículos por categoría. Útil para planear el próximo contenido.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Aún no hay categorías asignadas.
              </div>
            ) : (
              <div className="space-y-2.5">
                {categories.map((c) => (
                  <div key={c.name} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground w-32 sm:w-40 truncate" title={c.name}>
                      {c.name}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all"
                        style={{ width: `${Math.max(6, (c.count / maxCatCount) * 100)}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground tabular-nums w-8 text-right">
                      {c.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Insight card */}
      <Card className="bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-emerald-950/30 dark:to-amber-950/30 border-emerald-200 dark:border-emerald-900">
        <CardContent className="p-5 flex items-start gap-3">
          <Sparkles className="size-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold mb-1">¿Por qué crear contenido?</p>
            <p className="text-muted-foreground leading-relaxed">
              Dima funciona como <strong>el Google de Ecuador</strong>. Cada artículo que creas
              aparece en las búsquedas cuando alguien pregunta sobre ese tema, y el CTA al final
              lo lleva directo a buscar proveedores en Dima. Más contenido útil = más usuarios que
              encuentran proveedores a través de la plataforma.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
