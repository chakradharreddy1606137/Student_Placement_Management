import { useState } from 'react'
import { countTickets, nextStops, ticketStatus } from '../utils/board'
import { daysLeft, formatDeadline, formatPackage, isOpen } from '../utils/placement'

const FIRST_ROWS = 8
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** The one skill that opens the most jobs, like the next station on a line. */
export function NextStop({ jobs, skillIds, cgpa, onTry }) {
  const [first, ...others] = nextStops(jobs, skillIds, cgpa)
  const counts = countTickets(jobs, skillIds, cgpa)

  if (!first) {
    return (
      <section className="next-stop" aria-live="polite">
        <p className="next-stop-label">Next stop</p>
        <h2>{counts.wl ? 'Two skills away' : 'End of the line'}</h2>
        <p>
          {counts.wl
            ? 'No single skill opens a new job yet. Look at the WL rows and start with a skill you see there more than once.'
            : 'No other skill opens a job right now. The rest depends on CGPA or on new jobs.'}
        </p>
      </section>
    )
  }
  return (
    <section className="next-stop" aria-live="polite">
      <div>
        <p className="next-stop-label">Next stop</p>
        <h2>{first.skill.name}</h2>
        <p>
          Learning this opens {plural(first.jobs.length, 'more job')}
          {first.best > 0 && `, up to ${formatPackage(first.best)}`}: {first.jobs.map((j) => j.title).join(', ')}.
        </p>
      </div>
      <button type="button" className="station-button" onClick={() => onTry(first.skill.id)}>
        See it on the board
      </button>
      {others.length > 0 && (
        <p className="next-stop-others">
          After that: {others.slice(0, 3).map((s) => `${s.skill.name} (${plural(s.jobs.length, 'job')})`).join(', ')}
        </p>
      )}
    </section>
  )
}

/**
 * Open jobs as a station departure board. `ownSkillIds` are the skills a student really has when `skillIds` also
 * holds ones they are only trying out. Jobs they can really apply for come first, and rows never move while trying.
 */
export default function DepartureBoard({ jobs, skillIds, ownSkillIds, cgpa, showCompany, renderAction }) {
  const [showAll, setShowAll] = useState(false)
  const canApply = (job) => Boolean(ownSkillIds) && ticketStatus(job, ownSkillIds, cgpa).kind === 'cnf'
  const open = jobs
    .filter(isOpen)
    .sort((a, b) => canApply(b) - canApply(a) || daysLeft(a.deadline) - daysLeft(b.deadline))
  const counts = countTickets(jobs, skillIds, cgpa)

  if (open.length === 0) return <p className="board board-empty">No jobs are open right now. Check back soon.</p>
  return (
    <div className="board">
      <p className="board-counts" role="status">
        <span><b className="is-cnf">CNF {counts.cnf}</b> can apply now</span>
        <span><b className="is-rac">RAC {counts.rac}</b> one skill away</span>
        <span><b className="is-wl">WL {counts.wl}</b> more skills away</span>
        <span><b className="is-regret">REGRET {counts.regret}</b> CGPA too low</span>
      </p>
      <ul className="board-rows">
        {(showAll ? open : open.slice(0, FIRST_ROWS)).map((job) => {
          const status = ticketStatus(job, skillIds, cgpa)
          const onlyTrying = Boolean(ownSkillIds) && status.kind === 'cnf' && !canApply(job)
          return (
            <li key={job.id}>
              <span className="board-time">{formatDeadline(job.deadline)}</span>
              <span className="board-job">
                <strong>{job.title}</strong>
                <span>
                  {[showCompany && job.company?.companyName, job.location, formatPackage(job.salary)].filter(Boolean).join(' · ')}
                </span>
              </span>
              {/* A new key restarts the flip whenever the status changes */}
              <span key={status.code} className={`board-status is-${status.kind}`}>
                <strong>{status.code}</strong>
                <span>{onlyTrying ? 'Once you learn this' : status.text}</span>
              </span>
              {renderAction && <span className="board-action">{renderAction(job)}</span>}
            </li>
          )
        })}
      </ul>
      {open.length > FIRST_ROWS && (
        <button type="button" className="board-more" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show fewer jobs' : `Show all ${open.length} jobs`}
        </button>
      )}
    </div>
  )
}
