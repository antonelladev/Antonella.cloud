import type { Field } from './schema'

type Obj = Record<string, unknown>

function emptyFor(fields: Field[]): Obj {
  const o: Obj = {}
  for (const f of fields) {
    o[f.key] = f.type === 'boolean' ? false : f.type === 'stringList' || f.type === 'objectList' ? [] : ''
  }
  return o
}

export function FieldEditor({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${field.key}-${Math.random().toString(36).slice(2, 7)}`
  switch (field.type) {
    case 'text':
    case 'url':
      return (
        <label className="field" htmlFor={id}>
          <span>{field.label}</span>
          <input id={id} type={field.type === 'url' ? 'url' : 'text'} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />
          {field.help && <small>{field.help}</small>}
        </label>
      )
    case 'textarea':
      return (
        <label className="field" htmlFor={id}>
          <span>{field.label}</span>
          <textarea id={id} rows={3} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />
          {field.help && <small>{field.help}</small>}
        </label>
      )
    case 'boolean':
      return (
        <label className="field field--check">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span>{field.label}</span>
        </label>
      )
    case 'stringList': {
      const list = (value as string[]) ?? []
      if (!field.multiline) {
        return (
          <label className="field" htmlFor={id}>
            <span>{field.label}</span>
            <input
              id={id}
              type="text"
              value={list.join(', ')}
              onChange={(e) => onChange(e.target.value.split(',').map((s) => s.trimStart()))}
              onBlur={() => onChange(list.map((s) => s.trim()).filter(Boolean))}
            />
            <small>Separá con comas.</small>
          </label>
        )
      }
      return (
        <fieldset className="field">
          <legend>{field.label}</legend>
          {list.map((s, i) => (
            <div key={i} className="row">
              <textarea rows={3} value={s} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
              <button type="button" className="icon-btn" title="Quitar" onClick={() => onChange(list.filter((_, j) => j !== i))}>
                ✕
              </button>
            </div>
          ))}
          <button type="button" className="btn btn--ghost btn--small" onClick={() => onChange([...list, ''])}>
            + Agregar párrafo
          </button>
        </fieldset>
      )
    }
    case 'objectList': {
      const list = (value as Obj[]) ?? []
      const move = (i: number, d: number) => {
        const j = i + d
        if (j < 0 || j >= list.length) return
        const copy = [...list]
        ;[copy[i], copy[j]] = [copy[j], copy[i]]
        onChange(copy)
      }
      return (
        <fieldset className="field">
          <legend>{field.label}</legend>
          {list.map((item, i) => (
            <details key={i} className="item">
              <summary>
                <span>{(item[field.titleKey] as string) || `Nuevo ${field.itemLabel}`}</span>
                <span className="item__actions" onClick={(e) => e.preventDefault()}>
                  <button type="button" className="icon-btn" title="Subir" onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className="icon-btn" title="Bajar" onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Eliminar"
                    onClick={() => confirm(`¿Eliminar este ${field.itemLabel}?`) && onChange(list.filter((_, j) => j !== i))}
                  >
                    ✕
                  </button>
                </span>
              </summary>
              <div className="item__body">
                {field.fields.map((sub) => (
                  <FieldEditor
                    key={sub.key}
                    field={sub}
                    value={item[sub.key]}
                    onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, [sub.key]: v } : x)))}
                  />
                ))}
              </div>
            </details>
          ))}
          <button type="button" className="btn btn--ghost btn--small" onClick={() => onChange([...list, emptyFor(field.fields)])}>
            + Agregar {field.itemLabel}
          </button>
        </fieldset>
      )
    }
  }
}
