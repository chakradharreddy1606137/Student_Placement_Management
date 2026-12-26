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

const monthOf = (date) => date.slice(0, 7)

const nextMonth = (month) => {
  const [y, m] = month.split('-').map(Number)
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
}

/**
 * Running totals for the last months of the season: drives that have closed, and students selected.
 * A drive counts in the month it closed. A student counts once, in the month of the first drive that
 * selected them (this month when that drive is still open).
 */
export const growthByMonth = (jobs, applications, months = 6) => {
  const now = dateIn(0).slice(0, 7)
  const drives = jobs.filter((job) => job.deadline && !isOpen(job)).map((job) => monthOf(job.deadline))
  const firstOffer = new Map()
  applications.filter(isPlaced).forEach((a) => {
    const closed = a.job?.deadline ? monthOf(a.job.deadline) : now
    const month = closed < now ? closed : now
    const student = a.student?.id ?? a.studentId
    if (!firstOffer.has(student) || month < firstOffer.get(student)) firstOffer.set(student, month)
  })
  const selected = [...firstOffer.values()]
  const all = [...drives, ...selected].sort()
  if (all.length === 0) return []

  const rows = []
  for (let month = all[0]; month <= now; month = nextMonth(month)) {
    rows.push({
      month,
      label: new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'short' }),
      drives: drives.filter((m) => m <= month).length,
      selected: selected.filter((m) => m <= month).length,
    })
  }
  return rows.slice(-months)
}

export const daysLeft = (deadline) => {
  if (!deadline) return null
  const [y, m, d] = deadline.split('-').map(Number)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((new Date(y, m - 1, d) - today) / 86400000)
}

/** The server refuses jobs that stay open longer than this. */
export const MAX_OPEN_DAYS = 50

export const dateIn = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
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

/** "Python, Java, SQL and others", so a long season still reads well. */
export const shortList = (names, max = 3) => {
  const unique = [...new Set(names)]
  return unique.length > max + 1 ? `${unique.slice(0, max).join(', ')} and others` : unique.join(', ')
}

export const companyName = (job) => job?.company?.companyName || 'Company not given'

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not given'

const JOB_TYPES = { FULL_TIME: 'Full time', PART_TIME: 'Part time', INTERNSHIP: 'Internship' }
export const formatJobType = (type) => JOB_TYPES[type] || type || 'Not given'
