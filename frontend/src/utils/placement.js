// Shared placement rules and formatting used by the dashboards

const PLACED = ['SELECTED', 'ACCEPTED']

export const STAGES = [
  { key: 'PENDING', label: 'Pending', match: (s) => !['SHORTLISTED', 'REJECTED', ...PLACED].includes(s) },
  { key: 'SHORTLISTED', label: 'Shortlisted', match: (s) => s === 'SHORTLISTED' },
  { key: 'SELECTED', label: 'Selected', match: (s) => PLACED.includes(s) },
  { key: 'REJECTED', label: 'Rejected', match: (s) => s === 'REJECTED' },
]

export const stageOf = (application) => {
  const status = (application.status || '').toUpperCase()
  return STAGES.find((stage) => stage.match(status))
}

export const isPlaced = (application) => stageOf(application).key === 'SELECTED'

export const countByStage = (applications) =>
  STAGES.map((stage) => ({
    label: stage.label,
    value: applications.filter((a) => stageOf(a).key === stage.key).length,
  }))

export const daysLeft = (deadline) => {
  if (!deadline) return null
  const [y, m, d] = deadline.split('-').map(Number)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((new Date(y, m - 1, d) - today) / 86400000)
}

export const isOpen = (job) => {
  const left = daysLeft(job.deadline)
  return left !== null && left >= 0
}

// Same rules the backend applies when a student submits an application
export const isEligible = (student, job) => {
  if (!isOpen(job)) return false
  if (job.minimumCgpa != null && (student.cgpa == null || Number(student.cgpa) < Number(job.minimumCgpa))) return false
  const skills = new Set((student.skills || []).map((s) => s.id))
  return (job.skills || []).every((s) => skills.has(s.id))
}

export const formatPackage = (salary) =>
  salary ? `₹${(Number(salary) / 100000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} LPA` : 'Not disclosed'

export const formatDeadline = (deadline) => {
  const left = daysLeft(deadline)
  if (left === null) return 'No deadline'
  if (left < 0) return 'Closed'
  if (left === 0) return 'Closes today'
  return left === 1 ? '1 day left' : `${left} days left`
}

export const newestFirst = (applications) =>
  [...applications].sort((a, b) => (b.appliedAt || '').localeCompare(a.appliedAt || ''))
