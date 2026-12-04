import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, Eye } from 'lucide-react'
import { db } from '@/lib/db'

// ---------- Helpers ----------

function shortDate(s?: string | Date | null): string {
  if (!s) return ''
  const d = typeof s === 'string' ? new Date(s) : s
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('es-EC', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatViews(n: number): string {
  if (!n) return '0'
  if (n < 1000) return String(n)
  return `${(n / 1000).toFixed(1)}k`
}

// ---------- Metadata (SEO) ----------
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await db.contentArticle.findUnique({
    where: { slug },
    select: {
      title: true,
      excerpt: true,
      metaTitle: true,
      metaDescription: true,
      imageUrl: true,
      category: true,
    },
  })
  if (!article) {
    return { title: 'Artículo no encontrado · Dima' }
  }
  const title = article.metaTitle || `${article.title} · Dima`
  const description = article.metaDescription || article.excerpt || article.title
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      images: article.imageUrl ? [{ url: article.imageUrl }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: article.imageUrl ? [article.imageUrl] : [],
    },
  }
}

// ---------- Página pública del artículo ----------
// Server Component: obtiene el artículo por slug desde la DB (sin pasar
// por la API REST) para render más rápido y mejor SEO.
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await db.contentArticle.findUnique({ where: { slug } })

  if (!article || article.status !== 'PUBLISHED') {
    notFound()
  }

  // Incrementar views en background (sin bloquear el render)
  db.contentArticle
    .update({ where: { id: article.id }, data: { views: { increment: 1 } } })
    .catch(() => {})

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {/* Botón volver a Dima */}
        <Link
          href="/?module=dima"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300 hover:underline mb-6"
        >
          <ArrowLeft size={16} /> Volver a Dima
        </Link>

        {/* Categoría */}
        {article.category && (
          <div className="mb-3">
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              {article.category}
            </span>
          </div>
        )}

        {/* Título */}
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3 leading-tight">
          {article.title}
        </h1>

        {/* Excerpt */}
        {article.excerpt && (
          <p className="text-lg text-muted-foreground mb-4 leading-relaxed">
            {article.excerpt}
          </p>
        )}

        {/* Meta */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={14} />
            {shortDate(article.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye size={14} />
            {formatViews(article.views)} vistas
          </span>
        </div>

        {/* Imagen */}
        {article.imageUrl && (
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full rounded-xl object-cover mb-8 max-h-96"
          />
        )}

        {/* Contenido (HTML básico) */}
        <article
          className="prose prose-emerald dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-3 prose-p:leading-relaxed prose-p:text-foreground prose-a:text-emerald-700 dark:prose-a:text-emerald-300 prose-ul:my-4 prose-li:my-1 prose-blockquote:border-l-emerald-500 prose-blockquote:text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Separador */}
        <div className="my-10 border-t" />

        {/* CTA al final: redirige al usuario a buscar proveedores en Dima */}
        {article.ctaText && (
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-emerald-950/30 dark:to-amber-950/30 border border-emerald-200 dark:border-emerald-900 p-6 sm:p-8 text-center">
            <p className="text-base sm:text-lg font-semibold text-foreground mb-4 leading-snug">
              {article.ctaText}
            </p>
            <a
              href={article.ctaUrl || '/?module=dima'}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <ArrowRight size={18} />
              Buscar en Dima
            </a>
          </div>
        )}

        {/* Footer del artículo */}
        <div className="mt-10 text-center text-sm text-muted-foreground">
          <p>
            Dima · El Google de Ecuador que conecta usuarios con proveedores
          </p>
          <p className="mt-1">
            <Link href="/?module=dima" className="text-emerald-700 dark:text-emerald-300 hover:underline">
              Volver a buscar en Dima
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
