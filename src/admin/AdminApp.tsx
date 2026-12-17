import { useEffect, useState, type FormEvent } from 'react'
import { backend, backendConfigured } from '../lib/backend'
import { fetchContent, saveSection, type Content, type SectionKey } from '../lib/content'
import { schema } from './schema'
import { FieldEditor } from './FieldEditor'
import { GithubImport } from './GithubImport'

type User = { id: string; email: string; name?: string }

const errorText = (code?: string) =>
  ({
    INVALID_EMAIL_OR_PASSWORD: 'Correo o contraseña incorrectos.',
    over_request_rate_limit: 'Demasiados intentos. Esperá un minuto.',
  })[code ?? ''] ?? 'No se pudo completar. Intentá de nuevo.'

function Login({ onSignedIn }: { onSignedIn: (u: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const { data, error } = await backend().auth.signIn.email({ email, password })
    setBusy(false)
    if (error) return setMsg(errorText(error.code))
    if (data?.user) onSignedIn(data.user as User)
  }

  async function forgot() {
    if (!email) return setMsg('Escribí tu correo primero.')
    setBusy(true)
    const { error } = await backend().auth.requestPasswordReset({ email, redirectTo: `${location.origin}/admin/reset` })
    setBusy(false)
    if (error) {
      console.error('requestPasswordReset', error)
      return setMsg(`${errorText(error.code)} (${error.code ?? 'error'})`)
    }
    setMsg('Si el correo está registrado, te llegará un enlace en unos minutos (revisá también Spam). Solo se envía uno por minuto.')
  }

  return (
    <div className="auth">
      <form className="auth__card card" onSubmit={submit}>
        <span className="mono accent">&gt;_ admin</span>
        <h1>Panel de administración</h1>
        <label className="field">
          <span>Correo</span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {msg && <p className="notice">{msg}</p>}
        <button className="btn" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
        <button type="button" className="link" onClick={forgot} disabled={busy}>
          Olvidé mi contraseña / crear contraseña
        </button>
        <a className="link" href="/">
          ← Volver al sitio
        </a>
      </form>
    </div>
  )
}

export function Editor({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [content, setContent] = useState<Content | null>(null)
  const [active, setActive] = useState<SectionKey>('profile')
  const [dirty, setDirty] = useState<Set<SectionKey>>(new Set())
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchContent().then(setContent)
  }, [])

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.size) e.preventDefault()
    }
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])

  if (!content) return <div className="loading mono">cargando contenido…</div>

  const section = schema.find((s) => s.key === active)!
  const data = content[active] as Record<string, unknown>

  function update(key: string, value: unknown) {
    setContent((c) => (c ? { ...c, [active]: { ...(c[active] as object), [key]: value } } : c))
    setDirty((d) => new Set(d).add(active))
    setStatus('')
  }

  async function save() {
    if (!content) return
    setSaving(true)
    const keys = [...dirty]
    for (const k of keys) {
      const err = await saveSection(k, content[k])
      if (err) {
        setSaving(false)
        setStatus(`No se pudo guardar “${schema.find((s) => s.key === k)?.title}”: ${err.message}`)
        return
      }
    }
    setDirty(new Set())
    setSaving(false)
    setStatus('Cambios guardados y publicados ✓')
  }

  return (
    <div className="admin">
      <aside className="admin__side">
        <div className="mono accent admin__brand">&gt;_ admin</div>
        <nav>
          {schema.map((s) => (
            <button key={s.key} className={s.key === active ? 'active' : ''} onClick={() => setActive(s.key)}>
              {s.title}
              {dirty.has(s.key) && <span className="dot dot--warn" title="Sin guardar" />}
            </button>
          ))}
        </nav>
        <div className="admin__user">
          <small className="subtle">{user.email}</small>
          <a href="/" target="_blank" rel="noreferrer" className="link">
            Ver sitio ↗
          </a>
          <button className="link" onClick={onSignOut}>
            Cerrar sesión
          </button>
        </div>
      </aside>
      <main className="admin__main">
        <header className="admin__head">
          <div>
            <h1>{section.title}</h1>
            <p className="subtle">{section.description}</p>
          </div>
          <button className="btn" onClick={save} disabled={saving || dirty.size === 0}>
            {saving ? 'Guardando…' : dirty.size ? `Guardar cambios (${dirty.size})` : 'Guardado'}
          </button>
        </header>
        {status && <p className="notice">{status}</p>}
        {active === 'projects' && (
          <GithubImport
            user={content.seo.githubUser}
            existing={content.projects.items.map((p) => p.repoUrl)}
            onAdd={(items) => update('items', [...content.projects.items, ...items])}
          />
        )}
        <div className="admin__form">
          {section.fields.map((f) => (
            <FieldEditor key={`${active}-${f.key}`} field={f} value={data[f.key]} onChange={(v) => update(f.key, v)} />
          ))}
        </div>
      </main>
    </div>
  )
}

export default function AdminApp() {
  const [state, setState] = useState<'checking' | 'signedOut' | 'notAdmin' | 'ready'>('checking')
  const [user, setUser] = useState<User | null>(null)

  async function checkAdmin(u: User | null) {
    if (!u) return setState('signedOut')
    setUser(u)
    const { data } = await backend().from('admins').select('user_id').eq('user_id', u.id)
    setState(data && data.length ? 'ready' : 'notAdmin')
  }

  useEffect(() => {
    document.title = 'Admin · Antonella Dev'
    if (!backendConfigured) return setState('signedOut')
    backend()
      .auth.getSession()
      .then(({ data }) => checkAdmin((data?.session?.user as User) ?? null))
  }, [])

  async function signOut() {
    await backend().auth.signOut()
    setUser(null)
    setState('signedOut')
  }

  // Dev-only: preview the editor with the bundled content when no backend runs.
  if (!backendConfigured && import.meta.env.DEV && location.search.includes('demo'))
    return <Editor user={{ id: 'demo', email: 'demo@local' }} onSignOut={() => location.assign('/')} />
  if (!backendConfigured)
    return (
      <div className="auth">
        <div className="auth__card card">
          <h1>Backend no configurado</h1>
          <p className="subtle">Iniciá el proyecto con “aws amplifygen3 local run” o publicalo en Amplify.</p>
        </div>
      </div>
    )
  if (state === 'checking') return <div className="loading mono">verificando sesión…</div>
  if (state === 'signedOut') return <Login onSignedIn={checkAdmin} />
  if (state === 'notAdmin')
    return (
      <div className="auth">
        <div className="auth__card card">
          <h1>Sin permisos</h1>
          <p className="subtle">La cuenta {user?.email} no es administradora de este sitio.</p>
          <button className="btn" onClick={signOut}>
            Cerrar sesión
          </button>
        </div>
      </div>
    )
  return <Editor user={user!} onSignOut={signOut} />
}
