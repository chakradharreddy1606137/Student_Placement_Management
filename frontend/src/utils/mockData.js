// Interactive Mock Storage for Live GitHub Pages Demo Mode
import { dateIn } from './placement'
import { BATCH, buildSeason, COLLEGES, sampleEmail } from './seasonData'

// A new sample every month, so that returning visitors do not find only closed jobs
const PREFIX = `spm_demo_v13_${new Date().toISOString().slice(0, 7)}_`
const STORAGE_KEYS = {
  USERS: `${PREFIX}users`,
  STUDENTS: `${PREFIX}students`,
  COMPANIES: `${PREFIX}companies`,
  JOBS: `${PREFIX}jobs`,
  APPLICATIONS: `${PREFIX}applications`,
  SEASON: `${PREFIX}season_changes`,
}

// Counted from today, so the sample season never ends
// Only for the in-browser demo data; it is public and must never be used on a real backend
const DEMO_PASSWORD = 'demo-only'

export const SAMPLE_SKILLS = [
  'Java', 'Spring Boot', 'Python', 'JavaScript', 'React', 'SQL', 'Data Structures', 'Machine Learning', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'Linux', 'Networking', 'Cybersecurity', 'Selenium', 'Flutter', 'Figma', 'Power BI', 'C++', 'C',
].map((name, i) => ({ id: i + 1, name }))

const skills = (...names) => SAMPLE_SKILLS.filter((s) => names.includes(s.name))

const DEFAULT_USERS = [
  { id: 1, name: 'Chakri (Admin)', email: 'chakri@gmail.com', password: DEMO_PASSWORD, role: 'ADMIN', token: 'demo-admin-jwt-token' },
  { id: 2, name: 'Ram (Quillbanyan)', email: 'ram_214@gmail.com', password: DEMO_PASSWORD, role: 'COMPANY', token: 'demo-ram-jwt-token' },
  { id: 3, name: 'Venki (Tamarind Orbit)', email: 'venki_387@gmail.com', password: DEMO_PASSWORD, role: 'COMPANY', token: 'demo-venki-jwt-token' },
  { id: 4, name: 'Prasanna (Monsoonbyte)', email: 'prasanna_562@gmail.com', password: DEMO_PASSWORD, role: 'COMPANY', token: 'demo-prasanna-jwt-token' },
  { id: 5, name: 'Nitya (Student)', email: 'nitya_123@gmail.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-nitya-jwt-token' },
  { id: 6, name: 'Swati Rajput (Student)', email: 'swatirajput@gmail.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-swati-jwt-token' },
  { id: 7, name: 'Abhinav (Student)', email: 'abhinav_789@gmail.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-abhinav-jwt-token' },
  { id: 8, name: 'Praval (Student)', email: 'praval_635@gmail.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-praval-jwt-token' },
  { id: 9, name: 'Srita (Student)', email: 'srita_842@gmail.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-srita-jwt-token' },
  { id: 10, name: 'Chakri (Admin)', email: 'kcr1606137@gmail.com', password: DEMO_PASSWORD, role: 'ADMIN', token: 'demo-admin-token-2' },
]

const DEFAULT_STUDENTS = [
  {
    id: 1,
    userId: 6,
    user: { id: 6, name: 'Swati Rajput', email: 'swatirajput@gmail.com' },
    college: COLLEGES[0],
    degree: 'B.Tech',
    branch: 'CSE',
    graduationYear: BATCH,
    cgpa: 7.80,
    phone: '9000000001',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Java', 'Spring Boot', 'SQL', 'JavaScript', 'React', 'Data Structures'),
  },
  {
    id: 2,
    userId: 8,
    user: { id: 8, name: 'Praval', email: 'praval_635@gmail.com' },
    college: COLLEGES[1],
    degree: 'B.Tech',
    branch: 'ECE',
    graduationYear: BATCH,
    cgpa: 7.15,
    phone: '9000000002',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Python', 'SQL', 'Linux', 'Docker'),
  },
  {
    id: 3,
    userId: 7,
    user: { id: 7, name: 'Abhinav', email: 'abhinav_789@gmail.com' },
    college: COLLEGES[2],
    degree: 'B.Tech',
    branch: 'ECE',
    graduationYear: BATCH,
    cgpa: 8.29,
    phone: '9000000003',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Python', 'SQL', 'Networking'),
  },
  {
    id: 4,
    userId: 9,
    user: { id: 9, name: 'Srita', email: 'srita_842@gmail.com' },
    college: COLLEGES[3],
    degree: 'B.Tech',
    branch: 'CSE',
    graduationYear: BATCH,
    cgpa: 7.50,
    phone: '9000000004',
    resumeUrl: 'https://example.com/resume',
    skills: skills('JavaScript', 'Figma'),
  },
  {
    id: 5,
    userId: 5,
    user: { id: 5, name: 'Nitya', email: 'nitya_123@gmail.com' },
    college: COLLEGES[0],
    degree: 'B.Tech',
    branch: 'CSE',
    graduationYear: BATCH,
    cgpa: 9.00,
    phone: '9000000005',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Java', 'Spring Boot', 'React', 'JavaScript', 'Data Structures'),
  },
  ...[
    ['Priya', 'CSE', 8.1, ['Java', 'SQL', 'Data Structures']],
    ['Harsha', 'IT', 7.8, ['Python', 'SQL', 'Machine Learning']],
    ['Prasamsa', 'IT', 8.8, ['AWS', 'Linux', 'Docker', 'Kubernetes']],
    ['Yashwant', 'EEE', 7.2, ['C++', 'Data Structures', 'Linux']],
    ['Teja', 'ECE', 7.9, ['Networking', 'Cybersecurity', 'Linux']],
    ['Bhargav Reddy', 'CSE', 6.9, ['Java', 'Selenium', 'SQL']],
    ['Chakradhar', 'IT', 8.4, ['SQL', 'Power BI', 'Python', 'Flutter']],
  ].map(([name, branch, cgpa, names], i) => ({
    id: 6 + i,
    userId: 21 + i,
    user: { id: 21 + i, name, email: sampleEmail(name, 21 + i) },
    college: COLLEGES[i % COLLEGES.length],
    degree: 'B.Tech',
    branch,
    graduationYear: BATCH,
    cgpa,
    phone: `90000000${String(6 + i).padStart(2, '0')}`,
    resumeUrl: 'https://example.com/resume',
    skills: skills(...names),
  })),
]

const DEFAULT_COMPANIES = [
  {
    id: 1,
    userId: 2,
    user: { id: 2, name: 'Ram', email: 'ram_214@gmail.com' },
    companyName: 'Quillbanyan',
    location: 'Hyderabad',
    website: 'https://example.com',
    description: 'Software development company',
  },
  {
    id: 2,
    userId: 3,
    user: { id: 3, name: 'Venki', email: 'venki_387@gmail.com' },
    companyName: 'Tamarind Orbit',
    location: 'Nagpur',
    website: 'https://example.com',
    description: 'Associate Technical Consultant',
  },
  {
    id: 3,
    userId: 4,
    user: { id: 4, name: 'Prasanna', email: 'prasanna_562@gmail.com' },
    companyName: 'Monsoonbyte',
    location: 'Bangalore',
    website: 'https://example.com',
    description: 'AI Engineer',
  },
  ...[
    ['Pepperlane', 'Pune', 'Online shop software'],
    ['Copper Kite', 'Chennai', 'Tools for delivery companies'],
    ['Lotus Lantern', 'Bengaluru', 'Learning apps'],
    ['Bluepaddy', 'Hyderabad', 'Software for farms'],
    ['Saffron Gear', 'Pune', 'Software for car makers'],
    ['Nimbu Cloud', 'Bengaluru', 'Cloud hosting'],
    ['Paperboat Pay', 'Mumbai', 'Payment software'],
    ['Teakwise', 'Kochi', 'Software for hospitals'],
    ['Ember Tide', 'Chennai', 'Energy data'],
  ].map(([companyName, location, description], i) => ({
    id: 4 + i,
    userId: 41 + i,
    user: { id: 41 + i, name: `${companyName} hiring team`, email: `jobs_${4 + i}@gmail.com` },
    companyName,
    location,
    website: 'https://example.com',
    description,
  })),
]

const FIRST_JOBS = [
  {
    id: 1,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Java Backend Developer',
    skills: skills('Java', 'Spring Boot', 'SQL'),
    description: 'Design and develop scalable microservices, REST APIs, and distributed architectures.',
    location: 'Hyderabad',
    salary: 1450000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0-2 years',
    deadline: dateIn(20),
    createdAt: '2026-08-01T10:00:00',
  },
  {
    id: 2,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'React Frontend Developer',
    skills: skills('JavaScript', 'React'),
    description: 'Build modern, responsive, and high-performance UI components with React, Redux, and modern CSS.',
    location: 'Hyderabad',
    salary: 1300000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0-2 years',
    deadline: dateIn(35),
    createdAt: '2026-08-02T11:00:00',
  },
  {
    id: 3,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Full Stack Developer',
    skills: skills('Java', 'Spring Boot', 'React'),
    description: 'Develop end-to-end web applications combining Spring Boot backends and React frontends.',
    location: 'Hyderabad',
    salary: 1600000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0-2 years',
    deadline: dateIn(40),
    createdAt: '2026-08-03T09:30:00',
  },
  {
    id: 4,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Python Developer',
    skills: skills('Python', 'SQL'),
    description: 'Create data-driven backends, automation pipelines, and scalable microservices.',
    location: 'Hyderabad',
    salary: 1350000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0-2 years',
    deadline: dateIn(15),
    createdAt: '2026-08-05T14:00:00',
  },
  {
    id: 5,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Software Development Engineer (SDE)',
    skills: skills('Java', 'Data Structures'),
    description: 'Write clean, efficient, and maintainable software for high-scale enterprise systems.',
    location: 'Hyderabad',
    salary: 1500000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0-2 years',
    deadline: dateIn(44),
    createdAt: '2026-08-06T10:15:00',
  },
  {
    id: 6,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Forward Deployed Engineer (FDE)',
    skills: skills('Java', 'React', 'SQL'),
    description: 'Work directly with customers to build, connect and launch our software in their own systems.',
    location: 'Hyderabad',
    salary: 1150000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0-2 years',
    deadline: dateIn(18),
    createdAt: '2026-08-07T12:00:00',
  },
  {
    id: 7,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Machine Learning Engineer',
    skills: skills('Python', 'Machine Learning'),
    description: 'Design, train, and deploy predictive ML models and neural architectures.',
    location: 'Hyderabad',
    salary: 2100000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.50,
    experienceRequired: '0-2 years',
    deadline: dateIn(47),
    createdAt: '2026-08-08T16:30:00',
  },
  {
    id: 8,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'DevOps Engineer',
    skills: skills('Docker', 'Kubernetes', 'Linux'),
    description: 'Manage CI/CD pipelines, container orchestration with Docker/K8s, and cloud infra.',
    location: 'Bengaluru',
    salary: 1750000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0-2 years',
    deadline: dateIn(30),
    createdAt: '2026-08-10T10:00:00',
  },
  {
    id: 9,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Cloud Engineer',
    skills: skills('Azure', 'Networking'),
    description: 'Architect, deploy, and maintain secure, highly available Azure cloud infrastructure.',
    location: 'Hyderabad',
    salary: 1800000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0-2 years',
    deadline: dateIn(49),
    createdAt: '2026-08-11T15:00:00',
  },
  {
    id: 10,
    companyId: 2,
    company: DEFAULT_COMPANIES[1],
    title: 'Database Administrator',
    skills: skills('SQL', 'Linux'),
    description: 'Optimize relational database performance, manage high-availability clusters and backups.',
    location: 'Hyderabad',
    salary: 1200000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0',
    deadline: dateIn(25),
    createdAt: '2026-08-12T09:00:00',
  },
  {
    id: 11,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'QA Automation Engineer',
    skills: skills('Java', 'Selenium'),
    description: 'Develop automated testing frameworks using Selenium, JUnit, and Cypress.',
    location: 'Hyderabad',
    salary: 1050000,
    jobType: 'FULL_TIME',
    minimumCgpa: 6.50,
    experienceRequired: '0',
    deadline: dateIn(32),
    createdAt: '2026-08-12T11:30:00',
  },
  {
    id: 12,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'Cybersecurity Analyst',
    skills: skills('Networking', 'Cybersecurity'),
    description: 'Perform vulnerability assessments, network security audits, and penetration testing.',
    location: 'Hyderabad',
    salary: 1900000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0',
    deadline: dateIn(42),
    createdAt: '2026-08-13T14:00:00',
  },
  {
    id: 13,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'Mobile App Developer',
    skills: skills('Flutter'),
    description: 'Build native and cross-platform mobile applications using Flutter and React Native.',
    location: 'Hyderabad',
    salary: 1400000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0',
    deadline: dateIn(45),
    createdAt: '2026-08-14T10:00:00',
  },
  {
    id: 14,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'UI/UX Designer',
    skills: skills('Figma'),
    description: 'Create wireframes, user journeys, interactive prototypes, and design systems in Figma.',
    location: 'Hyderabad',
    salary: 1100000,
    jobType: 'FULL_TIME',
    minimumCgpa: 6.50,
    experienceRequired: '0',
    deadline: dateIn(38),
    createdAt: '2026-08-15T13:00:00',
  },
  {
    id: 15,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'System Engineer',
    skills: skills('Linux', 'Networking'),
    description: 'Configure, maintain, and monitor enterprise server infrastructure and networks.',
    location: 'Hyderabad',
    salary: 1250000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0',
    deadline: dateIn(50),
    createdAt: '2026-08-16T16:00:00',
  },
]

// A season as large as a real one: 78 open jobs, none open for more than 50 days, and 14 that have closed
const MORE_ROLES = [
  ...FIRST_JOBS,
  { title: 'Business Analyst', skills: skills('SQL', 'Power BI'), salary: 950000, minimumCgpa: 7, description: 'Turn business questions into clear reports.' },
  { title: 'C++ Developer', skills: skills('C++', 'Data Structures'), salary: 1550000, minimumCgpa: 7, description: 'Write fast code for devices and engines.' },
  { title: 'AWS Engineer', skills: skills('AWS', 'Linux'), salary: 1650000, minimumCgpa: 7.5, description: 'Run and secure services on AWS.' },
  { title: 'Graduate Trainee', skills: [], salary: 600000, minimumCgpa: 6.5, description: 'Six months of training, then a place in one of the teams.' },
  { title: 'Data Engineer', skills: skills('Python', 'SQL'), salary: 1400000, minimumCgpa: 7.5, description: 'Build the pipelines that feed reports and models.' },
  { title: 'Frontend Intern', skills: skills('JavaScript'), salary: 360000, minimumCgpa: 6.5, jobType: 'INTERNSHIP', description: 'Build small features with a mentor.' },
  { title: 'Embedded Developer', skills: skills('C'), salary: 1150000, minimumCgpa: 7, description: 'Write the C code inside small devices.' },
  { title: 'Container Engineer', skills: skills('Docker', 'Linux'), salary: 1250000, minimumCgpa: 7, description: 'Pack applications so that they run anywhere.' },
  { title: 'Platform Engineer', skills: skills('Kubernetes', 'Linux'), salary: 1600000, minimumCgpa: 7.5, description: 'Keep many copies of an application running.' },
  { title: 'Network Engineer', skills: skills('Networking'), salary: 900000, minimumCgpa: 6.5, description: 'Keep offices and data centres connected.' },
]
const moreJob = (n, id, company, deadline) => {
  const role = MORE_ROLES[(n * 7) % MORE_ROLES.length]
  return { jobType: 'FULL_TIME', ...role, id, companyId: company.id, company, location: company.location, experienceRequired: '0-1 years', deadline }
}
const DEFAULT_JOBS = [
  ...FIRST_JOBS,
  ...Array.from({ length: 63 }, (_, n) => moreJob(n, 16 + n, DEFAULT_COMPANIES[3 + (n % 9)], dateIn(1 + ((n * 11) % 50)))),
  ...Array.from({ length: 14 }, (_, n) => moreJob(n + 2, 79 + n, DEFAULT_COMPANIES[n % 12], dateIn(-2 - n * 3))),
]

const FIRST_APPLICATIONS = [
  {
    id: 1,
    studentId: 1,
    student: DEFAULT_STUDENTS[0],
    jobId: 13,
    job: DEFAULT_JOBS[12],
    status: 'PENDING',
    appliedAt: `${dateIn(-6)}T10:30:00`,
  },
  {
    id: 2,
    studentId: 1,
    student: DEFAULT_STUDENTS[0],
    jobId: 10,
    job: DEFAULT_JOBS[9],
    status: 'SHORTLISTED',
    appliedAt: `${dateIn(-9)}T10:30:00`,
  },
  {
    id: 3,
    studentId: 2,
    student: DEFAULT_STUDENTS[1],
    jobId: 10,
    job: DEFAULT_JOBS[9],
    status: 'SELECTED',
    appliedAt: `${dateIn(-4)}T10:30:00`,
  },
  {
    id: 4,
    studentId: 3,
    student: DEFAULT_STUDENTS[2],
    jobId: 4,
    job: DEFAULT_JOBS[3],
    status: 'PENDING',
    appliedAt: `${dateIn(-3)}T10:30:00`,
  },
  {
    id: 5,
    studentId: 4,
    student: DEFAULT_STUDENTS[3],
    jobId: 14,
    job: DEFAULT_JOBS[13],
    status: 'SHORTLISTED',
    appliedAt: `${dateIn(-5)}T10:30:00`,
  },
  {
    id: 6,
    studentId: 5,
    student: DEFAULT_STUDENTS[4],
    jobId: 2,
    job: DEFAULT_JOBS[1],
    status: 'PENDING',
    appliedAt: `${dateIn(-2)}T10:30:00`,
  },
]

// How the closed jobs ended for these students. Nobody applies twice at one company or gets two offers.
// Swati has no application at Quillbanyan, so a visitor can make it. The open jobs fill up in seasonData.js.
const DEFAULT_APPLICATIONS = [
  ...FIRST_APPLICATIONS,
  ...[
    [6, 5, 'PENDING', 1],
    [7, 4, 'PENDING', 2],
    [12, 6, 'SELECTED', 8],
    [8, 79, 'SELECTED', 40],
    [10, 79, 'SELECTED', 40],
  ].map(([studentId, jobId, status, days], i) => ({
    id: FIRST_APPLICATIONS.length + 1 + i,
    studentId,
    student: DEFAULT_STUDENTS.find((s) => s.id === studentId),
    jobId,
    job: DEFAULT_JOBS.find((j) => j.id === jobId),
    status,
    appliedAt: `${dateIn(-days)}T09:30:00`,
  })),
]
for (const [i, job] of DEFAULT_JOBS.filter((j) => j.deadline < dateIn(0)).entries()) {
  for (const student of DEFAULT_STUDENTS) {
    const own = DEFAULT_APPLICATIONS.filter((a) => a.studentId === student.id)
    if ((job.id * 7 + student.id * 3) % 5 > 1 || student.cgpa < job.minimumCgpa) continue
    if (own.some((a) => a.job.companyId === job.companyId) || (student.id === 1 && job.companyId === 1)) continue
    const free = student.id !== 1 && !own.some((a) => a.status === 'SELECTED')
    DEFAULT_APPLICATIONS.push({
      id: DEFAULT_APPLICATIONS.length + 1,
      studentId: student.id,
      student,
      jobId: job.id,
      job,
      status: free && (i + student.id) % 2 ? 'SELECTED' : 'REJECTED',
      appliedAt: `${dateIn(-45 - (i % 9))}T09:00:00`,
    })
  }
}
function getFromStorage(key, fallback) {
  try {
    const item = localStorage.getItem(key)
    if (!item) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }
    return JSON.parse(item)
  } catch {
    return fallback
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save to storage', e)
  }
}

// The large part of the season stays in memory. Only what a visitor changes or deletes in it is stored.
const SEASON = buildSeason({
  first: { students: DEFAULT_STUDENTS, jobs: DEFAULT_JOBS, applications: DEFAULT_APPLICATIONS },
  sampleSkills: SAMPLE_SKILLS,
  dateIn,
})
const seasonText = Object.fromEntries(
  Object.entries(SEASON).map(([kind, rows]) => [kind, new Map(rows.map((row) => [row.id, JSON.stringify(row)]))])
)
const seasonChanges = () => getFromStorage(STORAGE_KEYS.SEASON, {})

function getRows(kind, key, fallback) {
  const { deleted = [], changed = {} } = seasonChanges()[kind] || {}
  const gone = new Set(deleted)
  const rows = []
  // A fresh copy every time, as if it came out of storage, so that callers may change it
  for (const [id, text] of seasonText[kind]) if (!gone.has(id)) rows.push(changed[id] || JSON.parse(text))
  return [...getFromStorage(key, fallback), ...rows]
}

function saveRows(kind, key, data) {
  const original = seasonText[kind]
  const kept = new Set(data.map((row) => row.id))
  const changed = {}
  for (const row of data) if (original.has(row.id) && JSON.stringify(row) !== original.get(row.id)) changed[row.id] = row
  saveToStorage(STORAGE_KEYS.SEASON, {
    ...seasonChanges(),
    [kind]: { deleted: [...original.keys()].filter((id) => !kept.has(id)), changed },
  })
  saveToStorage(key, data.filter((row) => !original.has(row.id)))
}

/** Shown on the page, so people can try the second step of a login without a phone. */
export const SAMPLE_CODE = '246810'

/** A sample student for visitors who want to look around without an account. */
export const SAMPLE_STUDENT_SESSION = { id: 6, name: 'Swati Rajput (Student)', email: 'swatirajput@gmail.com', role: 'STUDENT', token: 'demo-6' }

/** One sample account for every login page. */
export const SAMPLE_SESSIONS = {
  Student: SAMPLE_STUDENT_SESSION,
  Company: { id: 2, name: 'Ram (Quillbanyan)', email: 'ram_214@gmail.com', role: 'COMPANY', token: 'demo-2' },
  Admin: { id: 1, name: 'Chakri (Admin)', email: 'chakri@gmail.com', role: 'ADMIN', token: 'demo-1' },
}

// Someone who is still signed in to a sample account under an earlier name gets today's name
const signedIn = JSON.parse(localStorage.getItem('user') || 'null')
const today = Object.values(SAMPLE_SESSIONS).find((s) => s.token === signedIn?.token)
if (today && today.email !== signedIn.email) localStorage.setItem('user', JSON.stringify({ ...signedIn, name: today.name, email: today.email }))

export const SAMPLE_JOBS = DEFAULT_JOBS

export const MockStore = {
  getUsers: () => {
    const stored = getFromStorage(STORAGE_KEYS.USERS, DEFAULT_USERS)
    let modified = false

    // Guarantee that every user in DEFAULT_USERS has exact password and role in storage
    const merged = DEFAULT_USERS.map((defUser) => {
      const found = Array.isArray(stored)
        ? stored.find((s) => s.email?.toLowerCase() === defUser.email.toLowerCase())
        : null

      if (!found) {
        modified = true
        return { ...defUser }
      }

      if (
        found.password !== defUser.password ||
        found.role !== defUser.role ||
        found.id !== defUser.id
      ) {
        modified = true
        return {
          ...found,
          id: defUser.id,
          role: defUser.role,
          password: defUser.password,
          name: defUser.name,
        }
      }
      return found
    })

    if (modified || !Array.isArray(stored) || stored.length !== DEFAULT_USERS.length) {
      saveToStorage(STORAGE_KEYS.USERS, merged)
    }
    // Students who signed up in sample mode. Their real password is never stored.
    const signedUp = MockStore.getStudents()
      .filter((s) => !merged.some((u) => u.email.toLowerCase() === s.user?.email?.toLowerCase()))
      .map((s) => ({ id: s.userId, name: s.user?.name, email: s.user?.email || '', role: 'STUDENT', password: DEMO_PASSWORD }))
    return [...merged, ...signedUp]
  },
  getStudents: () => getRows('students', STORAGE_KEYS.STUDENTS, DEFAULT_STUDENTS),
  saveStudents: (data) => saveRows('students', STORAGE_KEYS.STUDENTS, data),
  getCompanies: () => getRows('companies', STORAGE_KEYS.COMPANIES, DEFAULT_COMPANIES),
  saveCompanies: (data) => saveRows('companies', STORAGE_KEYS.COMPANIES, data),
  getJobs: () => getRows('jobs', STORAGE_KEYS.JOBS, DEFAULT_JOBS),
  saveJobs: (data) => saveRows('jobs', STORAGE_KEYS.JOBS, data),
  getApplications: () => getRows('applications', STORAGE_KEYS.APPLICATIONS, DEFAULT_APPLICATIONS),
  saveApplications: (data) => saveRows('applications', STORAGE_KEYS.APPLICATIONS, data),
  resetDemoData: () => {
    localStorage.removeItem(STORAGE_KEYS.SEASON)
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS))
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(DEFAULT_STUDENTS))
    localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(DEFAULT_COMPANIES))
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(DEFAULT_JOBS))
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(DEFAULT_APPLICATIONS))
  },
}
