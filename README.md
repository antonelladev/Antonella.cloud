# antonella.cloud

Portafolio profesional de Antonella Dev con panel de administración.

- **Sitio público** (`/`): perfil, sobre mí, tecnologías, experiencia, formación, proyectos (más tu actividad reciente de GitHub), certificados y contacto.
- **Panel** (`/admin`): edita todo el contenido del sitio. Los cambios se publican al guardar, sin volver a desplegar.

Stack: React + Vite + TypeScript, AWS Amplify Gen 3 (hosting, Postgres y sign-in).

## Cómo funciona

- El contenido vive en la tabla `site_content` (una fila JSON por sección). Cualquiera puede leerla; solo las cuentas listadas en `admins` pueden modificarla (row level security, ver `migrations/`).
- El registro público está desactivado (`disableSignUp`): la única cuenta es la tuya, creada desde la CLI.
- El contenido inicial está en `src/content/defaults.json` y en la migración; también es el respaldo si la base no responde.

## Desarrollo local

Requiere Node 22.12+, Docker y AWS CLI v2 (última versión).

```bash
npm ci
aws amplifygen3 local run          # levanta Postgres + auth en Docker y el sitio
# Vista previa del panel sin backend: npm run dev  →  http://localhost:5173/admin?demo
```

## Publicar en AWS Amplify

```bash
aws amplifygen3 app list                    # verifica credenciales
aws amplifygen3 create --name antonella-cloud
aws amplifygen3 deploy                      # entorno preview
aws amplifygen3 deploy -e production        # producción
```

### Crear tu cuenta de administradora (una sola vez por entorno)

```bash
# Cuenta con una contraseña aleatoria que nadie ve; después la cambiás desde /admin → "Olvidé mi contraseña"
printf %s "$(openssl rand -base64 24)" | aws amplifygen3 backend user create --env production --email TU_CORREO --email-verified
id=$(aws amplifygen3 backend user get --env production --email TU_CORREO --query Id --output text)
aws amplifygen3 db query "insert into public.admins (user_id) values ('$id')" --env production
```

### Dominio antonella.cloud (DNS en Cloudflare)

```bash
aws amplifygen3 domain add antonella.cloud -e production --dns-type manual
aws amplifygen3 domain add www.antonella.cloud -e production --dns-type manual
```

La CLI muestra los registros CNAME (verificación del certificado y destino). Se crean en Cloudflare como **DNS only** (nube gris), no proxied.
