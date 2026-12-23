import { useState } from 'react'
import { errorText } from '../utils/session'
import { saveProfile, toFormValues, withSkill } from '../utils/studentProfile'
import AddSkill, { SkillTags } from './AddSkill'

/** The student's own skills on the dashboard. Every change is saved at once; `onSaved` gets the new profile. */
export default function MySkills({ student, skills, onSaved }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const own = new Set((student.skills || []).map((s) => s.id))
  const items = [
    ...(student.skills || []).map((s) => ({ key: s.id, name: s.name })),
    ...(student.extraSkills || []).map((name) => ({ key: name, name })),
  ].sort((a, b) => a.name.localeCompare(b.name))

  const save = async (values, text) => {
    setSaving(true)
    try {
      onSaved(await saveProfile(student, values))
      setMessage(text)
    } finally {
      setSaving(false)
    }
  }
  const add = async (typed) => {
    setMessage('')
    setError('')
    await save(withSkill(toFormValues(student), skills, typed), `${typed.trim().replace(/\s+/g, ' ')} is in your skills now.`)
  }
  const remove = async (key) => {
    setMessage('')
    setError('')
    const values = toFormValues(student)
    const name = items.find((i) => i.key === key).name
    try {
      await save(
        { ...values, skillIds: values.skillIds.filter((id) => id !== key), extraSkills: values.extraSkills.filter((s) => s !== key) },
        `${name} is removed.`,
      )
    } catch (err) {
      setError(errorText(err, 'The skill could not be removed. Please try again.'))
    }
  }

  return (
    <section className="dash-panel my-skills">
      <h2>My skills</h2>
      <p>Recruiters see these and may test you on them, so add only what you can show.</p>
      {items.length > 0 ? <SkillTags items={items} onRemove={remove} disabled={saving} /> : <p>You have not added any skills yet.</p>}
      <AddSkill skills={skills.filter((s) => !own.has(s.id))} onAdd={add} />
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  )
}
