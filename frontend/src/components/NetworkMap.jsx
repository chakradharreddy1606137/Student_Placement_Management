import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDeadline } from '../utils/placement'

const FIRST_LINES = 6
const ALERTS = 4
const KEY = [
  { key: 'go', text: 'Students can apply' },
  { key: 'wait', text: 'Some miss only one skill' },
  { key: 'stop', text: 'Nobody is close' },
]
const signalOf = (job) => (job.cnf > 0 ? 'go' : job.rac > 0 ? 'wait' : 'stop')
const count = (jobs, signal) => jobs.filter((job) => signalOf(job) === signal).length

/** The whole season at a glance: every company is a line, every open job a signal. Red ones need the office. */
export default function NetworkMap({ reach }) {
  const [showAll, setShowAll] = useState(false)
  if (reach.length === 0) return <p className="dash-empty">No jobs are open right now.</p>

  const byCompany = reach.reduce((map, job) => map.set(job.company, [...(map.get(job.company) || []), job]), new Map())
  const lines = [...byCompany].sort(([, a], [, b]) => count(b, 'stop') - count(a, 'stop') || b.length - a.length)
  const alerts = reach.filter((job) => signalOf(job) === 'stop').sort((a, b) => a.deadline.localeCompare(b.deadline))

  return (
    <section className="network">
      <p className="network-key">
        {KEY.map((k) => <span key={k.key} className={`is-${k.key}`}><i /> <b>{count(reach, k.key)}</b> {k.text}</span>)}
      </p>
      <div className="network-body">
        <ul className="network-lines">
          {(showAll ? lines : lines.slice(0, FIRST_LINES)).map(([company, jobs]) => (
            <li key={company}>
              <strong>{company}</strong>
              <ol>
                {jobs.map((job) => (
                  <li key={job.jobId} className={`is-${signalOf(job)}`} title={`${job.title}: ${job.cnf} can apply`}>
                    <b>{job.cnf}</b> <span className="sr-only">students can apply for {job.title}</span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
        <div className="network-alerts">
          <h3>Red signals closing first</h3>
          {alerts.length === 0 && <p>None. Every job is within reach of somebody.</p>}
          <ul>
            {alerts.slice(0, ALERTS).map((job) => (
              <li key={job.jobId}><strong>{job.title}</strong><span>{job.company} · {formatDeadline(job.deadline)}</span></li>
            ))}
          </ul>
          <Link to="/admin/jobs">Open the job list</Link>
        </div>
      </div>
      {lines.length > FIRST_LINES && (
        <button type="button" className="show-more" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer companies' : `Show all ${lines.length} companies`}</button>
      )}
    </section>
  )
}
