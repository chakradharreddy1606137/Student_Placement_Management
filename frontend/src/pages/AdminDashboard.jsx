import { Link } from 'react-router-dom'
import ReachBoard, { LineMap } from '../components/ReachBoard'
import NetworkMap from '../components/NetworkMap'
import { Bars, DashboardLayout, Panel, Rows, StageBadge, Stats } from '../components/Dashboard'
import { bestWorkshop } from '../utils/board'
import { countByStage, formatPackage, isOpen, isPlaced, newestFirst, shortList } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/students', '/api/companies', '/api/jobs', '/api/applications', '/api/jobs/reach']

const percent = (value) => `${Math.round(value)}%`

const AdminDashboard = () => {
  const state = useDashboardData(URLS)
  const [students, companies, jobs, applications, reach] = state.data || [[], [], [], [], []]

  const [workshop, ...others] = bestWorkshop(reach)
  const offers = applications.filter(isPlaced)
  const placedIds = new Set(offers.map((a) => a.student?.id ?? a.studentId))
  const placed = students.filter((s) => placedIds.has(s.id))
  const packages = offers.map((a) => Number(a.job?.salary)).filter((salary) => salary > 0)
  const average = packages.length ? packages.reduce((sum, p) => sum + p, 0) / packages.length : 0

  const branches = [...new Set(students.map((s) => s.branch || 'Not given'))]
    .map((branch) => {
      const all = students.filter((s) => (s.branch || 'Not given') === branch)
      const hired = all.filter((s) => placedIds.has(s.id)).length
      return { label: branch, value: (hired / all.length) * 100, detail: `${branch}: ${hired} of ${all.length} students placed` }
    })
    .sort((a, b) => b.value - a.value)

  const byCompany = companies
    .map((company) => ({
      label: company.companyName,
      value: applications.filter((a) => a.job?.company?.id === company.id).length,
    }))
    .sort((a, b) => b.value - a.value)

  return (
    <DashboardLayout
      role="admin"
      overview
      title="Placement overview"
      subtitle={`${companies.length} companies recruiting · ${jobs.filter(isOpen).length} jobs open · ${jobs.filter((j) => !isOpen(j)).length} closed`}
      state={state}
    >
      <Stats
        items={[
          { label: 'Students placed', value: students.length ? percent((placed.length / students.length) * 100) : '0%', hint: `${placed.length} of ${students.length} students` },
          { label: 'Highest package', value: packages.length ? formatPackage(Math.max(...packages)) : 'None yet', hint: 'Among selected students' },
          { label: 'Average package', value: packages.length ? formatPackage(average) : 'None yet', hint: `${offers.length} ${offers.length === 1 ? 'offer' : 'offers'}` },
          { label: 'Applications', value: applications.length, hint: 'Across all companies' },
        ]}
      />
      <h2 className="station-heading">Network right now</h2>
      <NetworkMap reach={reach} />
      {workshop && (
        <section className="next-stop">
          <div>
            <p className="next-stop-label">Next workshop to run</p>
            <h2>{workshop.skill}</h2>
            <p>
              It is the only thing missing in {workshop.chances} {workshop.chances === 1 ? 'case' : 'cases'} where a student cannot apply: {shortList(workshop.jobs)}.
            </p>
          </div>
          {others.length > 0 && (
            <p className="next-stop-others">After that: {others.slice(0, 3).map((o) => `${o.skill} (${o.chances})`).join(', ')}</p>
          )}
        </section>
      )}
      <h2 className="station-heading">Who can board which job</h2>
      <ReachBoard reach={reach} showCompany allLink={<Link to="/admin/jobs">Search all jobs</Link>} />
      <div className="dash-grid reach-below">
        <Panel title="Placement rate by branch" note="Share of each branch with an offer">
          <Bars items={branches} max={100} format={percent} empty="No students registered yet." />
        </Panel>
        <Panel title="Applications by stage">
          <LineMap stages={countByStage(applications)} />
        </Panel>
        <Panel title="Applications by company" note={byCompany.length > 6 ? 'Top 6 companies' : undefined}>
          <Bars items={byCompany.slice(0, 6)} empty="No companies registered yet." />
        </Panel>
        <Panel title="Latest applications">
          <Rows
            empty="No applications yet."
            items={newestFirst(applications).slice(0, 4).map((a) => ({
              id: a.id,
              title: a.student?.user?.name || 'Student',
              meta: `${a.job?.title || 'Job'} · ${a.job?.company?.companyName || 'Company'}`,
              side: <StageBadge application={a} />,
            }))}
          />
        </Panel>
      </div>
    </DashboardLayout>
  )
}

export default AdminDashboard
