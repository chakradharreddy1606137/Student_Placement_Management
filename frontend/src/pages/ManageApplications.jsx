import RecordSheet from '../components/RecordSheet'
import { formatDate, STAGES, stageOf } from '../utils/placement'

const URLS = ['/api/applications']
const FILTERS = [
  { label: 'All', match: () => true },
  ...STAGES.map((s) => ({ label: s.label, match: (a) => stageOf(a).key === s.key })),
]

const ManageApplications = () => (
  <RecordSheet
    title="Applications"
    noun="application"
    plural="applications"
    urls={URLS}
    filters={FILTERS}
    nameOf={(a) => `${a.student?.user?.name || 'Student'}, ${a.job?.title || 'job'}`}
    columns={(a) => [['Student', a.student?.user?.name], ['Job', a.job?.title], ['Company', a.job?.company?.companyName], ['Applied', formatDate(a.appliedAt)], ['Stage', stageOf(a).label]]}
    details={(a) => [
      ['Student', a.student?.user?.name],
      ['Email', a.student?.user?.email],
      ['CGPA', a.student?.cgpa],
      ['Job', a.job?.title],
      ['Company', a.job?.company?.companyName],
      ['Applied', formatDate(a.appliedAt)],
      ['Stage', stageOf(a).label],
    ]}
  />
)

export default ManageApplications
