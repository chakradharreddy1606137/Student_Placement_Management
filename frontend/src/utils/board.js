import { isOpen } from './placement'

/**
 * Where a student stands for one job, in the words of an Indian railway ticket:
 * CNF can apply now, REGRET has a CGPA below the minimum. The server uses the same rule.
 * Skills never decide this: companies read them, but they are only what the student says about themselves.
 */
export const ticketStatus = (job, cgpa) =>
  job.minimumCgpa != null && (cgpa == null || Number(cgpa) < Number(job.minimumCgpa))
    ? { code: 'REGRET', kind: 'regret', text: `Needs CGPA ${Number(job.minimumCgpa)}` }
    : { code: 'CNF', kind: 'cnf', text: 'You can apply' }

export const countTickets = (jobs, cgpa) => {
  const counts = { cnf: 0, regret: 0 }
  for (const job of jobs.filter(isOpen)) counts[ticketStatus(job, cgpa).kind]++
  return counts
}

/** How many students can apply for a job. The server counts the same way. */
export const jobReach = (job, students) => {
  const reach = { jobId: job.id, title: job.title, company: job.company?.companyName, deadline: job.deadline, cnf: 0, regret: 0 }
  for (const student of students) reach[ticketStatus(job, student.cgpa).kind]++
  return reach
}
