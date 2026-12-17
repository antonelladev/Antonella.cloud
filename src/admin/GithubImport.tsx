import { useState } from 'react'

type Repo = { id: number; name: string; description: string | null; html_url: string; homepage: string | null; language: string | null; topics?: string[]; fork: boolean }
type Project = { title: string; category: string; description: string; tags: string[]; url: string; repoUrl: string; imageUrl: string; featured: boolean }

export function GithubImport({ user, existing, onAdd }: { user: string; existing: string[]; onAdd: (p: Project[]) => void }) {
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const [err, setErr] = useState('')

  async function load() {
    setErr('')
    const r = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`)
    if (!r.ok) return setErr('No se pudo leer GitHub. Intentá más tarde.')
    const list: Repo[] = await r.json()
    setRepos(list.filter((x) => !x.fork && !existing.includes(x.html_url)))
  }

  function add() {
    const items = (repos ?? [])
      .filter((r) => picked.has(r.id))
      .map<Project>((r) => ({
        title: r.name.replace(/[-_]/g, ' '),
        category: 'Repositorio',
        description: r.description ?? '',
        tags: [r.language, ...(r.topics ?? [])].filter(Boolean) as string[],
        url: r.homepage ?? '',
        repoUrl: r.html_url,
        imageUrl: '',
        featured: false,
      }))
    onAdd(items)
    setRepos(null)
    setPicked(new Set())
  }

  if (!repos)
    return (
      <div className="gh-import card">
        <span>Importá proyectos directamente desde tus repositorios de GitHub (@{user}).</span>
        <button className="btn btn--ghost btn--small" onClick={load}>
          Importar desde GitHub
        </button>
        {err && <p className="notice">{err}</p>}
      </div>
    )

  return (
    <div className="gh-import card">
      <strong>Elegí los repositorios a agregar</strong>
      <ul className="gh-list">
        {repos.map((r) => (
          <li key={r.id}>
            <label>
              <input
                type="checkbox"
                checked={picked.has(r.id)}
                onChange={(e) => {
                  const s = new Set(picked)
                  if (e.target.checked) s.add(r.id)
                  else s.delete(r.id)
                  setPicked(s)
                }}
              />
              <span>
                <strong>{r.name}</strong> <span className="subtle">{r.language ?? ''}</span>
                <br />
                <small className="subtle">{r.description ?? 'Sin descripción'}</small>
              </span>
            </label>
          </li>
        ))}
        {repos.length === 0 && <li className="subtle">Todos tus repositorios ya están en la lista.</li>}
      </ul>
      <div className="row">
        <button className="btn btn--small" disabled={!picked.size} onClick={add}>
          Agregar {picked.size || ''}
        </button>
        <button className="btn btn--ghost btn--small" onClick={() => setRepos(null)}>
          Cancelar
        </button>
      </div>
    </div>
  )
}
