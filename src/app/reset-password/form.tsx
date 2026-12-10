'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Loader2, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react'

const PRIMARY = '#00A886'
const PRIMARY_DARK = '#008A6F'

export default function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)

  // Sin token en la URL
  if (!token) {
    return (
      <div style={wrapperStyle}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <div style={{ ...iconCircle, background: '#FEE2E2' }}>
              <AlertCircle size={28} color="#DC2626" />
            </div>
          </div>
          <h1 style={titleStyle}>Enlace inválido</h1>
          <p style={subtitleStyle}>
            Este enlace de recuperación no es válido. Asegúrate de usar el enlace completo que te enviamos por email,
            incluyendo el parámetro <code style={codeStyle}>?token=...</code>.
          </p>
          <a href="/" style={linkStyle}>
            <ArrowLeft size={14} /> Volver al inicio
          </a>
        </div>
      </div>
    )
  }

  const validate = (): boolean => {
    if (password.length < 6) {
      setFieldError('La contraseña debe tener al menos 6 caracteres')
      return false
    }
    if (password !== confirm) {
      setFieldError('Las contraseñas no coinciden')
      return false
    }
    setFieldError(null)
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!validate()) return

    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(data?.error || 'No se pudo restablecer la contraseña. Intenta de nuevo.')
        return
      }
      setDone(true)
    } catch {
      setError('Error de red. Revisa tu conexión e intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div style={wrapperStyle}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <div style={{ ...iconCircle, background: '#DCFCE7' }}>
              <CheckCircle2 size={28} color={PRIMARY_DARK} />
            </div>
          </div>
          <h1 style={titleStyle}>¡Contraseña restablecida!</h1>
          <p style={subtitleStyle}>
            Ya puedes iniciar sesión con tu nueva contraseña.
          </p>
          <a href="/" style={primaryButtonStyle}>
            Ir a iniciar sesión
          </a>
        </div>
      </div>
    )
  }

  return (
    <div style={wrapperStyle}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <div style={{ ...iconCircle, background: `${PRIMARY}22` }}>
            <Lock size={26} color={PRIMARY_DARK} />
          </div>
        </div>
        <h1 style={titleStyle}>Restablecer contraseña</h1>
        <p style={subtitleStyle}>
          Elige una nueva contraseña para tu cuenta. Te recomendamos usar al menos 6 caracteres.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
          <div>
            <label htmlFor="password" style={labelStyle}>Nueva contraseña</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                autoFocus
                autoComplete="new-password"
                style={inputStyle}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                style={eyeStyle}
                tabIndex={-1}
                aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm" style={labelStyle}>Confirmar contraseña</label>
            <input
              id="confirm"
              type={showPwd ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repite la nueva contraseña"
              autoComplete="new-password"
              style={inputStyle}
              disabled={loading}
            />
          </div>

          {fieldError && (
            <div style={fieldErrorStyle}>{fieldError}</div>
          )}
          {error && (
            <div style={errorStyle}>{error}</div>
          )}

          <button
            type="submit"
            disabled={loading || password.length === 0 || confirm.length === 0}
            style={loading ? { ...primaryButtonStyle, opacity: 0.7 } : primaryButtonStyle}
          >
            {loading ? (
              <>
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Guardando…
              </>
            ) : (
              'Restablecer contraseña'
            )}
          </button>

          <a href="/" style={linkStyle}>
            <ArrowLeft size={14} /> Volver al inicio
          </a>
        </form>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

// ---------- Estilos ----------
const wrapperStyle: React.CSSProperties = {
  minHeight: '100vh',
  background: 'radial-gradient(circle at 30% 20%, #14233B 0%, #0B1120 60%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
}

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 420,
  background: 'white',
  borderRadius: 16,
  padding: '36px 28px',
  boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
}

const iconCircle: React.CSSProperties = {
  width: 56,
  height: 56,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const titleStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 700,
  color: '#0f172a',
  margin: '0 0 8px',
  textAlign: 'center',
}

const subtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  textAlign: 'center',
  lineHeight: 1.55,
  margin: '0 0 16px',
}

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#334155',
  display: 'block',
  marginBottom: 6,
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 42,
  padding: '0 38px 0 12px',
  borderRadius: 8,
  border: '1px solid #CBD5E1',
  fontSize: 14,
  color: '#0f172a',
  background: '#F8FAFC',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s, box-shadow 0.15s',
}

const eyeStyle: React.CSSProperties = {
  position: 'absolute',
  right: 8,
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: 8,
  color: '#64748B',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const primaryButtonStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  background: PRIMARY,
  color: 'white',
  border: 'none',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  textDecoration: 'none',
  transition: 'background 0.15s',
}

const linkStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  fontSize: 13,
  color: '#64748B',
  textDecoration: 'none',
  marginTop: 8,
  fontWeight: 500,
}

const errorStyle: React.CSSProperties = {
  background: '#FEE2E2',
  color: '#991B1B',
  fontSize: 13,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid #FCA5A5',
  textAlign: 'center',
}

const fieldErrorStyle: React.CSSProperties = {
  color: '#DC2626',
  fontSize: 12,
  fontWeight: 500,
  textAlign: 'center',
}

const codeStyle: React.CSSProperties = {
  background: '#F1F5F9',
  padding: '2px 6px',
  borderRadius: 4,
  fontSize: 12,
  fontFamily: 'monospace',
  color: '#0f172a',
}
