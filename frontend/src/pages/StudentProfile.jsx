import { useState } from 'react'
import { DashboardLayout } from '../components/Dashboard'
import AddSkill, { SkillTags } from '../components/AddSkill'
import SkillPicker from '../components/SkillPicker'
import StudentFields from '../components/StudentFields'
import { saveProfile, skillNames, toFormValues, withSkill } from '../utils/studentProfile'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/students/me', '/api/applications/my', '/api/skills']

const StudentProfile = () => {
  const state = useDashboardData(URLS)
  const [saved, setSaved] = useState(null)
  const [values, setValues] = useState(null) // null while not editing
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const [loaded, applications, skills] = state.data || [null, [], []]
  const student = saved || loaded

  const startEditing = () => {
    setValues(toFormValues(student))
    setError('')
    setMessage('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      setSaved(await saveProfile(student, values))
      setValues(null)
      setMessage('Profile saved.')
    } catch (err) {
      setError(err.response?.data?.error || 'Your profile could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const details = student
    ? [
        ['Email', student.user?.email],
        ['College', student.college],
        ['Degree', student.degree],
        ['Branch', student.branch],
        ['Graduation year', student.graduationYear],
        ['CGPA', student.cgpa],
        ['Phone number', student.phone],
        ['Skills', skillNames(student).join(', ')],
      ]
    : []

  return (
    <DashboardLayout
      role="student"
      title={student?.user?.name || 'Your profile'}
      subtitle="Recruiters see these details when you apply"
      state={state}
      action={
        student && !values && (
          <button className="dash-button" onClick={startEditing}>
            Edit profile
          </button>
        )
      }
    >
      {message && (
        <p className="form-success" role="status">
          {message}
        </p>
      )}
      <section className="dash-panel" style={{ marginTop: '24px' }}>
        {values ? (
          <form onSubmit={handleSave}>
            <StudentFields
              values={values}
              onChange={(name, value) => setValues((prev) => ({ ...prev, [name]: value }))}
              cgpaLocked={applications.length > 0 && student.cgpa != null}
            />
            <SkillPicker
              legend="Skills"
              hint="Recruiters see this list and may test you on it, so choose only what you can show."
              skills={skills}
              selected={new Set(values.skillIds)}
              onToggle={(id) =>
                setValues((prev) => ({
                  ...prev,
                  skillIds: prev.skillIds.includes(id) ? prev.skillIds.filter((s) => s !== id) : [...prev.skillIds, id],
                }))
              }
            />
            {values.extraSkills.length > 0 && (
              <SkillTags
                items={values.extraSkills.map((name) => ({ key: name, name }))}
                onRemove={(name) => setValues((prev) => ({ ...prev, extraSkills: prev.extraSkills.filter((s) => s !== name) }))}
              />
            )}
            <AddSkill
              skills={skills.filter((s) => !values.skillIds.includes(s.id))}
              onAdd={(typed) => setValues(withSkill(values, skills, typed))}
            />
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="form-actions">
              <button type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save profile'}
              </button>
              <button type="button" className="dash-logout" onClick={() => setValues(null)} disabled={saving}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="profile-list">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value == null || value === '' ? 'Not added' : value}</dd>
              </div>
            ))}
            <div>
              <dt>Resume</dt>
              <dd>
                {/^https?:/i.test(student?.resumeUrl || '') ? (
                  <a href={student.resumeUrl} target="_blank" rel="noreferrer">
                    Open resume
                  </a>
                ) : (
                  'Not added'
                )}
              </dd>
            </div>
          </dl>
        )}
      </section>
    </DashboardLayout>
  )
}

export default StudentProfile
