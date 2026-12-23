import { Link } from 'react-router-dom'
import { Bars, DashboardLayout, Panel, Rows, StageBadge, Stats } from '../components/Dashboard'
import { countByStage, daysLeft, formatDeadline, formatPackage, isEligible, isOpen, isPlaced, newestFirst, stageOf } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/students/me', '/api/jobs', '/api/applications/my']
const LINKS = [
  { to: '/student/dashboard', label: 'Dashboard' },
  { to: '/student/jobs', label: 'Jobs' },
  { to: '/student/applications', label: 'My applications' },
  { to: '/student/profile', label: 'Profile' },
]

const StudentDashboard = () => {
  const state = useDashboardData(URLS)
  const [student, jobs, applications] = state.data || [{}, [], []]

  const appliedIds = new Set(applications.map((a) => a.job?.id ?? a.jobId))
  const openJobs = jobs.filter(isOpen)
  const toApply = openJobs
    .filter((job) => isEligible(student, job) && !appliedIds.has(job.id))
    .sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline))
  const offers = applications.filter(isPlaced)
  const shortlisted = applications.filter((a) => stageOf(a).key === 'SHORTLISTED')
  const details = [student.degree, student.branch, student.graduationYear && `Class of ${student.graduationYear}`, student.college]

  return (
    <DashboardLayout
      portal="Student"
      title={student.user?.name ? `Welcome, ${student.user.name}` : 'Student dashboard'}
      subtitle={details.filter(Boolean).join(' · ') || 'Your placement season at a glance'}
      links={LINKS}
      state={state}
      action={<Link className="dash-button" to="/student/jobs">Browse jobs</Link>}
    >
      <Stats
        items={[
          { label: 'Jobs you can apply for', value: toApply.length, hint: `${openJobs.length} open in total` },
          { label: 'Applications sent', value: applications.length, hint: 'This season' },
          { label: 'Shortlisted', value: shortlisted.length, hint: 'Waiting for a final result' },
          { label: 'Offers', value: offers.length, hint: offers.length ? offers.map((a) => a.job?.company?.companyName).filter(Boolean).join(', ') : 'None yet' },
        ]}
      />
      <div className="dash-grid">
        <Panel wide title="Apply next" note={`Matches your CGPA of ${student.cgpa ?? 'N/A'}, closest deadline first`}>
          <Rows
            empty="No open jobs match your profile right now. Check back soon."
            items={toApply.slice(0, 5).map((job) => ({
              id: job.id,
              title: job.title,
              meta: `${job.company?.companyName || 'Company'} · ${job.location || 'Location not given'} · ${formatPackage(job.salary)} · ${formatDeadline(job.deadline)}`,
              side: <Link className="dash-link" to={`/student/jobs/${job.id}/apply`} aria-label={`Apply for ${job.title}`}>Apply</Link>,
            }))}
          />
        </Panel>
        <Panel title="Your applications by stage">
          <Bars items={countByStage(applications)} />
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
