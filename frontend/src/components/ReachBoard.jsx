import { useState } from 'react'
import { formatDeadline } from '../utils/placement'

const PAGE = 6
const KINDS = [
  { key: 'cnf', code: 'CNF', text: 'can apply' },
  { key: 'rac', code: 'RAC', text: 'miss one skill' },
  { key: 'wl', code: 'WL', text: 'miss more skills' },
  { key: 'regret', code: 'REGRET', text: 'CGPA too low' },
]
const people = (n) => `${n} ${n === 1 ? 'student' : 'students'}`

/** Open jobs seen from the other side of the counter: one coach per group of students, as long as the group is large. */
export default function ReachBoard({ reach, showCompany, allLink }) {
  const [limit, setLimit] = useState(PAGE)
  if (reach.length === 0) return <p className="board board-empty">No jobs are open right now.</p>
  return (
    <div className="board">
      <p className="board-counts">
        {KINDS.map((k) => (
          <span key={k.key}><b className={`is-${k.key}`}>{k.code}</b> {k.text}</span>
        ))}
      </p>
      <ul className="board-rows reach-rows">
        {[...reach].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, limit).map((job) => {
          const [gap] = job.gaps
          return (
            <li key={job.jobId}>
              <span className="board-time">{formatDeadline(job.deadline)}</span>
              <span className="board-job">
                <strong>{job.title}</strong>
                <span>{[showCompany && job.company, gap && `${people(gap.students)} short of only ${gap.skill}`].filter(Boolean).join(' · ') || 'Nobody is just one skill away'}</span>
              </span>
              <span className="coaches">
                {KINDS.filter((k) => job[k.key] > 0).map((k) => (
                  <span key={k.key} className={`coach is-${k.key}`} style={{ flexGrow: job[k.key] }} title={`${people(job[k.key])}: ${k.text}`}>
                    <span className="coach-code">{k.code}</span> {job[k.key]}
                  </span>
                ))}
              </span>
            </li>
          )
        })}
      </ul>
      {(reach.length > limit || allLink) && (
        <p className="board-end">
          <span>Showing the {Math.min(limit, reach.length)} that close first of {reach.length} open jobs</span>
          {reach.length > limit && <button type="button" className="board-more" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
          {allLink}
        </p>
      )}
    </div>
  )
}

/** Applications as stations on a line: everybody boards, some get off, the rest arrive. */
export function LineMap({ stages }) {
  const count = Object.fromEntries(stages.map((s) => [s.label, s.value]))
  const total = stages.reduce((sum, s) => sum + s.value, 0)
  const stations = [
    ['Applied', total],
    ['Waiting', count.Pending],
    ['Shortlisted', count.Shortlisted],
    ['Selected', count.Selected],
  ]
  return (
    <>
      <ol className="line-map">
        {stations.map(([name, value]) => (
          <li key={name} className={value > 0 ? 'is-busy' : undefined}>
            <b>{value}</b>
            <span>{name}</span>
          </li>
        ))}
      </ol>
      <p className="dash-hint">{count.Rejected === 1 ? '1 application was' : `${count.Rejected} applications were`} rejected.</p>
    </>
  )
}
