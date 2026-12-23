import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DashboardLayout, Panel } from '../components/Dashboard'
import JobTicket from '../components/JobTicket'
import { ticketStatus } from '../utils/board'
import { companyName, formatJobType, isOpen } from '../utils/placement'
import { errorText } from '../utils/session'
import { saveProfile, toFormValues } from '../utils/studentProfile'
import useDashboardData from '../utils/useDashboardData'

const JobDetails = () => {
  const { id } = useParams()
  const urls = useMemo(() => [`/api/jobs/${id}`, '/api/applications/my', '/api/students/me'], [id])
  const state = useDashboardData(urls)
  const [job, applications, loaded] = state.data || [{}, [], {}]
  const [saved, setSaved] = useState(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const student = saved || loaded

  const applied = applications.some((a) => (a.job?.id ?? a.jobId) === Number(id))
  const ticket = ticketStatus(job, new Set((student.skills || []).map((s) => s.id)), student.cgpa)
  let status = ticket
  if (applied) status = { code: 'BOOKED', kind: 'applied', text: 'You have applied' }
  else if (!isOpen(job)) status = { code: 'ENDED', kind: 'closed', text: 'Applications are closed' }

  const action = applied ? (
    <Link className="station-button" to="/student/applications">Follow my application</Link>
  ) : status.kind === 'cnf' ? (
    <Link className="station-button" to={`/student/jobs/${id}/apply`}>Apply</Link>
  ) : (
    <Link to="/student/profile">Update my skills</Link>
  )

  const own = new Set((student.skills || []).map((s) => s.id))
  const missing = applied || !isOpen(job) ? [] : (job.skills || []).filter((s) => !own.has(s.id))
  const addSkill = async (skill) => {
    setError('')
    setAdding(true)
    try {
      const values = toFormValues(student)
      setSaved(await saveProfile(student, { ...values, skillIds: [...values.skillIds, skill.id] }))
    } catch (err) {
      setError(errorText(err, 'The skill could not be saved. Please try again.'))
    } finally {
      setAdding(false)
    }
  }

  return (
    <DashboardLayout role="student" title={job.title || 'Job'} subtitle={job.title ? companyName(job) : 'Job details'} state={state} action={<Link className="dash-button" to="/student/jobs">All jobs</Link>}>
      <div className="job-tickets is-single">
        <JobTicket job={job} status={status} action={status.kind === 'closed' ? null : action} />
      </div>
      {missing.length > 0 && (
        <section className="dash-panel my-skills">
          <h2>Skills you still need</h2>
          <p>Do you have one of these already? Add it to your profile. Recruiters may test you on it.</p>
          <div className="skill-chips">
            {missing.map((s) => (
              <button key={s.id} type="button" className="skill-chip" disabled={adding} onClick={() => addSkill(s)}>+ Add {s.name}</button>
            ))}
          </div>
        </section>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dash-grid">
        <Panel wide title="What you will do">
          <p className="long-text">{job.description || 'The company has not added a description.'}</p>
          <dl className="profile-list">
            <div><dt>Job type</dt><dd>{formatJobType(job.jobType)}</dd></div>
            <div><dt>Experience</dt><dd>{job.experienceRequired || 'Not given'}</dd></div>
            <div><dt>Last day to apply</dt><dd>{job.deadline || 'Not given'}</dd></div>
          </dl>
        </Panel>
        <Panel wide title={`About ${companyName(job)}`}>
          <p className="long-text">{job.company?.description || 'The company has not added a description.'}</p>
          <dl className="profile-list">
            <div><dt>Location</dt><dd>{job.company?.location || 'Not given'}</dd></div>
            <div>
              <dt>Website</dt>
              <dd>{/^https?:/.test(job.company?.website || '') ? <a href={job.company.website} target="_blank" rel="noreferrer">{job.company.website}</a> : job.company?.website || 'Not given'}</dd>
            </div>
          </dl>
        </Panel>
      </div>
    </DashboardLayout>
  )
}

export default JobDetails
