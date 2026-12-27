import { companyName, formatDeadline, formatPackage } from '../utils/placement'

/** A job as a train ticket. The stub on the right says whether the student can board. */
export default function JobTicket({ job, status, action }) {
  const skills = (job.skills || []).map((s) => s.name).sort()
  return (
    <article className={`job-ticket${status.kind === 'closed' ? ' is-ended' : ''}`}>
      <div className="job-ticket-main">
        <h2>{job.title}</h2>
        <p>{companyName(job)}</p>
        <dl>
          <div><dt>To</dt><dd>{job.location || 'Not given'}</dd></div>
          <div><dt>Package</dt><dd>{formatPackage(job.salary)}</dd></div>
          <div><dt>CGPA from</dt><dd>{job.minimumCgpa ?? 'Any'}</dd></div>
          <div><dt>Departs</dt><dd>{formatDeadline(job.deadline)}</dd></div>
        </dl>
        <p className="job-ticket-skills">{skills.length ? `Looks for ${skills.join(', ')}` : 'Open to every skill set'}</p>
      </div>
      <div className={`job-ticket-stub is-${status.kind}`}>
        <strong>{status.code}</strong>
        <span>{status.text}</span>
        {action}
      </div>
    </article>
  )
}
