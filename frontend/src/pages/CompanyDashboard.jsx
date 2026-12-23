import { Link } from 'react-router-dom'
import ReachBoard, { LineMap } from '../components/ReachBoard'
import { Bars, DashboardLayout, Panel, Rows, StageBadge, Stats } from '../components/Dashboard'
import { bestWorkshop } from '../utils/board'
import { countByStage, formatDeadline, isOpen, isPlaced, newestFirst, stageOf } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/companies/me', '/api/jobs', '/api/applications', '/api/jobs/reach']
const LINKS = [
  { to: '/company/dashboard', label: 'Dashboard' },
  { to: '/company/jobs', label: 'My jobs' },
  { to: '/company/applications', label: 'Applications' },
  { to: '/company/profile', label: 'Profile' },
]

const CompanyDashboard = () => {
  const state = useDashboardData(URLS)
  const [company, allJobs, applications, reach] = state.data || [{}, [], [], []]

  const jobs = allJobs.filter((job) => job.company?.id === company.id)
  const [skill] = bestWorkshop(reach)
  const openJobs = jobs.filter(isOpen)
  const toReview = applications.filter((a) => stageOf(a).key === 'PENDING')
  const applicantsPerJob = jobs
    .map((job) => ({
      label: job.title,
      value: applications.filter((a) => (a.job?.id ?? a.jobId) === job.id).length,
      detail: `${job.title}: ${formatDeadline(job.deadline)}`,
    }))
    .sort((a, b) => b.value - a.value)

  return (
    <DashboardLayout
      portal="Recruiter"
      title={company.companyName ? `${company.companyName} hiring` : 'Company dashboard'}
      subtitle={company.location ? `Campus recruitment · ${company.location}` : 'Campus recruitment'}
      links={LINKS}
      state={state}
      action={<Link className="dash-button" to="/company/jobs/create">Post a job</Link>}
    >
      <Stats
        items={[
          { label: 'Open jobs', value: openJobs.length, hint: `${jobs.length} posted in total` },
          { label: 'Applicants', value: applications.length, hint: 'Across all your jobs' },
          { label: 'To review', value: toReview.length, hint: 'Still pending' },
          { label: 'Selected', value: applications.filter(isPlaced).length, hint: 'Students hired' },
        ]}
      />
      {skill && (
        <section className="next-stop">
          <div>
            <p className="next-stop-label">Add an extra coach</p>
            <h2>{skill.skill}</h2>
            <p>
              Teach this after joining instead of asking for it, and {skill.chances} more {skill.chances === 1 ? 'student could' : 'students could'} apply for {skill.jobs.join(', ')}.
            </p>
          </div>
        </section>
      )}
      <h2 className="station-heading">Who can board your jobs</h2>
      <ReachBoard reach={reach} />
      <div className="dash-grid reach-below">
        <Panel wide title="Latest applicants">
          <Rows
            empty="No applications yet. They will appear here as students apply."
            items={newestFirst(applications).slice(0, 5).map((a) => ({
              id: a.id,
              title: a.student?.user?.name || 'Student',
              meta: `${a.job?.title || 'Job'} · ${a.student?.branch || 'Branch N/A'} · CGPA ${a.student?.cgpa ?? 'N/A'}`,
              side: <StageBadge application={a} />,
            }))}
          />
          {applications.length > 0 && <Link className="dash-link" to="/company/applications">Review all applications</Link>}
        </Panel>
        <Panel title="Applicants by stage">
          <LineMap stages={countByStage(applications)} />
        </Panel>
        <Panel title="Applicants per job" note={jobs.length > 6 ? 'Top 6 jobs' : undefined}>
          <Bars items={applicantsPerJob.slice(0, 6)} empty="You have not posted any jobs yet." />
        </Panel>
      </div>
    </DashboardLayout>
  )
}

export default CompanyDashboard
