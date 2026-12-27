import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DashboardLayout, ShowMore } from '../components/Dashboard'
import JobTicket from '../components/JobTicket'
import { countTickets, ticketStatus } from '../utils/board'
import { companyName, daysLeft, isOpen } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/students/me', '/api/jobs', '/api/applications/my']
const PAGE = 20
const FILTERS = [
  { key: 'all', label: 'All open jobs', match: (kind) => kind !== 'closed' },
  { key: 'cnf', label: 'I can apply', match: (kind) => kind === 'cnf' },
  { key: 'regret', label: 'CGPA too low', match: (kind) => kind === 'regret' },
  { key: 'applied', label: 'Applied', match: (kind) => kind === 'applied' },
  { key: 'closed', label: 'Closed', match: (kind) => kind === 'closed' },
]

const Jobs = () => {
  const state = useDashboardData(URLS)
  const [student, jobs, applications] = state.data || [{}, [], []]
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const appliedIds = new Set(applications.map((a) => a.job?.id ?? a.jobId))
  const tickets = jobs
    .sort((a, b) => isOpen(b) - isOpen(a) || (isOpen(a) ? daysLeft(a.deadline) - daysLeft(b.deadline) : daysLeft(b.deadline) - daysLeft(a.deadline)))
    .map((job) => ({
      job,
      status: !isOpen(job)
        ? { code: 'ENDED', kind: 'closed', text: appliedIds.has(job.id) ? 'Closed. You had applied' : 'Applications are closed' }
        : appliedIds.has(job.id)
          ? { code: 'BOOKED', kind: 'applied', text: 'You have applied' }
          : ticketStatus(job, student.cgpa),
    }))
  const words = search.trim().toLowerCase()
  const matching = tickets.filter(({ job }) =>
    [job.title, companyName(job), job.location, ...(job.skills || []).map((s) => s.name)].join(' ').toLowerCase().includes(words)
  )
  const shown = matching.filter(({ status }) => FILTERS.find((f) => f.key === filter).match(status.kind))
  const { cnf, regret } = countTickets(jobs, student.cgpa)

  return (
    <DashboardLayout role="student" title="Find your train" subtitle={`${cnf + regret} jobs are open. Your CGPA fits ${cnf} of them${regret ? `, ${regret} ask for a higher one` : ''}.`} state={state}>
      <div className="list-tools">
        <input type="search" aria-label="Search jobs" placeholder="Search a job, company, city or skill" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="skill-chips" role="group" aria-label="Which jobs to show">
          {FILTERS.map((f) => (
            <button key={f.key} type="button" className="skill-chip" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.label} ({matching.filter(({ status }) => f.match(status.kind)).length})
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 && <p className="dash-empty">No jobs match. Try another filter or a shorter search.</p>}
      <div className="job-tickets">
        {shown.slice(0, limit).map(({ job, status }) => (
          <JobTicket
            key={job.id}
            job={job}
            status={status}
            action={<Link className="station-button" to={`/student/jobs/${job.id}`} aria-label={`See ${job.title} at ${companyName(job)}`}>See job</Link>}
          />
        ))}
      </div>
      <ShowMore total={shown.length} shown={limit} onMore={() => setLimit(limit + PAGE)} />
    </DashboardLayout>
  )
}

export default Jobs
