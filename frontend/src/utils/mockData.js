// Interactive Mock Storage for Live GitHub Pages Demo Mode

const STORAGE_KEYS = {
  USERS: 'spm_demo_v6_users',
  STUDENTS: 'spm_demo_v6_students',
  COMPANIES: 'spm_demo_v6_companies',
  JOBS: 'spm_demo_v6_jobs',
  APPLICATIONS: 'spm_demo_v6_applications',
}

// Keeps the sample jobs open no matter when the demo is viewed
const daysFromNow = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Only for the in-browser demo data; it is public and must never be used on a real backend
const DEMO_PASSWORD = 'demo-only'

export const SAMPLE_SKILLS = [
  'Java', 'Spring Boot', 'Python', 'JavaScript', 'React', 'SQL', 'Data Structures', 'Machine Learning', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'Linux', 'Networking', 'Cybersecurity', 'Selenium', 'Flutter', 'Figma', 'Power BI', 'C++',
].map((name, i) => ({ id: i + 1, name }))

const skills = (...names) => SAMPLE_SKILLS.filter((s) => names.includes(s.name))

const DEFAULT_USERS = [
  { id: 1, name: 'Chakri (Admin)', email: 'chakri@gmail.com', password: DEMO_PASSWORD, role: 'ADMIN', token: 'demo-admin-jwt-token' },
  { id: 2, name: 'Rohan (Quillbanyan)', email: 'rohan@example.com', password: DEMO_PASSWORD, role: 'COMPANY', token: 'demo-rohan-jwt-token' },
  { id: 3, name: 'Vikram (Tamarind Orbit)', email: 'vikram@example.com', password: DEMO_PASSWORD, role: 'COMPANY', token: 'demo-vikram-jwt-token' },
  { id: 4, name: 'Leela (Monsoonbyte)', email: 'leela@example.com', password: DEMO_PASSWORD, role: 'COMPANY', token: 'demo-leela-jwt-token' },
  { id: 5, name: 'Diya (Student)', email: 'diya@example.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-diya-jwt-token' },
  { id: 6, name: 'Tara (Student)', email: 'tara@example.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-tara-jwt-token' },
  { id: 7, name: 'Ishan (Student)', email: 'ishan@example.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-ishan-jwt-token' },
  { id: 8, name: 'Kabir (Student)', email: 'kabir@example.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-kabir-jwt-token' },
  { id: 9, name: 'Meera (Student)', email: 'meera@example.com', password: DEMO_PASSWORD, role: 'STUDENT', token: 'demo-meera-jwt-token' },
  { id: 10, name: 'Chakri (Admin)', email: 'kcr1606137@gmail.com', password: DEMO_PASSWORD, role: 'ADMIN', token: 'demo-admin-token-2' },
]

const DEFAULT_STUDENTS = [
  {
    id: 1,
    userId: 6,
    user: { id: 6, name: 'Tara', email: 'tara@example.com' },
    college: 'Sample Institute of Technology',
    degree: 'B.Tech',
    branch: 'CSE',
    graduationYear: 2025,
    cgpa: 8.50,
    phone: '9000000001',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Java', 'Spring Boot', 'SQL', 'JavaScript', 'React', 'Networking'),
  },
  {
    id: 2,
    userId: 8,
    user: { id: 8, name: 'Kabir', email: 'kabir@example.com' },
    college: 'Sample Engineering College',
    degree: 'B.Tech',
    branch: 'ECE',
    graduationYear: 2026,
    cgpa: 7.15,
    phone: '9000000002',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Python', 'SQL', 'Linux', 'Docker'),
  },
  {
    id: 3,
    userId: 7,
    user: { id: 7, name: 'Ishan', email: 'ishan@example.com' },
    college: 'Sample College of Engineering',
    degree: 'B.Tech',
    branch: 'ECE',
    graduationYear: 2026,
    cgpa: 8.29,
    phone: '9000000003',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Python', 'SQL', 'Networking'),
  },
  {
    id: 4,
    userId: 9,
    user: { id: 9, name: 'Meera', email: 'meera@example.com' },
    college: 'Sample Technical University',
    degree: 'BTech',
    branch: 'CSE',
    graduationYear: 2026,
    cgpa: 7.50,
    phone: '9000000004',
    resumeUrl: 'https://example.com/resume',
    skills: skills('JavaScript', 'Figma'),
  },
  {
    id: 5,
    userId: 5,
    user: { id: 5, name: 'Diya', email: 'diya@example.com' },
    college: 'Sample Institute of Technology',
    degree: 'B.Tech',
    branch: 'CSE',
    graduationYear: 2025,
    cgpa: 9.00,
    phone: '9000000005',
    resumeUrl: 'https://example.com/resume',
    skills: skills('Java', 'Spring Boot', 'React', 'JavaScript', 'Data Structures'),
  },
]

const DEFAULT_COMPANIES = [
  {
    id: 1,
    userId: 2,
    user: { id: 2, name: 'Rohan', email: 'rohan@example.com' },
    companyName: 'Quillbanyan',
    location: 'Hyderabad',
    website: 'https://example.com',
    description: 'Software development company',
  },
  {
    id: 2,
    userId: 3,
    user: { id: 3, name: 'Vikram', email: 'vikram@example.com' },
    companyName: 'Tamarind Orbit',
    location: 'Nagpur',
    website: 'https://example.com',
    description: 'Associate Technical Consultant',
  },
  {
    id: 3,
    userId: 4,
    user: { id: 4, name: 'Leela', email: 'leela@example.com' },
    companyName: 'Monsoonbyte',
    location: 'Bangalore',
    website: 'https://example.com',
    description: 'AI Engineer',
  },
]

const DEFAULT_JOBS = [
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
    deadline: daysFromNow(20),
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
    deadline: daysFromNow(35),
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
    deadline: daysFromNow(40),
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
    deadline: daysFromNow(15),
    createdAt: '2026-08-05T14:00:00',
  },
  {
    id: 5,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Software Engineer',
    skills: skills('Java', 'Data Structures'),
    description: 'Write clean, efficient, and maintainable software for high-scale enterprise systems.',
    location: 'Hyderabad',
    salary: 1500000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0-2 years',
    deadline: daysFromNow(51),
    createdAt: '2026-08-06T10:15:00',
  },
  {
    id: 6,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Data Analyst',
    skills: skills('SQL', 'Power BI'),
    description: 'Extract, transform, and visualize complex business datasets with SQL and BI dashboards.',
    location: 'Hyderabad',
    salary: 1150000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0-2 years',
    deadline: daysFromNow(18),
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
    deadline: daysFromNow(66),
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
    deadline: daysFromNow(30),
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
    deadline: daysFromNow(81),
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
    deadline: daysFromNow(25),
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
    deadline: daysFromNow(32),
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
    deadline: daysFromNow(56),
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
    deadline: daysFromNow(45),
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
    deadline: daysFromNow(38),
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
    deadline: daysFromNow(71),
    createdAt: '2026-08-16T16:00:00',
  },
]

const DEFAULT_APPLICATIONS = [
  {
    id: 1,
    studentId: 1,
    student: DEFAULT_STUDENTS[0],
    jobId: 1,
    job: DEFAULT_JOBS[0],
    status: 'SELECTED',
    appliedAt: '2026-08-15T10:30:00',
  },
  {
    id: 2,
    studentId: 1,
    student: DEFAULT_STUDENTS[0],
    jobId: 3,
    job: DEFAULT_JOBS[2],
    status: 'SHORTLISTED',
    appliedAt: '2026-08-10T14:15:00',
  },
  {
    id: 3,
    studentId: 2,
    student: DEFAULT_STUDENTS[1],
    jobId: 10,
    job: DEFAULT_JOBS[9],
    status: 'SELECTED',
    appliedAt: '2026-08-12T09:00:00',
  },
  {
    id: 4,
    studentId: 3,
    student: DEFAULT_STUDENTS[2],
    jobId: 4,
    job: DEFAULT_JOBS[3],
    status: 'PENDING',
    appliedAt: '2026-08-14T16:00:00',
  },
  {
    id: 5,
    studentId: 4,
    student: DEFAULT_STUDENTS[3],
    jobId: 14,
    job: DEFAULT_JOBS[13],
    status: 'SHORTLISTED',
    appliedAt: '2026-08-16T11:00:00',
  },
  {
    id: 6,
    studentId: 5,
    student: DEFAULT_STUDENTS[4],
    jobId: 2,
    job: DEFAULT_JOBS[1],
    status: 'PENDING',
    appliedAt: '2026-08-16T12:30:00',
  },
]

function getFromStorage(key, fallback) {
  try {
    const item = localStorage.getItem(key)
    if (!item) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }
    return JSON.parse(item)
  } catch (e) {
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

/** A sample student for visitors who want to look around without an account. */
/** Shown on the page, so people can try the second step of a login without a phone. */
export const SAMPLE_CODE = '246810'

export const SAMPLE_STUDENT_SESSION = { id: 6, name: 'Tara (Student)', email: 'tara@example.com', role: 'STUDENT', token: 'demo-6' }

/** One sample account for every login page. */
export const SAMPLE_SESSIONS = {
  Student: SAMPLE_STUDENT_SESSION,
  Company: { id: 2, name: 'Rohan (Quillbanyan)', email: 'rohan@example.com', role: 'COMPANY', token: 'demo-2' },
  Admin: { id: 1, name: 'Chakri (Admin)', email: 'chakri@gmail.com', role: 'ADMIN', token: 'demo-1' },
}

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
  getStudents: () => getFromStorage(STORAGE_KEYS.STUDENTS, DEFAULT_STUDENTS),
  saveStudents: (data) => saveToStorage(STORAGE_KEYS.STUDENTS, data),
  getCompanies: () => getFromStorage(STORAGE_KEYS.COMPANIES, DEFAULT_COMPANIES),
  saveCompanies: (data) => saveToStorage(STORAGE_KEYS.COMPANIES, data),
  getJobs: () => getFromStorage(STORAGE_KEYS.JOBS, DEFAULT_JOBS),
  saveJobs: (data) => saveToStorage(STORAGE_KEYS.JOBS, data),
  getApplications: () => getFromStorage(STORAGE_KEYS.APPLICATIONS, DEFAULT_APPLICATIONS),
  saveApplications: (data) => saveToStorage(STORAGE_KEYS.APPLICATIONS, data),
  resetDemoData: () => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS))
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(DEFAULT_STUDENTS))
    localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(DEFAULT_COMPANIES))
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(DEFAULT_JOBS))
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(DEFAULT_APPLICATIONS))
  },
}
