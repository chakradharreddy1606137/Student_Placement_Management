import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '../components/Dashboard'
import JobTicket from '../components/JobTicket'
import SkillPicker from '../components/SkillPicker'
import { Field, FormError } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'
import { dateIn, MAX_OPEN_DAYS } from '../utils/placement'
import { errorText } from '../utils/session'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/companies/me', '/api/skills']
const EMPTY = { title: '', description: '', location: '', salary: '', jobType: 'FULL_TIME', minimumCgpa: '', experienceRequired: '', deadline: '' }

const PostJob = () => {
  const state = useDashboardData(URLS)
  const [company, skills] = state.data || [{}, []]
  const [values, setValues] = useState(EMPTY)
  const [skillIds, setSkillIds] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [posted, setPosted] = useState('')
  const bind = (name) => ({ name, value: values[name], onChange: (e) => setValues((prev) => ({ ...prev, [name]: e.target.value })) })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await axiosInstance.post('/api/jobs', {
        ...values,
        company: { id: company.id },
        salary: Number(values.salary),
        minimumCgpa: Number(values.minimumCgpa),
        skills: skillIds.map((id) => ({ id })),
      })
      setPosted(values.title)
      setValues(EMPTY)
      setSkillIds([])
    } catch (err) {
      setError(errorText(err, 'The job could not be posted. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  const preview = {
    ...values,
    title: values.title || 'Job title',
    minimumCgpa: values.minimumCgpa || null,
    company,
    skills: skills.filter((s) => skillIds.includes(s.id)),
  }

  if (posted) {
    return (
      <DashboardLayout role="company" title="Your counter is open" subtitle={`Students can now apply for ${posted}`} state={state}>
        <p className="form-success" role="status">{posted} is posted.</p>
        <div className="form-actions">
          <button onClick={() => setPosted('')}>Post another job</button>
          <Link to="/company/jobs">See all my jobs</Link>
        </div>
      </DashboardLayout>
    )
  }
  return (
    <DashboardLayout role="company" title="Post a job" subtitle="The ticket changes while you type, so you see what students will see" state={state}>
      <div className="post-job">
        <form className="dash-panel form-stack" onSubmit={submit}>
          <Field label="Job title" required placeholder="Cloud Engineer" {...bind('title')} />
          <label className="form-field">
            <span>What the student will do</span>
            <textarea rows={4} required {...bind('description')} />
          </label>
          <div className="form-grid">
            <Field label="Location" required placeholder="Bengaluru" {...bind('location')} />
            <Field label="Salary per year in ₹" type="number" required min={1} placeholder="1200000" {...bind('salary')} />
            <label className="form-field">
              <span>Job type</span>
              <select {...bind('jobType')}>
                <option value="FULL_TIME">Full time</option>
                <option value="PART_TIME">Part time</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </label>
            <Field label="Lowest CGPA" type="number" required min={0} max={10} step={0.1} placeholder="7.5" {...bind('minimumCgpa')} />
            <Field label="Experience" required placeholder="0-2 years" {...bind('experienceRequired')} />
            <Field label="Last day to apply" type="date" required min={dateIn(0)} max={dateIn(MAX_OPEN_DAYS)} hint={`At most ${MAX_OPEN_DAYS} days from today.`} {...bind('deadline')} />
          </div>
          {skills.length > 0 && (
            <SkillPicker
              legend="Skills a student must have"
              hint="Only students with all of these can apply, so choose the few that really matter."
              skills={skills}
              selected={new Set(skillIds)}
              onToggle={(id) => setSkillIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))}
            />
          )}
          <FormError>{error}</FormError>
          <div className="form-actions">
            <button type="submit" disabled={saving}>{saving ? 'Posting…' : 'Post this job'}</button>
          </div>
        </form>
        <aside aria-label="Preview">
          <JobTicket job={preview} status={{ code: 'CNF', kind: 'cnf', text: 'For students who fit' }} />
        </aside>
      </div>
    </DashboardLayout>
  )
}

export default PostJob
