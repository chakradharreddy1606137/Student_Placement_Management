import RecordSheet from '../components/RecordSheet'
import axiosInstance from '../utils/axiosInstance'
import { skillNames } from '../utils/studentProfile'

const URLS = ['/api/students']
const nameOf = (s) => s.user?.name || 'Student'
const RESET = {
  label: 'Reset 2-step',
  hint: 'For a student who lost their phone and recovery codes',
  question: (s) => `Reset 2-step verification for ${nameOf(s)}? They link a new phone at the next login. First make sure it is really them asking.`,
  run: (s) => axiosInstance.delete(`/api/users/${s.user.id}/two-step`),
  done: (s) => `${nameOf(s)} links a new phone at the next login.`,
}

const ManageStudents = () => (
  <RecordSheet
    title="Students"
    noun="student"
    plural="students"
    urls={URLS}
    nameOf={nameOf}
    columns={(s) => [['Name', s.user?.name], ['Email', s.user?.email], ['College', s.college], ['Branch', s.branch], ['Batch', s.graduationYear], ['CGPA', s.cgpa]]}
    details={(s) => [
      ['Email', s.user?.email],
      ['Phone', s.phone],
      ['College', s.college],
      ['Degree', s.degree],
      ['Branch', s.branch],
      ['Graduation year', s.graduationYear],
      ['CGPA', s.cgpa],
      ['Skills', skillNames(s).join(', ')],
      ['Resume', s.resumeUrl],
    ]}
    extra={RESET}
  />
)

export default ManageStudents
