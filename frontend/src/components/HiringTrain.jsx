import { Link } from 'react-router-dom'
import { daysLeft, formatDeadline, stageOf } from '../utils/placement'

const COACHES = 10
const SEATS = 12
const ORDER = ['SELECTED', 'SHORTLISTED', 'PENDING', 'REJECTED']

/** Open jobs as the coaches of one train. Every applicant takes a seat, coloured by stage. */
export default function HiringTrain({ jobs, applications }) {
  if (jobs.length === 0) return <p className="dash-empty">No coach is open. Post a job and students can board.</p>
  return (
    <>
      <div className="hiring-train" role="region" aria-label="Open jobs" tabIndex={0}>
        <span className="engine" aria-hidden="true" />
        {[...jobs]
          .sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline))
          .slice(0, COACHES)
          .map((job) => {
            const stages = applications
              .filter((a) => (a.job?.id ?? a.jobId) === job.id)
              .map((a) => stageOf(a).key)
              .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
            return (
              <Link key={job.id} className="hiring-coach" to={`/company/jobs/${job.id}/applications`}>
                <strong>{job.title}</strong>
                <span className="seats" aria-hidden="true">
                  {Array.from({ length: SEATS }, (_, i) => <i key={i} className={stages[i] && `is-${stages[i].toLowerCase()}`} />)}
                </span>
                <span>{stages.length} applied · {formatDeadline(job.deadline)}</span>
              </Link>
            )
          })}
        {jobs.length > COACHES && (
          <Link className="hiring-coach" to="/company/jobs">
            <strong>{jobs.length - COACHES} more coaches</strong>
            <span>See all open jobs</span>
          </Link>
        )}
      </div>
      <p className="seat-key">
        <span><i className="is-pending" /> Pending</span>
        <span><i className="is-shortlisted" /> Shortlisted</span>
        <span><i className="is-selected" /> Selected</span>
        <span><i className="is-rejected" /> Rejected</span>
      </p>
    </>
  )
}
