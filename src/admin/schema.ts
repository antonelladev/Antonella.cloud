import type { SectionKey } from '../lib/content'

export type Field =
  | { key: string; label: string; type: 'text' | 'textarea' | 'url' | 'boolean'; help?: string }
  | { key: string; label: string; type: 'stringList'; help?: string; multiline?: boolean }
  | { key: string; label: string; type: 'objectList'; itemLabel: string; titleKey: string; fields: Field[]; help?: string }

export type SectionSchema = { key: SectionKey; title: string; description: string; fields: Field[] }

export const schema: SectionSchema[] = [
  {
    key: 'profile',
    title: 'Perfil',
    description: 'Tu nombre, rol y lo que aparece en la portada.',
    fields: [
      { key: 'name', label: 'Nombre público', type: 'text' },
      { key: 'fullName', label: 'Nombre completo', type: 'text' },
      { key: 'role', label: 'Rol / título profesional', type: 'text' },
      { key: 'tagline', label: 'Frase de presentación', type: 'textarea' },
      { key: 'location', label: 'Ubicación', type: 'text' },
      { key: 'languages', label: 'Idiomas', type: 'text' },
      { key: 'specialty', label: 'Especialidad', type: 'text' },
      { key: 'avatarUrl', label: 'URL de la foto', type: 'url', help: 'Por defecto se usa tu foto de GitHub.' },
      { key: 'cvUrl', label: 'URL del CV (opcional)', type: 'url' },
      { key: 'available', label: 'Mostrar “disponible”', type: 'boolean' },
      { key: 'availableText', label: 'Texto de disponibilidad', type: 'text' },
    ],
  },
  {
    key: 'about',
    title: 'Sobre mí',
    description: 'Tu historia y algunos números destacados.',
    fields: [
      { key: 'heading', label: 'Título', type: 'text' },
      { key: 'paragraphs', label: 'Párrafos', type: 'stringList', multiline: true },
      {
        key: 'stats',
        label: 'Cifras',
        type: 'objectList',
        itemLabel: 'cifra',
        titleKey: 'label',
        fields: [
          { key: 'value', label: 'Valor', type: 'text' },
          { key: 'label', label: 'Descripción', type: 'text' },
        ],
      },
    ],
  },
  {
    key: 'skills',
    title: 'Tecnologías',
    description: 'Agrupá tus herramientas por categoría.',
    fields: [
      {
        key: 'groups',
        label: 'Grupos',
        type: 'objectList',
        itemLabel: 'grupo',
        titleKey: 'name',
        fields: [
          { key: 'name', label: 'Nombre del grupo', type: 'text' },
          { key: 'items', label: 'Tecnologías', type: 'stringList' },
        ],
      },
    ],
  },
  {
    key: 'experience',
    title: 'Experiencia',
    description: 'Trabajos y roles.',
    fields: [
      {
        key: 'items',
        label: 'Puestos',
        type: 'objectList',
        itemLabel: 'puesto',
        titleKey: 'role',
        fields: [
          { key: 'role', label: 'Puesto', type: 'text' },
          { key: 'company', label: 'Empresa', type: 'text' },
          { key: 'type', label: 'Modalidad', type: 'text' },
          { key: 'period', label: 'Periodo', type: 'text' },
          { key: 'description', label: 'Descripción', type: 'textarea' },
        ],
      },
    ],
  },
  {
    key: 'education',
    title: 'Formación',
    description: 'Estudios y carreras.',
    fields: [
      {
        key: 'items',
        label: 'Estudios',
        type: 'objectList',
        itemLabel: 'estudio',
        titleKey: 'degree',
        fields: [
          { key: 'degree', label: 'Título / carrera', type: 'text' },
          { key: 'institution', label: 'Institución', type: 'text' },
          { key: 'period', label: 'Periodo', type: 'text' },
          { key: 'description', label: 'Descripción', type: 'textarea' },
        ],
      },
    ],
  },
  {
    key: 'projects',
    title: 'Proyectos',
    description: 'Los destacados salen como tarjetas; el resto, en una lista.',
    fields: [
      {
        key: 'items',
        label: 'Proyectos',
        type: 'objectList',
        itemLabel: 'proyecto',
        titleKey: 'title',
        fields: [
          { key: 'title', label: 'Nombre', type: 'text' },
          { key: 'category', label: 'Categoría', type: 'text' },
          { key: 'description', label: 'Descripción', type: 'textarea' },
          { key: 'tags', label: 'Tecnologías', type: 'stringList' },
          { key: 'url', label: 'URL del sitio', type: 'url' },
          { key: 'repoUrl', label: 'URL del repositorio', type: 'url' },
          { key: 'imageUrl', label: 'URL de imagen', type: 'url' },
          { key: 'featured', label: 'Destacado', type: 'boolean' },
        ],
      },
    ],
  },
  {
    key: 'certificates',
    title: 'Certificados',
    description: 'Cursos y certificaciones.',
    fields: [
      {
        key: 'items',
        label: 'Certificados',
        type: 'objectList',
        itemLabel: 'certificado',
        titleKey: 'title',
        fields: [
          { key: 'title', label: 'Nombre', type: 'text' },
          { key: 'issuer', label: 'Emisor', type: 'text' },
          { key: 'url', label: 'URL del certificado', type: 'url' },
        ],
      },
    ],
  },
  {
    key: 'contact',
    title: 'Contacto',
    description: 'Correo y redes.',
    fields: [
      { key: 'heading', label: 'Título', type: 'text' },
      { key: 'text', label: 'Texto', type: 'textarea' },
      { key: 'email', label: 'Correo', type: 'text' },
      {
        key: 'links',
        label: 'Enlaces',
        type: 'objectList',
        itemLabel: 'enlace',
        titleKey: 'label',
        fields: [
          { key: 'label', label: 'Nombre', type: 'text' },
          { key: 'url', label: 'URL', type: 'url' },
        ],
      },
    ],
  },
  {
    key: 'seo',
    title: 'SEO y GitHub',
    description: 'Título de la pestaña, descripción para buscadores y usuario de GitHub.',
    fields: [
      { key: 'title', label: 'Título de la página', type: 'text' },
      { key: 'description', label: 'Descripción', type: 'textarea' },
      { key: 'githubUser', label: 'Usuario de GitHub', type: 'text', help: 'Se usa para mostrar tu actividad reciente.' },
    ],
  },
]
