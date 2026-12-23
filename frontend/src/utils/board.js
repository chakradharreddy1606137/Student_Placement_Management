import { isOpen } from './placement'

/**
 * Where a student stands for one job, in the words of an Indian railway ticket:
 * CNF can apply now, RAC is one skill away, WL n is n skills away, REGRET has a CGPA below the minimum.
 * CNF follows the same rules as the server.
 */
export const ticketStatus = (job, skillIds, cgpa) => {
  const missing = (job.skills || []).filter((s) => !skillIds.has(s.id))
  if (job.minimumCgpa != null && (cgpa == null || Number(cgpa) < Number(job.minimumCgpa))) {
    return { code: 'REGRET', kind: 'regret', missing, text: `Needs CGPA ${Number(job.minimumCgpa)}` }
  }
  if (missing.length === 0) return { code: 'CNF', kind: 'cnf', missing, text: 'You can apply' }
  const names = missing.map((s) => s.name).join(', ')
  return missing.length === 1
    ? { code: 'RAC', kind: 'rac', missing, text: `Only ${names} missing` }
    : { code: `WL ${missing.length}`, kind: 'wl', missing, text: `Missing ${names}` }
}

/** Skills that open at least one more job on their own, best first: most jobs, then the highest package. */
export const nextStops = (jobs, skillIds, cgpa) => {
  const stops = new Map()
  for (const job of jobs.filter(isOpen)) {
    const status = ticketStatus(job, skillIds, cgpa)
    if (status.kind !== 'rac') continue
    const [skill] = status.missing
    const stop = stops.get(skill.id) || { skill, jobs: [], best: 0 }
    stop.jobs.push(job)
    stop.best = Math.max(stop.best, Number(job.salary) || 0)
    stops.set(skill.id, stop)
  }
  return [...stops.values()].sort(
    (a, b) => b.jobs.length - a.jobs.length || b.best - a.best || a.skill.name.localeCompare(b.skill.name)
  )
}

export const countTickets = (jobs, skillIds, cgpa) => {
  const counts = { cnf: 0, rac: 0, wl: 0, regret: 0 }
  for (const job of jobs.filter(isOpen)) counts[ticketStatus(job, skillIds, cgpa).kind]++
  return counts
}

/** How many students can apply for a job, and which single skill holds back others. The server counts the same way. */
export const jobReach = (job, students) => {
  const reach = { jobId: job.id, title: job.title, company: job.company?.companyName, deadline: job.deadline, cnf: 0, rac: 0, wl: 0, regret: 0 }
  const gaps = new Map()
  for (const student of students) {
    const { kind, missing } = ticketStatus(job, new Set((student.skills || []).map((s) => s.id)), student.cgpa)
    reach[kind]++
    if (kind === 'rac') gaps.set(missing[0].name, (gaps.get(missing[0].name) || 0) + 1)
  }
  reach.gaps = [...gaps].map(([skill, count]) => ({ skill, students: count })).sort((a, b) => b.students - a.students)
  return reach
}

/** The skill that would let the most students apply, over all jobs together. */
export const bestWorkshop = (reach) => {
  const skills = new Map()
  for (const job of reach) {
    for (const gap of job.gaps) {
      const entry = skills.get(gap.skill) || { skill: gap.skill, chances: 0, jobs: [] }
      entry.chances += gap.students
      entry.jobs.push(job.title)
      skills.set(gap.skill, entry)
    }
  }
  return [...skills.values()].sort((a, b) => b.chances - a.chances || a.skill.localeCompare(b.skill))
}
