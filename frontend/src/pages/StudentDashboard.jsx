import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DashboardLayout, Panel, Rows, StageBadge, Stats } from '../components/Dashboard'
import DepartureBoard, { NextStop } from '../components/DepartureBoard'
import { LineMap } from '../components/ReachBoard'
import MySkills from '../components/MySkills'
import SkillPicker from '../components/SkillPicker'
import { countTickets, nextStops } from '../utils/board'
import { countByStage, isEligible, isOpen, isPlaced, newestFirst, shortList, stageOf } from '../utils/placement'
import { downloadTicket } from '../utils/ticketImage'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/students/me', '/api/jobs', '/api/applications/my', '/api/skills']

const StudentDashboard = () => {
  const state = useDashboardData(URLS)
  const [loaded, jobs, applications, skills] = state.data || [{}, [], [], []]
  const [saved, setSaved] = useState(null)
  const student = saved || loaded
  const [trying, setTrying] = useState(() => new Set())

  const ownSkills = new Set((student.skills || []).map((s) => s.id))
  const shownSkills = new Set([...ownSkills, ...trying])
  const appliedIds = new Set(applications.map((a) => a.job?.id ?? a.jobId))
  const openJobs = jobs.filter(isOpen)
  const newJobs = jobs.filter((job) => !appliedIds.has(job.id))
  const toApply = newJobs.filter((job) => isEligible(student, job))
  const offers = applications.filter(isPlaced)
  const shortlisted = applications.filter((a) => stageOf(a).key === 'SHORTLISTED')
  const details = [student.degree, student.branch, student.graduationYear && `Class of ${student.graduationYear}`, student.college]

  const toggle = (id) =>
    setTrying((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const saveTicket = () =>
    downloadTicket({
      name: student.user?.name || 'Student',
      counts: countTickets(newJobs, ownSkills, student.cgpa),
      stop: nextStops(newJobs, ownSkills, student.cgpa)[0],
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

      <NextStop jobs={newJobs} skillIds={shownSkills} cgpa={student.cgpa} onTry={toggle} />
      {trying.size > 0 && (
        <p className="trying-note" role="status">
          You are trying out {skills.filter((s) => trying.has(s.id)).map((s) => s.name).join(', ')}. Nothing is saved.{' '}
          <button type="button" onClick={() => setTrying(new Set())}>Back to my real skills</button>
          <Link to="/student/profile">Update my skills</Link>
        </p>
      )}
      <DepartureBoard jobs={newJobs} skillIds={shownSkills} ownSkillIds={ownSkills} cgpa={student.cgpa} showCompany renderAction={actionFor} allLink={<Link to="/student/jobs">Search all jobs</Link>} />
      <MySkills
        student={student}
        skills={skills}
        onSaved={(next) => {
          setSaved(next)
          setTrying((prev) => new Set([...prev].filter((id) => !next.skills.some((s) => s.id === id))))
        }}
      />
      <section className="dash-panel try-skills">
        <SkillPicker
          legend="What if I learned…"
          hint="Tap a skill and watch the board change. Skills from your profile stay on."
          skills={skills}
          selected={trying}
          locked={ownSkills}
          onToggle={toggle}
        />
      </section>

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
