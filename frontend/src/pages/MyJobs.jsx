import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DashboardLayout, ShowMore } from '../components/Dashboard'
import { daysLeft, formatDeadline, formatJobType, formatPackage, isOpen, stageOf } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const PAGE = 24
const URLS = ['/api/companies/me', '/api/jobs', '/api/applications']

const MyJobs = () => {
  const state = useDashboardData(URLS)
  const [company, allJobs, applications] = state.data || [{}, [], []]
  const [showOpen, setShowOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const jobs = allJobs.filter((job) => job.company?.id === company.id)
  const open = jobs.filter(isOpen).length
  const shown = jobs
    .filter((job) => isOpen(job) === showOpen && `${job.title} ${job.location}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => Math.abs(daysLeft(a.deadline)) - Math.abs(daysLeft(b.deadline)))

  return (
    <DashboardLayout
      role="company"
      title="Your jobs"
      subtitle={`${open} open, ${jobs.length - open} closed`}
      state={state}
      action={<Link className="dash-button" to="/company/jobs/create">Post a job</Link>}
    >
      <div className="list-tools">
        <input type="search" aria-label="Search your jobs" placeholder="Search a job or city" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="skill-chips" role="group" aria-label="Which jobs to show">
          <button type="button" className="skill-chip" aria-pressed={showOpen} onClick={() => setShowOpen(true)}>Open ({open})</button>
          <button type="button" className="skill-chip" aria-pressed={!showOpen} onClick={() => setShowOpen(false)}>Closed ({jobs.length - open})</button>
        </div>
      </div>
      {shown.length === 0 && <p className="dash-empty">{jobs.length === 0 ? 'You have not posted any jobs yet.' : 'No jobs here.'}</p>}
      <ul className="counters-list">
        {shown.slice(0, limit).map((job, i) => {
          const own = applications.filter((a) => (a.job?.id ?? a.jobId) === job.id)
          const waiting = own.filter((a) => stageOf(a).key === 'PENDING').length
          return (
            <li key={job.id} className={isOpen(job) ? 'counter-window' : 'counter-window is-shut'}>
              <p className="counter-plate"><b>{i + 1}</b> {formatDeadline(job.deadline)}</p>
              <h2>{job.title}</h2>
              <dl>
                <div><dt>Location</dt><dd>{job.location || 'Not given'}</dd></div>
                <div><dt>Package</dt><dd>{formatPackage(job.salary)}</dd></div>
                <div><dt>Type</dt><dd>{formatJobType(job.jobType)}</dd></div>
                <div><dt>CGPA from</dt><dd>{job.minimumCgpa ?? 'Any'}</dd></div>
              </dl>
              <Link className="counter-ledge" to={`/company/jobs/${job.id}/applications`} aria-label={`Applicants for ${job.title}`}>
                {own.length === 0 ? 'Nobody in the queue yet' : `${own.length} applied, ${waiting} to review`}
              </Link>
            </li>
          )
        })}
      </ul>
      <ShowMore total={shown.length} shown={limit} onMore={() => setLimit(limit + PAGE)} />
    </DashboardLayout>
  )
}

export default MyJobs
