-- Site content: one row per section, edited from the admin panel.

-- Who may edit. Rows are added by the owner from the CLI, never by the app.
create table public.admins (
  user_id text primary key references auth."user"(id) on delete cascade
);
alter table public.admins enable row level security;
create policy "admins_see_self" on public.admins for select
  to authenticated using (user_id = (select auth.uid()));
grant select on public.admins to authenticated;

-- Public portfolio content, readable by everyone, writable only by admins.
create table public.site_content (
  section    text primary key check (section ~ '^[a-z][a-z0-9_]{0,40}$'),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

create policy "content_public_read" on public.site_content for select
  to anon, authenticated using (true);
create policy "content_admin_insert" on public.site_content for insert
  to authenticated with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "content_admin_update" on public.site_content for update
  to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "content_admin_delete" on public.site_content for delete
  to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

-- Initial content, taken from the GitHub profile and the current portfolio.
insert into public.site_content (section, data) values
  ('profile', $json${"name":"Antonella Dev","fullName":"Linda Rodríguez Languidey","role":"Desarrolladora de Software Full-stack","tagline":"Transformo ideas en productos digitales funcionales, con Python, C++ y la web.","location":"Santa Cruz de la Sierra, Bolivia","languages":"Español / Inglés","specialty":"Full-stack — Python / Django y JavaScript","avatarUrl":"https://github.com/antonelladev.png","cvUrl":"","available":true,"availableText":"Disponible para proyectos y oportunidades"}$json$::jsonb),
  ('about', $json${"heading":"Transformo ideas en productos digitales funcionales.","paragraphs":["Estudio Ingeniería en Sistemas Informáticos y trabajo como Asistente de Proyecto en Kleur Digital, coordinando tareas técnicas y de diseño para clientes reales.","Python y C++ son los lenguajes con los que más experiencia tengo y en los que he desarrollado la mayor parte de mis proyectos. Además, utilizo HTML, CSS y JavaScript para crear sitios web modernos, responsivos y funcionales."],"stats":[{"value":"35+","label":"Repositorios en GitHub"},{"value":"7","label":"Certificaciones"},{"value":"2","label":"Idiomas"}]}$json$::jsonb),
  ('skills', $json${"groups":[{"name":"Lenguajes","items":["Python","C++","JavaScript","TypeScript","Ruby","SQL"]},{"name":"Frontend","items":["React","HTML5","CSS3","Vite","Figma"]},{"name":"Backend y datos","items":["Django","Prisma","MySQL","MongoDB"]},{"name":"Infraestructura","items":["Linux","Docker","Shell","Git","AWS Amplify"]}]}$json$::jsonb),
  ('experience', $json${"items":[{"role":"Asistente de Proyecto","company":"Kleur Digital","type":"Jornada parcial · Presencial","period":"Nov 2025 — Actualidad","description":"Apoyo en la gestión y ejecución de proyectos digitales, coordinando tareas técnicas y de diseño para clientes, con foco en cumplimiento de plazos y calidad de entrega."}]}$json$::jsonb),
  ('education', $json${"items":[{"degree":"Ingeniería en Sistemas Informáticos","institution":"Universidad del Valle (BO)","period":"Feb 2026 — Actualidad","description":"Enfocada en desarrollo de software, automatización de procesos y gestión eficiente de la información."}]}$json$::jsonb),
  ('projects', $json${"items":[{"title":"Personal Blog","category":"Web app","description":"Blog personal full-stack con editor de publicaciones y base de datos.","tags":["TypeScript","Vite","Prisma"],"url":"","repoUrl":"https://github.com/antonelladev/personal-blog","imageUrl":"","featured":true},{"title":"Radio Cloud","category":"Infraestructura","description":"Servidor de radio en la nube contenerizado y automatizado con scripts.","tags":["Docker","Linux","Shell"],"url":"","repoUrl":"https://github.com/antonelladev/radio-cloud","imageUrl":"","featured":true},{"title":"Stockly","category":"Aplicación","description":"Gestión de inventario y stock para pequeños negocios.","tags":["Python","Django"],"url":"","repoUrl":"https://github.com/antonelladev/Stockly","imageUrl":"","featured":true},{"title":"Unika Web","category":"Cliente real","description":"Sitio corporativo para un cliente real, diseñado y maquetado de punta a punta.","tags":["WordPress","Elementor","CSS"],"url":"","repoUrl":"https://github.com/antonelladev/unika-web","imageUrl":"","featured":true},{"title":"Le Petit Bon Appétit","category":"Proyecto universitario","description":"Sitio web para un restaurante, responsivo y con menú interactivo.","tags":["HTML","CSS","JavaScript"],"url":"","repoUrl":"https://github.com/antonelladev/le-petit-bon-appetit","imageUrl":"","featured":true},{"title":"Virtual Memory File System","category":"Sistemas","description":"Simulación de un sistema de archivos con memoria virtual.","tags":["C++"],"url":"","repoUrl":"https://github.com/antonelladev/virtual-memory-file-system","imageUrl":"","featured":false},{"title":"Motor de Gravedad 2D","category":"Simulación","description":"Motor de física con gravedad y simulación de partículas en 2D.","tags":["C++"],"url":"","repoUrl":"https://github.com/antonelladev/Motor-de-Gravedad-y-Simulaci-n-de-Part-culas-2D","imageUrl":"","featured":false},{"title":"Juegos clásicos","category":"Serie semanal","description":"Space Invaders, Snake y Pacman reconstruidos para practicar lógica y estructuras de datos.","tags":["C++","Lógica"],"url":"","repoUrl":"https://github.com/antonelladev?tab=repositories","imageUrl":"","featured":false}]}$json$::jsonb),
  ('certificates', $json${"items":[{"title":"C++ Essentials","issuer":"Cisco Networking Academy","url":""},{"title":"Introducción a Python","issuer":"","url":""},{"title":"Python","issuer":"","url":""},{"title":"Lógica de Programación","issuer":"LatinCode","url":""},{"title":"Lógica de Programación","issuer":"Universidad del Valle","url":""},{"title":"Programación C/C++ ESP32","issuer":"","url":""},{"title":"Python y Django","issuer":"","url":""}]}$json$::jsonb),
  ('contact', $json${"heading":"Construyamos algo juntos.","text":"Ya sea una idea, una oportunidad laboral o solo para saludar, mi bandeja de entrada está abierta.","email":"linda@antonella.dev","links":[{"label":"GitHub","url":"https://github.com/antonelladev"},{"label":"LinkedIn","url":"https://www.linkedin.com/in/linda-rodriguez-languidey"},{"label":"Behance","url":"https://www.behance.net/antonelladev"},{"label":"Figma","url":"https://www.figma.com/@antonella_dev"}]}$json$::jsonb),
  ('seo', $json${"title":"Antonella Dev · Desarrolladora de Software","description":"Portafolio de Antonella Dev: desarrolladora full-stack en Python, Django, C++ y JavaScript. Santa Cruz de la Sierra, Bolivia.","githubUser":"antonelladev"}$json$::jsonb);
