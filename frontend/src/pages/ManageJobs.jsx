import RecordSheet from '../components/RecordSheet'
import { formatDeadline, formatJobType, formatPackage, isOpen } from '../utils/placement'

const URLS = ['/api/jobs']
const FILTERS = [
  { label: 'Open', match: isOpen },
  { label: 'Closed', match: (j) => !isOpen(j) },
]

const ManageJobs = () => (
  <RecordSheet
    title="Jobs"
    noun="job"
    plural="jobs"
    urls={URLS}
    filters={FILTERS}
    nameOf={(j) => j.title}
    columns={(j) => [['Job', j.title], ['Company', j.company?.companyName], ['Location', j.location], ['Package', formatPackage(j.salary)], ['CGPA from', j.minimumCgpa], ['Closes', formatDeadline(j.deadline)]]}
    details={(j) => [
      ['Company', j.company?.companyName],
      ['Location', j.location],
      ['Type', formatJobType(j.jobType)],
      ['Package', formatPackage(j.salary)],
      ['CGPA from', j.minimumCgpa],
      ['Skills', (j.skills || []).map((s) => s.name).sort().join(', ')],
      ['Last day to apply', j.deadline],
      ['Description', j.description],
    ]}
  />
)

export default ManageJobs
