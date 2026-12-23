import { Link } from 'react-router-dom'
import ReachBoard, { LineMap } from '../components/ReachBoard'
import HiringTrain from '../components/HiringTrain'
import { DashboardLayout, Panel, Rows, StageBadge, Stats } from '../components/Dashboard'
import { bestWorkshop } from '../utils/board'
import { countByStage, isOpen, isPlaced, newestFirst, shortList, stageOf } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/companies/me', '/api/jobs', '/api/applications', '/api/jobs/reach']

const CompanyDashboard = () => {
  const state = useDashboardData(URLS)
  const [company, allJobs, applications, reach] = state.data || [{}, [], [], []]

  const jobs = allJobs.filter((job) => job.company?.id === company.id)
  const [skill] = bestWorkshop(reach)
  const openJobs = jobs.filter(isOpen)
  const toReview = applications.filter((a) => stageOf(a).key === 'PENDING')

  return (
    <DashboardLayout
      role="company"
      overview
      title={company.companyName ? `${company.companyName} hiring` : 'Company dashboard'}
      subtitle={company.location ? `Campus recruitment · ${company.location}` : 'Campus recruitment'}
      state={state}
      action={<Link className="dash-button" to="/company/jobs/create">Post a job</Link>}
    >
      <h2 className="station-heading">Your train today</h2>
      <HiringTrain jobs={openJobs} applications={applications} />
      <Stats
        items={[
          { label: 'Open jobs', value: openJobs.length, hint: `${jobs.length - openJobs.length} closed` },
          { label: 'Applicants', value: applications.length, hint: 'Across all your jobs' },
          { label: 'To review', value: toReview.length, hint: 'Still pending' },
          { label: 'Selected', value: applications.filter(isPlaced).length, hint: 'Students hired' },
        ]}
      />
      {skill && (
        <section className="next-stop">
          <div>
            <p className="next-stop-label">Notice from the counter</p>
            <h2>{skill.skill}</h2>
            <p>
              Teach this after joining instead of asking for it, and {skill.chances} more {skill.chances === 1 ? 'student could' : 'students could'} apply for {shortList(skill.jobs)}.
            </p>
          </div>
        </section>
      )}
      <h2 className="station-heading">Who can board your jobs</h2>
      <ReachBoard reach={reach} allLink={<Link to="/company/jobs">All my jobs</Link>} />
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
        <Panel wide title="Applicants by stage">
          <LineMap stages={countByStage(applications)} />
        </Panel>
      </div>
    </DashboardLayout>
  )
}

export default CompanyDashboard
