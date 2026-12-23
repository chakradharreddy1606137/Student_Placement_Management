import { useId, useState } from 'react'

/** A box to add any skill. It suggests the listed ones, but takes every other name too. `onAdd` may throw a message. */
export default function AddSkill({ skills, onAdd }) {
  const id = useId()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const add = async () => {
    if (busy) return
    setError('')
    setBusy(true)
    try {
      await onAdd(text)
      setText('')
    } catch (err) {
      setError(err.response?.data?.error || (err.response || err.request ? 'The skill could not be saved. Please try again.' : err.message))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="add-skill">
      <label htmlFor={id}>Add a skill</label>
      <div>
        <input
          id={id}
          list={`${id}-list`}
          value={text}
          maxLength={60}
          autoComplete="off"
          placeholder="For example Go, Tableau or Spring Security"
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            setText(e.target.value)
            setError('')
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
            e.preventDefault() // the box can be inside the profile form
            add()
          }}
        />
        <datalist id={`${id}-list`}>
          {skills.map((s) => <option key={s.id} value={s.name} />)}
        </datalist>
        <button type="button" onClick={add} disabled={busy}>{busy ? 'Adding…' : 'Add'}</button>
      </div>
      {error && <p id={`${id}-error`} className="form-error" role="alert">{error}</p>}
    </div>
  )
}

/** Skills as tags that can be taken away again. */
export function SkillTags({ items, onRemove, disabled }) {
  return (
    <ul className="skill-tags">
      {items.map(({ key, name }) => (
        <li key={key}>
          {name}
          <button type="button" aria-label={`Remove ${name}`} disabled={disabled} onClick={() => onRemove(key)}>×</button>
        </li>
      ))}
    </ul>
  )
}
