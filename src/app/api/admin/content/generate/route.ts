import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/security/auth'
import ZAI from 'z-ai-web-dev-sdk'

type GenType = 'article' | 'post' | 'script' | 'newsletter'

interface GenerateBody {
  type?: GenType
  topic: string
  category?: string
  ctaText?: string
  tone?: string
}

// ---------- Prompt builders ----------

function buildArticlePrompt(b: GenerateBody): string {
  const tone = b.tone || 'Casual'
  const cta = b.ctaText || 'Dima lo encuentra por ti'
  return `Eres un redactor experto en contenido útil para el público ecuatoriano. Escribe en español neutro latinoamericano (puedes usar modismos ligeros de Ecuador), tono ${tone}. NO uses markdown de imágenes ni títulos prefijados con "#"; en su lugar usa etiquetas HTML <h2>, <p>, <ul>, <li>, <strong>, <blockquote>.

Tema: "${b.topic}".
${b.category ? `Categoría: ${b.category}.` : ''}

Escribe un artículo útil de entre 500 y 800 palabras con esta estructura:
1. Título atractivo (escríbelo solo, sin "Título:" delante).
2. Introducción (2-3 líneas) que enganche.
3. 3 a 5 secciones con subtítulos en <h2> y contenido en <p>.
4. Al menos una lista <ul> con 3-5 ítems accionables.
5. Cierre breve que invite a actuar.

Responde EXCLUSIVAMENTE con un JSON válido con esta forma exacta:
{
  "title": "Título del artículo",
  "excerpt": "Resumen de máximo 140 caracteres para tarjetas de búsqueda",
  "content": "Contenido HTML completo del artículo (con etiquetas <h2>, <p>, <ul>, <li>)",
  "ctaText": "${cta}",
  "ctaUrl": "/dima?q=${encodeURIComponent(b.topic)}"
}`
}

function buildPostPrompt(b: GenerateBody): string {
  const tone = b.tone || 'Casual'
  return `Eres copywriter de redes sociales para el público ecuatoriano. Tono ${tone}. Crea 3 líneas para Instagram/Facebook sobre el tema "${b.topic}".
${b.category ? `Categoría: ${b.category}.` : ''}

Responde EXCLUSIVAMENTE con un JSON válido:
{
  "title": "Título corto (4-6 palabras) para identificar el post",
  "excerpt": "Una de las 3 líneas, la más fuerte, para mostrar en tarjeta",
  "content": "Línea 1\\nLínea 2\\nLínea 3\\n\\n#Ecuador #DimarClub",
  "ctaText": "${b.ctaText || 'Encuéntralo en Dima'}",
  "ctaUrl": "/dima?q=${encodeURIComponent(b.topic)}"
}`
}

function buildScriptPrompt(b: GenerateBody): string {
  const tone = b.tone || 'Motivacional'
  return `Eres guionista de TikTok (30-60 segundos) para el público ecuatoriano. Tono ${tone}. Tema: "${b.topic}".
${b.category ? `Categoría: ${b.category}.` : ''}

Estructura: gancho en los primeros 3 segundos, desarrollo del valor, y CTA al final.

Responde EXCLUSIVAMENTE con un JSON válido:
{
  "title": "Título del guion (4-7 palabras)",
  "excerpt": "El gancho (primera frase) que se mostrará en tarjeta",
  "content": "[Gancho]\\n...desarrollo...\\n[CTA final]\\n\\nDuración: ~45s",
  "ctaText": "${b.ctaText || 'Busca en Dima lo que necesites'}",
  "ctaUrl": "/dima?q=${encodeURIComponent(b.topic)}"
}`
}

function buildNewsletterPrompt(b: GenerateBody): string {
  const tone = b.tone || 'Profesional'
  return `Eres redactor de newsletters semanales para la comunidad DimarClub (Ec). Tono ${tone}. Tema de la semana: "${b.topic}".
${b.category ? `Categoría: ${b.category}.` : ''}

Escribe un email con asunto, saludo, 3 tips accionables numerados, y un CTA final a Dima.

Responde EXCLUSIVAMENTE con un JSON válido:
{
  "title": "Asunto del email (máx 60 caracteres)",
  "excerpt": "Preview text (máx 100 caracteres)",
  "content": "Hola [Nombre],\\n\\nEsta semana en DimarClub: <tema>.\\n\\n1. Tip 1\\n2. Tip 2\\n3. Tip 3\\n\\n[CTA final]\\n\\nSaludos,\\nEl equipo de DimarClub",
  "ctaText": "${b.ctaText || 'Abre Dima y encuentra lo que buscas'}",
  "ctaUrl": "/dima?q=${encodeURIComponent(b.topic)}"
}`
}

function fallback(type: GenType, b: GenerateBody): any {
  const topic = b.topic
  const ctaText = b.ctaText || 'Dima lo encuentra por ti'
  const ctaUrl = `/dima?q=${encodeURIComponent(topic)}`
  if (type === 'article') {
    return {
      title: topic,
      excerpt: `Guía rápida sobre ${topic}.`,
      content: `<h2>${topic}</h2><p>Contenido de ejemplo sobre ${topic}. Edita este contenido para personalizarlo.</p>`,
      ctaText,
      ctaUrl,
    }
  }
  if (type === 'post') {
    return {
      title: topic,
      excerpt: `Descubre ${topic} hoy mismo.`,
      content: `Línea 1\nLínea 2\nLínea 3\n\n#Ecuador #DimarClub`,
      ctaText,
      ctaUrl,
    }
  }
  if (type === 'script') {
    return {
      title: topic,
      excerpt: `Gancho sobre ${topic}`,
      content: `[Gancho]\nDesarrollo\nCTA final\n\nDuración ~45s`,
      ctaText,
      ctaUrl,
    }
  }
  return {
    title: `Newsletter: ${topic}`,
    excerpt: `Tips sobre ${topic}`,
    content: `Hola [Nombre],\n\nEsta semana: ${topic}.\n\n1. Tip 1\n2. Tip 2\n3. Tip 3\n\nCTA final\n\nSaludos,\nEl equipo de DimarClub`,
    ctaText,
    ctaUrl,
  }
}

// POST /api/admin/content/generate — genera contenido con IA (admin)
export async function POST(req: NextRequest) {
  const user = await requireRole('ADMIN')
  if (user instanceof NextResponse) return user

  try {
    const body = (await req.json().catch(() => ({}))) as GenerateBody
    const type: GenType = (body.type as GenType) || 'article'
    const topic = (body.topic || '').trim()

    if (!topic || topic.length < 3) {
      return NextResponse.json(
        { ok: false, error: 'Indica un tema (mínimo 3 caracteres)' },
        { status: 400 }
      )
    }

    const builders: Record<GenType, (b: GenerateBody) => string> = {
      article: buildArticlePrompt,
      post: buildPostPrompt,
      script: buildScriptPrompt,
      newsletter: buildNewsletterPrompt,
    }
    const prompt = builders[type]({ ...body, topic })

    try {
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'assistant',
            content:
              'Eres un asistente de redacción para DimarClub, la plataforma que funciona como "el Google de Ecuador" conectando usuarios con proveedores. Respondes SIEMPRE con JSON válido, sin texto adicional fuera del JSON.',
          },
          { role: 'user', content: prompt },
        ],
        thinking: { type: 'disabled' },
      })
      const raw = completion.choices?.[0]?.message?.content || ''
      const jsonMatch = raw.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0])
          if (parsed && parsed.title && parsed.content) {
            // Asegura ctaText/ctaUrl
            const generated = {
              title: String(parsed.title).slice(0, 200),
              content: String(parsed.content),
              excerpt: parsed.excerpt ? String(parsed.excerpt).slice(0, 280) : '',
              ctaText: parsed.ctaText || body.ctaText || 'Dima lo encuentra por ti',
              ctaUrl: parsed.ctaUrl || `/dima?q=${encodeURIComponent(topic)}`,
            }
            return NextResponse.json({ ok: true, generated })
          }
        } catch {
          // continuar a fallback
        }
      }
      // Si no se pudo parsear el JSON, usamos el raw como contenido
      const generated = {
        title: topic.slice(0, 200),
        content: raw || '',
        excerpt: raw.slice(0, 280) || '',
        ctaText: body.ctaText || 'Dima lo encuentra por ti',
        ctaUrl: `/dima?q=${encodeURIComponent(topic)}`,
      }
      return NextResponse.json({ ok: true, generated })
    } catch (e: any) {
      console.error('[admin/content/generate] AI error:', e?.message || e)
      // Si la IA falla, devolvemos un fallback estructurado para que la UI no se rompa
      return NextResponse.json(
        { ok: true, generated: fallback(type, { ...body, topic }) },
        { status: 200 }
      )
    }
  } catch (e: any) {
    console.error('[admin/content/generate] error:', e?.message || e)
    return NextResponse.json(
      { ok: false, error: 'Error generando contenido' },
      { status: 500 }
    )
  }
}
