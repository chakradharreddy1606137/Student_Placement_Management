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
