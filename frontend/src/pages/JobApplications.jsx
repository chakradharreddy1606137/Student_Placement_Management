import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DashboardLayout, ShowMore } from '../components/Dashboard'
import axiosInstance from '../utils/axiosInstance'
import { newestFirst, STAGES, stageOf } from '../utils/placement'
import { errorText } from '../utils/session'
import { skillNames } from '../utils/studentProfile'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/applications', '/api/jobs']
const PAGE = 15

const Candidate = ({ application, showJob, onMove }) => {
  const { student } = application
  const name = student?.user?.name || 'Student'
  const skills = skillNames(student)
  return (
    <li className="candidate">
      <h3>{name}</h3>
      <p>{[student?.branch, `CGPA ${student?.cgpa ?? 'not given'}`].filter(Boolean).join(' · ')}</p>
      {student?.college && <p>{student.college}</p>}
      {skills.length > 0 && <p>Skills: {skills.join(', ')}</p>}
      {showJob && <p>For {application.job?.title || 'a job'}</p>}
      <p className="candidate-links">
        {student?.user?.email && <a href={`mailto:${student.user.email}`}>{student.user.email}</a>}
        {/^https?:/i.test(student?.resumeUrl || '') ? <a href={student.resumeUrl} target="_blank" rel="noreferrer">Open resume</a> : <span>No resume added</span>}
      </p>
      <label>
        <span>Move to</span>
        <select value={stageOf(application).key} aria-label={`Stage of ${name}`} onChange={(e) => onMove(application, e.target.value)}>
          {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </label>
    </li>
  )
}

/** Candidates walk through the hall from left to right. With a job in the address, only the candidates of that job. */
const JobApplications = () => {
  const { id } = useParams()
  const state = useDashboardData(URLS)
  const [loaded, jobs] = state.data || [[], []]
  const [changed, setChanged] = useState({})
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const job = id && jobs.find((j) => j.id === Number(id))
  const words = search.trim().toLowerCase()
  const applications = newestFirst(loaded.map((a) => changed[a.id] || a)).filter((a) => !id || (a.job?.id ?? a.jobId) === Number(id))
  const found = applications.filter((a) =>
    [a.student?.user?.name, a.student?.branch, a.student?.college, a.job?.title, ...skillNames(a.student)].join(' ').toLowerCase().includes(words)
  )
  const lanes = STAGES.map((stage) => ({ ...stage, items: found.filter((a) => stageOf(a).key === stage.key) }))

  const move = async (application, status) => {
    setMessage('')
    setError('')
    try {
      const { data } = await axiosInstance.patch(`/api/applications/${application.id}/status`, { status, currentStatus: application.status })
      setChanged((prev) => ({ ...prev, [application.id]: data }))
      setMessage(`${application.student?.user?.name || 'The student'} is now: ${stageOf(data).label.toLowerCase()}.`)
    } catch (err) {
      setError(errorText(err, 'The stage could not be changed. Please try again.'))
    }
  }

  return (
    <DashboardLayout
      role="company"
      title={job ? job.title : 'All applicants'}
      subtitle={applications.length === 1 ? '1 applicant' : `${applications.length} applicants`}
      state={state}
      action={id && <Link className="dash-button" to="/company/applications">Applicants of all jobs</Link>}
    >
      <div className="list-tools">
        <input type="search" aria-label="Search applicants" placeholder="Search a name, skill, branch, college or job" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <ul className="lane-totals" aria-label="Applicants at each stage">
        {lanes.map((lane) => (
          <li key={lane.key} className={`is-${lane.key.toLowerCase()}`}><b>{lane.items.length}</b> {lane.label}</li>
        ))}
      </ul>
      <div className="lanes">
        {lanes.map((lane) => (
          <section key={lane.key} className={`lane is-${lane.key.toLowerCase()}`}>
            <h2>{lane.label} <b>{lane.items.length}</b></h2>
            {lane.items.length === 0 && <p>Nobody here</p>}
            <ul>
              {lane.items.slice(0, limit).map((a) => <Candidate key={a.id} application={a} showJob={!id} onMove={move} />)}
            </ul>
          </section>
        ))}
      </div>
      <ShowMore total={Math.max(...lanes.map((l) => l.items.length))} shown={limit} onMore={() => setLimit(limit + PAGE)} />
    </DashboardLayout>
  )
}

export default JobApplications
