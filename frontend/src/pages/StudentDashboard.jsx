import { Link } from 'react-router-dom'
import { DashboardLayout, Panel, Rows, StageBadge, Stats } from '../components/Dashboard'
import DepartureBoard from '../components/DepartureBoard'
import { LineMap } from '../components/ReachBoard'
import { countTickets } from '../utils/board'
import { countByStage, isEligible, isOpen, isPlaced, newestFirst, shortList, stageOf } from '../utils/placement'
import { downloadTicket } from '../utils/ticketImage'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/students/me', '/api/jobs', '/api/applications/my']

const StudentDashboard = () => {
  const state = useDashboardData(URLS)
  const [student, jobs, applications] = state.data || [{}, [], []]

  const appliedIds = new Set(applications.map((a) => a.job?.id ?? a.jobId))
  const openJobs = jobs.filter(isOpen)
  const newJobs = jobs.filter((job) => !appliedIds.has(job.id))
  const toApply = newJobs.filter((job) => isEligible(student, job))
  const offers = applications.filter(isPlaced)
  const shortlisted = applications.filter((a) => stageOf(a).key === 'SHORTLISTED')
  const details = [student.degree, student.branch, student.graduationYear && `Class of ${student.graduationYear}`, student.college]

  const saveTicket = () =>
    downloadTicket({
      name: student.user?.name || 'Student',
      counts: countTickets(newJobs, student.cgpa),
    })

  const actionFor = (job) => {
    if (isEligible(student, job)) {
      return <Link to={`/student/jobs/${job.id}/apply`} aria-label={`Apply for ${job.title}`}>Apply</Link>
    }
    return <Link to={`/student/jobs/${job.id}`} aria-label={`Details of ${job.title}`}>Details</Link>
  }

  return (
    <DashboardLayout
      role="student"
      overview
      title={student.user?.name ? `Welcome, ${student.user.name}` : 'Student dashboard'}
      subtitle={details.filter(Boolean).join(' · ') || 'Your placement season at a glance'}
      state={state}
      action={state.status === 'ready' && <button className="dash-button" onClick={saveTicket}>Download my ticket</button>}
    >
      <Stats
        items={[
          { label: 'Jobs you can apply for', value: toApply.length, hint: `${openJobs.length} open, ${jobs.length - openJobs.length} closed` },
          { label: 'Applications sent', value: applications.length, hint: 'This season' },
          { label: 'Shortlisted', value: shortlisted.length, hint: 'Waiting for a final result' },
          { label: 'Offers', value: offers.length, hint: shortList(offers.map((a) => a.job?.company?.companyName).filter(Boolean), 1) || 'None yet' },
        ]}
      />

      <DepartureBoard jobs={newJobs} cgpa={student.cgpa} showCompany renderAction={actionFor} allLink={<Link to="/student/jobs">Search all jobs</Link>} />

      <div className="dash-grid">
        <Panel title="Your applications by stage">
          <LineMap stages={countByStage(applications)} />
        </Panel>
        <Panel title="Latest applications">
          <Rows
            empty="You have not applied to any jobs yet."
            items={newestFirst(applications).slice(0, 4).map((a) => ({
              id: a.id,
              title: a.job?.title || 'Job',
              meta: a.job?.company?.companyName || 'Company',
              side: <StageBadge application={a} />,
            }))}
          />
        </Panel>
      </div>
    </DashboardLayout>
  )
}

export default StudentDashboard
