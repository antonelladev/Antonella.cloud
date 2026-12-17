import { useEffect, useState } from 'react'
import { useContent, type Content } from '../lib/content'

type Repo = {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  fork: boolean
  pushed_at: string
}

function useGithubRepos(user: string | undefined) {
  const [repos, setRepos] = useState<Repo[]>([])
  useEffect(() => {
    if (!user) return
    fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list: Repo[]) => setRepos(list.filter((r) => !r.fork).slice(0, 6)))
      .catch(() => setRepos([]))
  }, [user])
  return repos
}

function Nav({ c }: { c: Content }) {
  const [open, setOpen] = useState(false)
  const links = [
    ['about', 'Sobre mí'],
    ['stack', 'Stack'],
    ['experience', 'Experiencia'],
    ['projects', 'Proyectos'],
    ['certificates', 'Certificados'],
    ['contact', 'Contacto'],
  ]
  return (
    <header className="nav">
      <a href="#top" className="nav__brand">
        <span className="accent">&gt;_</span> {c.profile.name.toLowerCase().replace(/\s+/g, '')}
      </a>
      <button className="nav__toggle" aria-label="Menú" onClick={() => setOpen(!open)}>
        {open ? '✕' : '☰'}
      </button>
      <nav className={open ? 'nav__links open' : 'nav__links'} onClick={() => setOpen(false)}>
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
        <a href={`mailto:${c.contact.email}`} className="btn btn--small">
          Hablemos
        </a>
      </nav>
    </header>
  )
}

function SectionTitle({ n, kicker, title }: { n: string; kicker: string; title: string }) {
  return (
    <div className="section__head">
      <span className="mono kicker">
        {n} · {kicker}
      </span>
      <h2>{title}</h2>
    </div>
  )
}

export default function Home() {
  const c = useContent()
  const repos = useGithubRepos(c?.seo.githubUser)

  useEffect(() => {
    if (!c) return
    document.title = c.seo.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', c.seo.description)
  }, [c])

  if (!c) {
    return (
      <div className="loading">
        <span className="mono accent">cargando…</span>
      </div>
    )
  }

  const { profile, about, skills, experience, education, projects, certificates, contact } = c
  const featured = projects.items.filter((p) => p.featured)
  const others = projects.items.filter((p) => !p.featured)

  return (
    <div id="top">
      <div className="bg-grid" aria-hidden />
      <Nav c={c} />

      <main>
        {/* HERO */}
        <section className="hero container">
          <div className="hero__text">
            {profile.available && (
              <span className="pill">
                <span className="dot" /> {profile.availableText}
              </span>
            )}
            <h1>
              Hola, soy <span className="gradient">{profile.name}</span>
            </h1>
            <p className="hero__role mono">{profile.role}</p>
            <p className="hero__tagline">{profile.tagline}</p>
            <div className="hero__cta">
              <a href="#projects" className="btn">
                Ver proyectos
              </a>
              <a href="#contact" className="btn btn--ghost">
                Contacto
              </a>
              {profile.cvUrl && (
                <a href={profile.cvUrl} className="btn btn--ghost" target="_blank" rel="noreferrer">
                  Descargar CV
                </a>
              )}
            </div>
          </div>
          <div className="hero__visual">
            <div className="avatar">
              {profile.avatarUrl && <img src={profile.avatarUrl} alt={profile.name} />}
            </div>
            <div className="terminal">
              <div className="terminal__bar">
                <i /> <i /> <i />
              </div>
              <pre className="mono">
                <span className="accent">antonella@dev</span> ~ % whoami{'\n'}
                {profile.fullName || profile.name}
                {'\n'}
                <span className="accent">antonella@dev</span> ~ % stack{'\n'}
                {profile.specialty}
                {'\n'}
                <span className="accent">antonella@dev</span> ~ % ubicacion{'\n'}
                {profile.location}
              </pre>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="section container">
          <SectionTitle n="01" kicker="Sobre mí" title={about.heading} />
          <div className="about">
            <div className="about__text">
              {about.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <dl className="about__facts card">
              <div>
                <dt>Ubicación</dt>
                <dd>{profile.location}</dd>
              </div>
              <div>
                <dt>Idiomas</dt>
                <dd>{profile.languages}</dd>
              </div>
              <div>
                <dt>Especialidad</dt>
                <dd>{profile.specialty}</dd>
              </div>
            </dl>
          </div>
          {about.stats.length > 0 && (
            <div className="stats">
              {about.stats.map((s, i) => (
                <div key={i} className="stat">
                  <strong className="gradient">{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* STACK */}
        <section id="stack" className="section container">
          <SectionTitle n="02" kicker="Stack" title="Tecnologías que uso" />
          <div className="skills">
            {skills.groups.map((g, i) => (
              <div key={i} className="card">
                <h3>{g.name}</h3>
                <ul className="tags">
                  {g.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience" className="section container">
          <SectionTitle n="03" kicker="Experiencia y formación" title="Dónde trabajo y dónde me formo" />
          <div className="timeline-grid">
            <div>
              <h3 className="mono subtle">Experiencia</h3>
              <ol className="timeline">
                {experience.items.map((e, i) => (
                  <li key={i}>
                    <span className="mono period">{e.period}</span>
                    <h4>{e.role}</h4>
                    <p className="subtle">
                      {e.company}
                      {e.type ? ` · ${e.type}` : ''}
                    </p>
                    <p>{e.description}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="mono subtle">Formación</h3>
              <ol className="timeline">
                {education.items.map((e, i) => (
                  <li key={i}>
                    <span className="mono period">{e.period}</span>
                    <h4>{e.degree}</h4>
                    <p className="subtle">{e.institution}</p>
                    <p>{e.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="section container">
          <SectionTitle n="04" kicker="Proyectos" title="Cosas que construí y de las que me enorgullezco" />
          <div className="projects">
            {featured.map((p, i) => (
              <article key={i} className="project card">
                {p.imageUrl && <img className="project__img" src={p.imageUrl} alt="" loading="lazy" />}
                <span className="mono kicker">{p.category}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <ul className="tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="project__links">
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noreferrer">
                      Ver sitio ↗
                    </a>
                  )}
                  {p.repoUrl && (
                    <a href={p.repoUrl} target="_blank" rel="noreferrer">
                      Código ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
          {others.length > 0 && (
            <ul className="project-list">
              {others.map((p, i) => (
                <li key={i}>
                  <a href={p.repoUrl || p.url || '#'} target="_blank" rel="noreferrer">
                    <span>
                      <strong>{p.title}</strong> <span className="subtle">— {p.description}</span>
                    </span>
                    <span className="mono subtle">{p.tags.join(' · ')} ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          {repos.length > 0 && (
            <>
              <h3 className="mono subtle repos__title">Actividad reciente en GitHub</h3>
              <div className="repos">
                {repos.map((r) => (
                  <a key={r.id} className="repo card" href={r.html_url} target="_blank" rel="noreferrer">
                    <strong>{r.name}</strong>
                    <p>{r.description || 'Sin descripción'}</p>
                    <span className="mono subtle">
                      {r.language ?? '—'} · ★ {r.stargazers_count}
                    </span>
                  </a>
                ))}
              </div>
            </>
          )}
          <a className="btn btn--ghost center" href={`https://github.com/${c.seo.githubUser}`} target="_blank" rel="noreferrer">
            Ver todo en GitHub ↗
          </a>
        </section>

        {/* CERTIFICATES */}
        <section id="certificates" className="section container">
          <SectionTitle n="05" kicker="Certificados" title="Aprendizaje respaldado" />
          <div className="certs">
            {certificates.items.map((ct, i) => {
              const inner = (
                <>
                  <span className="cert__icon mono">PDF</span>
                  <div>
                    <strong>{ct.title}</strong>
                    {ct.issuer && <p className="subtle">{ct.issuer}</p>}
                  </div>
                </>
              )
              return ct.url ? (
                <a key={i} className="cert card" href={ct.url} target="_blank" rel="noreferrer">
                  {inner}
                </a>
              ) : (
                <div key={i} className="cert card">
                  {inner}
                </div>
              )
            })}
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="section container contact">
          <SectionTitle n="06" kicker="Contacto" title={contact.heading} />
          <p className="contact__text">{contact.text}</p>
          <a className="btn btn--big" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <ul className="contact__links">
            {contact.links.map((l, i) => (
              <li key={i}>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="footer container">
        <span className="mono">
          <span className="accent">&gt;_</span> {profile.name}
        </span>
        <span className="subtle">
          © {new Date().getFullYear()} {profile.name}. Todos los derechos reservados.
        </span>
      </footer>
    </div>
  )
}
