import { Link } from 'react-router-dom'
import { DashboardLayout } from '../components/Dashboard'
import { companyName, formatDate, newestFirst, stageOf } from '../utils/placement'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/applications/my']
const STOPS = ['Applied', 'Shortlisted', 'Selected']
const NEWS = {
  PENDING: { stop: 0, text: 'The company has not decided yet.' },
  SHORTLISTED: { stop: 1, text: 'You are on the shortlist. The company decides next.' },
  SELECTED: { stop: 2, text: 'You are selected. Congratulations!' },
  REJECTED: { stop: 0, text: 'This journey ended here. Other trains are waiting.' },
}

const MyApplications = () => {
  const state = useDashboardData(URLS)
  const [applications] = state.data || [[]]

  return (
    <DashboardLayout
      role="student"
      title="Your journeys"
      subtitle={applications.length === 1 ? '1 application' : `${applications.length} applications`}
      state={state}
      action={<Link className="dash-button" to="/student/jobs">Find more jobs</Link>}
    >
      {applications.length === 0 && <p className="dash-empty">You have not applied to any jobs yet.</p>}
      <ul className="journeys">
        {newestFirst(applications).map((a) => {
          const stage = stageOf(a).key
          const { stop, text } = NEWS[stage]
          return (
            <li key={a.id} className={`journey is-${stage.toLowerCase()}`}>
              <div>
                <h2>{a.job?.title || 'Job'}</h2>
                <p>{[companyName(a.job), a.job?.location].filter(Boolean).join(' · ')}</p>
                <p>Applied on {formatDate(a.appliedAt)}</p>
              </div>
              <div>
                <ol className="journey-line">
                  {STOPS.map((name, i) => (
                    <li key={name} className={i <= stop ? 'is-reached' : undefined} aria-current={i === stop ? 'step' : undefined}>
                      <span>{name}</span>
                    </li>
                  ))}
                </ol>
                <p className="journey-news">{text}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </DashboardLayout>
  )
}

export default MyApplications
