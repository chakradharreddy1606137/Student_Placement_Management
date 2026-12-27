import { useState } from 'react'
import { countTickets, ticketStatus } from '../utils/board'
import { daysLeft, formatDeadline, formatPackage, isOpen } from '../utils/placement'

const PAGE = 8
const RANK = ['cnf', 'regret']

/**
 * Open jobs as a station departure board. The jobs this student can apply for come first, then the ones that need a
 * higher CGPA. `allLink` leads to the page with search and filters, because a season can have 80 open jobs.
 */
export default function DepartureBoard({ jobs, cgpa, showCompany, renderAction, allLink }) {
  const [limit, setLimit] = useState(PAGE)
  const rank = (job) => RANK.indexOf(ticketStatus(job, cgpa).kind)
  const open = jobs
    .filter(isOpen)
    .sort((a, b) => rank(a) - rank(b) || daysLeft(a.deadline) - daysLeft(b.deadline))
  const counts = countTickets(jobs, cgpa)

  if (open.length === 0) return <p className="board board-empty">No jobs are open right now. Check back soon.</p>
  return (
    <div className="board">
      <p className="board-counts" role="status">
        <span><b className="is-cnf">CNF {counts.cnf}</b> you can apply for</span>
        <span><b className="is-regret">REGRET {counts.regret}</b> need a higher CGPA</span>
      </p>
      <ul className="board-rows">
        {open.slice(0, limit).map((job) => {
          const status = ticketStatus(job, cgpa)
          return (
            <li key={job.id}>
              <span className="board-time">{formatDeadline(job.deadline)}</span>
              <span className="board-job">
                <strong>{job.title}</strong>
                <span>
                  {[showCompany && job.company?.companyName, job.location, formatPackage(job.salary)].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className={`board-status is-${status.kind}`}>
                <strong>{status.code}</strong>
                <span>{status.text}</span>
              </span>
              {renderAction && <span className="board-action">{renderAction(job)}</span>}
            </li>
          )
        })}
      </ul>
      {(open.length > limit || allLink) && (
        <p className="board-end">
          <span>Showing the {Math.min(limit, open.length)} of {open.length} open jobs</span>
          {open.length > limit && <button type="button" className="board-more" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
          {allLink}
        </p>
      )}
    </div>
  )
}
