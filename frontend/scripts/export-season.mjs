// Writes the sample season the browser uses to a file the Spring Boot server can load,
// so both show the same students, companies, drives and results.
// Run from the frontend folder after changing the sample data: npm run export-season
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const target = fileURLToPath(new URL('../../backend/src/main/resources/season-2027.json', import.meta.url))

// The sample data expects a browser. An empty store gives the untouched season.
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { MockStore } = await vite.ssrLoadModule('/src/utils/mockData.js')
const { dateIn } = await vite.ssrLoadModule('/src/utils/placement.js')

// Dates are kept as days from today, so the season never goes out of date.
const daysFromToday = (date) =>
  Math.round((Date.parse(date.slice(0, 10)) - Date.parse(dateIn(0))) / 86400000)
const skillNames = (row) => (row.skills || []).map((skill) => skill.name)

const season = {
  students: MockStore.getStudents().map((s) => ({
    name: s.user.name, email: s.user.email, college: s.college, degree: s.degree, branch: s.branch,
    graduationYear: s.graduationYear, cgpa: s.cgpa, phone: s.phone, resumeUrl: s.resumeUrl, skills: skillNames(s),
  })),
  companies: MockStore.getCompanies().map((c) => ({
    recruiter: c.user.name, email: c.user.email, name: c.companyName, location: c.location,
    description: c.description, website: c.website,
  })),
  jobs: MockStore.getJobs().map((j) => ({
    key: j.id, company: j.company.companyName, title: j.title, description: j.description, location: j.location,
    salary: j.salary, jobType: j.jobType, minimumCgpa: j.minimumCgpa, experienceRequired: j.experienceRequired,
    closesInDays: daysFromToday(j.deadline), skills: skillNames(j),
  })),
  applications: MockStore.getApplications().map((a) => ({
    student: a.student.user.email, job: a.jobId, status: a.status, appliedInDays: daysFromToday(a.appliedAt),
  })),
}
await vite.close()

// One record per line keeps later changes easy to read in Git.
const lists = Object.entries(season).map(([name, rows]) =>
  `  "${name}": [\n${rows.map((row) => `    ${JSON.stringify(row)}`).join(',\n')}\n  ]`)
writeFileSync(target, `{\n${lists.join(',\n')}\n}\n`)
console.log(Object.entries(season).map(([name, rows]) => `${rows.length} ${name}`).join(', '))
