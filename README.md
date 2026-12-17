<div align="center">

# antonella.cloud

**Portafolio profesional con panel de administración propio**

[![Sitio](https://img.shields.io/badge/Sitio-antonella.cloud-7c3aed?style=for-the-badge&logo=googlechrome&logoColor=white)](https://antonella.cloud)
![React](https://img.shields.io/badge/React-19-black?style=for-the-badge&logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-black?style=for-the-badge&logo=typescript&logoColor=3178c6)
![Vite](https://img.shields.io/badge/Vite-black?style=for-the-badge&logo=vite&logoColor=a78bfa)
![AWS Amplify](https://img.shields.io/badge/AWS%20Amplify-black?style=for-the-badge&logo=awsamplify&logoColor=ff9900)
![Cloudflare](https://img.shields.io/badge/Cloudflare%20DNS-black?style=for-the-badge&logo=cloudflare&logoColor=f38020)

</div>

---

## Descripción

Sitio personal de **Antonella Dev**, desarrolladora de software full-stack, publicado en **[antonella.cloud](https://antonella.cloud)**.

El proyecto tiene dos partes:

- **Sitio público:** presenta el perfil profesional, el stack tecnológico, la experiencia, la formación, los proyectos, los certificados y los datos de contacto. Además muestra en vivo la actividad reciente de GitHub.
- **Panel de administración (`/admin`):** permite editar **todo** el contenido del sitio desde el navegador, sin tocar código ni volver a desplegar. Los cambios se publican al guardar.

<p align="center">
  <img src="docs/panel.png" alt="Panel de administración" width="80%">
</p>

## Funcionalidades

| Sitio público | Panel de administración |
|---|---|
| Portada con foto, rol y disponibilidad | Acceso con correo y contraseña (registro público desactivado) |
| Sobre mí con cifras destacadas | Editor por secciones: perfil, sobre mí, tecnologías, experiencia, formación, proyectos, certificados, contacto y SEO |
| Stack agrupado por categoría | Listas editables: agregar, quitar y reordenar elementos |
| Línea de tiempo de experiencia y formación | **Importación de proyectos desde GitHub** |
| Proyectos destacados y lista secundaria | Indicador de cambios sin guardar |
| Actividad reciente de GitHub (API pública) | Recuperación y creación de contraseña por correo |
| Certificados y contacto | Publicación instantánea al guardar |
| Diseño oscuro, responsivo y accesible | |

## Arquitectura

```mermaid
flowchart LR
    V[Visitante] -->|HTTPS| CF[Cloudflare DNS<br/>antonella.cloud]
    CF --> AMP[AWS Amplify Hosting<br/>sitio React + Vite]
    AMP -->|lectura pública| API[Amplify Backend<br/>Data API]
    ADM[Administradora /admin] -->|sesión autenticada| AUTH[Amplify Auth]
    AUTH --> API
    API --> PG[(PostgreSQL<br/>con Row Level Security)]
    AMP -.->|actividad reciente| GH[GitHub API]
```

- **Frontend:** single-page app en React 19 + TypeScript, compilada con Vite y servida por AWS Amplify Hosting con HTTPS gestionado.
- **Backend:** AWS Amplify Gen 3, con PostgreSQL administrado, autenticación por correo y contraseña, y una Data API compatible con PostgREST.
- **DNS:** el dominio está en Cloudflare, con registros en modo *DNS only* que apuntan a Amplify, el cual emite y renueva el certificado TLS.

## Modelo de datos y seguridad

El contenido se guarda en la tabla `site_content`, con una fila JSON por sección, para que cualquier texto del sitio sea editable sin cambiar el esquema.

| Tabla | Lectura | Escritura |
|---|---|---|
| `site_content` | Pública (visitantes y usuarios) | Solo administradoras |
| `admins` | Cada usuaria ve únicamente su propia fila | Solo desde la CLI, nunca desde la app |

- **Row Level Security** activado en todas las tablas, con políticas explícitas por operación ([`migrations/`](migrations)).
- **Registro público desactivado** (`disableSignUp`): solo existen las cuentas creadas por la propietaria.
- **Sin secretos en el código:** el navegador solo recibe la URL del backend y la clave publicable, que están pensadas para ser públicas. Los permisos reales los imponen las políticas de la base de datos.
- **Contenido de respaldo:** si el backend no responde, el sitio muestra el contenido incluido en [`src/content/defaults.json`](src/content/defaults.json).

## Estructura del proyecto

```
├── amplify.jsonc              # Configuración de Amplify: build, SPA fallback y auth
├── migrations/                # Esquema SQL, políticas RLS y contenido inicial
├── public/                    # Archivos estáticos (favicon)
└── src/
    ├── pages/Home.tsx         # Sitio público
    ├── admin/
    │   ├── AdminApp.tsx       # Login, verificación de permisos y editor
    │   ├── FieldEditor.tsx    # Editor de campos genérico (texto, listas, objetos)
    │   ├── GithubImport.tsx   # Importación de repositorios desde GitHub
    │   ├── ResetPassword.tsx  # Creación y recuperación de contraseña
    │   └── schema.ts          # Definición de las secciones editables
    ├── lib/
    │   ├── backend.ts         # Cliente de Amplify (auth + datos)
    │   └── content.ts         # Lectura y guardado del contenido
    └── content/defaults.json  # Contenido inicial y de respaldo
```

> El panel se genera a partir de [`src/admin/schema.ts`](src/admin/schema.ts). Para agregar un campo nuevo al sitio basta con declararlo ahí y usarlo en `Home.tsx`.

## Desarrollo local

**Requisitos:** Node.js 22.12+, Docker y AWS CLI v2 en su última versión.

```bash
npm ci
aws amplifygen3 local run      # levanta PostgreSQL y auth en Docker, aplica migraciones e inicia el sitio
```

Para ver el panel sin backend, ejecutá `npm run dev` y abrí `http://localhost:5173/admin?demo`.

## Despliegue

### 1. Publicar en AWS Amplify

```bash
aws amplifygen3 app list                          # verifica las credenciales
aws amplifygen3 create --name antonella-cloud     # crea la app a partir de amplify.jsonc
aws amplifygen3 deploy -e production              # compila, aplica migraciones y publica
```

### 2. Crear la cuenta de administración

La cuenta se crea con una contraseña aleatoria que nadie conoce. La propietaria define la suya desde `/admin` → *Olvidé mi contraseña*.

```bash
printf %s "$(openssl rand -base64 24)" | \
  aws amplifygen3 backend user create --env production --email <correo> --email-verified

id=$(aws amplifygen3 backend user get --env production --email <correo> --query Id --output text)
aws amplifygen3 db query "insert into public.admins (user_id) values ('$id')" --env production
```

### 3. Conectar el dominio (Cloudflare)

```bash
aws amplifygen3 domain add antonella.cloud -e production --dns-type manual
aws amplifygen3 domain add www.antonella.cloud -e production --dns-type manual
```

Amplify devuelve los registros necesarios: CNAME de validación del certificado, TXT de verificación y el destino del dominio. Se cargan en Cloudflare como **DNS only** (nube gris), para que Amplify pueda emitir el certificado y servir el sitio. Luego se confirma con `aws amplifygen3 domain verify <dominio> --watch`.

## Tecnologías

- **Frontend:** React 19, TypeScript, Vite, React Router
- **Backend:** AWS Amplify Gen 3 (PostgreSQL, autenticación, Data API)
- **Infraestructura:** AWS Amplify Hosting, Cloudflare DNS, certificados TLS gestionados
- **Integraciones:** GitHub REST API
- **Diseño:** Space Grotesk, Inter y JetBrains Mono; tema oscuro con acentos violeta

## Vista previa

<p align="center">
  <img src="docs/sitio.png" alt="Sitio público" width="70%">
</p>

---

<div align="center">

Hecho por **[Antonella Dev](https://github.com/antonelladev)** · [antonella.cloud](https://antonella.cloud)

</div>
