import { useState, type FormEvent } from 'react'
import { backend } from '../lib/backend'

export default function ResetPassword() {
  const token = new URLSearchParams(location.search).get('token') ?? ''
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (pw !== pw2) return setMsg('Las contraseñas no coinciden.')
    if (pw.length < 10) return setMsg('Usá al menos 10 caracteres.')
    const { error } = await backend().auth.resetPassword({ token, newPassword: pw })
    if (error) return setMsg('El enlace venció o ya se usó. Pedí uno nuevo desde el panel.')
    setDone(true)
  }

  return (
    <div className="auth">
      <form className="auth__card card" onSubmit={submit}>
        <span className="mono accent">&gt;_ admin</span>
        <h1>Nueva contraseña</h1>
        {done ? (
          <>
            <p>Listo. Ya podés entrar con tu nueva contraseña.</p>
            <a className="btn" href="/admin">
              Ir al panel
            </a>
          </>
        ) : !token ? (
          <p className="notice">Falta el enlace de recuperación. Abrí el enlace que te llegó por correo.</p>
        ) : (
          <>
            <label className="field">
              <span>Contraseña nueva</span>
              <input type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
            </label>
            <label className="field">
              <span>Repetir contraseña</span>
              <input type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} />
            </label>
            {msg && <p className="notice">{msg}</p>}
            <button className="btn">Guardar contraseña</button>
          </>
        )}
      </form>
    </div>
  )
}
