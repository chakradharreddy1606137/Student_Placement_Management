import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DashboardLayout, Panel } from '../components/Dashboard'
import JobTicket from '../components/JobTicket'
import { ticketStatus } from '../utils/board'
import { companyName, formatJobType, isOpen } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const JobDetails = () => {
  const { id } = useParams()
  const urls = useMemo(() => [`/api/jobs/${id}`, '/api/applications/my', '/api/students/me'], [id])
  const state = useDashboardData(urls)
  const [job, applications, student] = state.data || [{}, [], {}]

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

  return (
    <DashboardLayout role="student" title={job.title || 'Job'} subtitle={job.title ? companyName(job) : 'Job details'} state={state} action={<Link className="dash-button" to="/student/jobs">All jobs</Link>}>
      <div className="job-tickets is-single">
        <JobTicket job={job} status={status} action={status.kind === 'closed' ? null : action} />
      </div>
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
