// Interactive Mock Storage for Live GitHub Pages Demo Mode

const STORAGE_KEYS = {
  USERS: 'spm_auth_v2_users',
  STUDENTS: 'spm_auth_v2_students',
  COMPANIES: 'spm_auth_v2_companies',
  JOBS: 'spm_clean_production_v1_jobs',
  APPLICATIONS: 'spm_clean_production_v1_applications',
}

const DEFAULT_USERS = [
  { id: 1, name: 'Chakri (Admin)', email: 'chakri@gmail.com', password: 'chakri123', role: 'ADMIN', token: 'demo-admin-jwt-token' },
  { id: 2, name: 'Rohan (Microsoft)', email: 'rohan@example.com', password: 'rohan123', role: 'COMPANY', token: 'demo-rohan-jwt-token' },
  { id: 3, name: 'Vikram (Perficient)', email: 'vikram@example.com', password: 'vikram123', role: 'COMPANY', token: 'demo-vikram-jwt-token' },
  { id: 4, name: 'Leela (Accenture)', email: 'leela@example.com', password: 'leela123', role: 'COMPANY', token: 'demo-leela-jwt-token' },
  { id: 5, name: 'Diya (Student)', email: 'diya@example.com', password: 'diya123', role: 'STUDENT', token: 'demo-diya-jwt-token' },
  { id: 6, name: 'Tara (Student)', email: 'tara@example.com', password: 'tara123', role: 'STUDENT', token: 'demo-tara-jwt-token' },
  { id: 7, name: 'Ishan (Student)', email: 'ishan@example.com', password: 'ishan123', role: 'STUDENT', token: 'demo-ishan-jwt-token' },
  { id: 8, name: 'Kabir (Student)', email: 'kabir@example.com', password: 'kabir123', role: 'STUDENT', token: 'demo-kabir-jwt-token' },
  { id: 9, name: 'Meera (Student)', email: 'meera@example.com', password: 'meera123', role: 'STUDENT', token: 'demo-meera-jwt-token' },
  { id: 10, name: 'Chakri (Admin)', email: 'kcr1606137@gmail.com', password: 'chakri123', role: 'ADMIN', token: 'demo-admin-token-2' },
]

export const PORTAL_CREDENTIALS = {
  ADMIN: [
    { name: 'Chakri (Admin)', email: 'chakri@gmail.com', password: 'chakri123', role: 'ADMIN' },
    { name: 'Chakri (Admin)', email: 'kcr1606137@gmail.com', password: 'chakri123', role: 'ADMIN' },
  ],
  COMPANY: [
    { name: 'Rohan (Microsoft)', email: 'rohan@example.com', password: 'rohan123', company: 'Microsoft', role: 'COMPANY' },
    { name: 'Vikram (Perficient)', email: 'vikram@example.com', password: 'vikram123', company: 'Perficient', role: 'COMPANY' },
    { name: 'Leela (Accenture)', email: 'leela@example.com', password: 'leela123', company: 'Accenture', role: 'COMPANY' },
  ],
  STUDENT: [
    { name: 'Tara', email: 'tara@example.com', password: 'tara123', college: 'Sample Institute of Technology', branch: 'CSE', role: 'STUDENT' },
    { name: 'Kabir', email: 'kabir@example.com', password: 'kabir123', college: 'Sample Engineering College', branch: 'ECE', role: 'STUDENT' },
    { name: 'Ishan', email: 'ishan@example.com', password: 'ishan123', college: 'Sample College of Engineering', branch: 'ECE', role: 'STUDENT' },
    { name: 'Meera', email: 'meera@example.com', password: 'meera123', college: 'Sample Technical University', branch: 'CSE', role: 'STUDENT' },
    { name: 'Diya', email: 'diya@example.com', password: 'diya123', college: 'Sample Institute of Technology', branch: 'CSE', role: 'STUDENT' },
  ],
}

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
  },
]

const DEFAULT_COMPANIES = [
  {
    id: 1,
    userId: 2,
    user: { id: 2, name: 'Rohan', email: 'rohan@example.com' },
    companyName: 'Microsoft',
    location: 'Hyderabad',
    website: 'https://www.microsoft.com/en-in/',
    description: 'Software development company',
  },
  {
    id: 2,
    userId: 3,
    user: { id: 3, name: 'Vikram', email: 'vikram@example.com' },
    companyName: 'Perficient',
    location: 'Nagpur',
    website: 'https://www.perficient.com/',
    description: 'Associate Technical Consultant',
  },
  {
    id: 3,
    userId: 4,
    user: { id: 4, name: 'Leela', email: 'leela@example.com' },
    companyName: 'Accenture',
    location: 'Bangalore',
    website: 'https://www.accenture.com/in-en',
    description: 'AI Engineer',
  },
]

const DEFAULT_JOBS = [
  {
    id: 1,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Java Backend Developer',
    description: 'Design and develop scalable microservices, REST APIs, and distributed architectures.',
    location: 'Hyderabad',
    salary: 1450000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0-2 years',
    deadline: '2026-09-30',
    createdAt: '2026-08-01T10:00:00',
  },
  {
    id: 2,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'React Frontend Developer',
    description: 'Build modern, responsive, and high-performance UI components with React, Redux, and modern CSS.',
    location: 'Hyderabad',
    salary: 1300000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0-2 years',
    deadline: '2026-10-15',
    createdAt: '2026-08-02T11:00:00',
  },
  {
    id: 3,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Full Stack Developer',
    description: 'Develop end-to-end web applications combining Spring Boot backends and React frontends.',
    location: 'Hyderabad',
    salary: 1600000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0-2 years',
    deadline: '2026-10-20',
    createdAt: '2026-08-03T09:30:00',
  },
  {
    id: 4,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Python Developer',
    description: 'Create data-driven backends, automation pipelines, and scalable microservices.',
    location: 'Hyderabad',
    salary: 1350000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0-2 years',
    deadline: '2026-09-25',
    createdAt: '2026-08-05T14:00:00',
  },
  {
    id: 5,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Software Engineer',
    description: 'Write clean, efficient, and maintainable software for high-scale enterprise systems.',
    location: 'Hyderabad',
    salary: 1500000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0-2 years',
    deadline: '2026-10-31',
    createdAt: '2026-08-06T10:15:00',
  },
  {
    id: 6,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Data Analyst',
    description: 'Extract, transform, and visualize complex business datasets with SQL and BI dashboards.',
    location: 'Hyderabad',
    salary: 1150000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0-2 years',
    deadline: '2026-09-28',
    createdAt: '2026-08-07T12:00:00',
  },
  {
    id: 7,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Machine Learning Engineer',
    description: 'Design, train, and deploy predictive ML models and neural architectures.',
    location: 'Hyderabad',
    salary: 2100000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.50,
    experienceRequired: '0-2 years',
    deadline: '2026-11-15',
    createdAt: '2026-08-08T16:30:00',
  },
  {
    id: 8,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'DevOps Engineer',
    description: 'Manage CI/CD pipelines, container orchestration with Docker/K8s, and cloud infra.',
    location: 'Bengaluru',
    salary: 1750000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0-2 years',
    deadline: '2026-10-10',
    createdAt: '2026-08-10T10:00:00',
  },
  {
    id: 9,
    companyId: 1,
    company: DEFAULT_COMPANIES[0],
    title: 'Cloud Engineer',
    description: 'Architect, deploy, and maintain secure, highly available Azure cloud infrastructure.',
    location: 'Hyderabad',
    salary: 1800000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0-2 years',
    deadline: '2026-11-30',
    createdAt: '2026-08-11T15:00:00',
  },
  {
    id: 10,
    companyId: 2,
    company: DEFAULT_COMPANIES[1],
    title: 'Database Administrator',
    description: 'Optimize relational database performance, manage high-availability clusters and backups.',
    location: 'Hyd',
    salary: 1200000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0',
    deadline: '2026-10-05',
    createdAt: '2026-08-12T09:00:00',
  },
  {
    id: 11,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'QA Automation Engineer',
    description: 'Develop automated testing frameworks using Selenium, JUnit, and Cypress.',
    location: 'Hyd',
    salary: 1050000,
    jobType: 'FULL_TIME',
    minimumCgpa: 6.50,
    experienceRequired: '0',
    deadline: '2026-10-12',
    createdAt: '2026-08-12T11:30:00',
  },
  {
    id: 12,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'Cybersecurity Analyst',
    description: 'Perform vulnerability assessments, network security audits, and penetration testing.',
    location: 'Hyd',
    salary: 1900000,
    jobType: 'FULL_TIME',
    minimumCgpa: 8.00,
    experienceRequired: '0',
    deadline: '2026-11-05',
    createdAt: '2026-08-13T14:00:00',
  },
  {
    id: 13,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'Mobile App Developer',
    description: 'Build native and cross-platform mobile applications using Flutter and React Native.',
    location: 'Hyd',
    salary: 1400000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.50,
    experienceRequired: '0',
    deadline: '2026-10-25',
    createdAt: '2026-08-14T10:00:00',
  },
  {
    id: 14,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'UI/UX Designer',
    description: 'Create wireframes, user journeys, interactive prototypes, and design systems in Figma.',
    location: 'Hyd',
    salary: 1100000,
    jobType: 'FULL_TIME',
    minimumCgpa: 6.50,
    experienceRequired: '0',
    deadline: '2026-10-18',
    createdAt: '2026-08-15T13:00:00',
  },
  {
    id: 15,
    companyId: 3,
    company: DEFAULT_COMPANIES[2],
    title: 'System Engineer',
    description: 'Configure, maintain, and monitor enterprise server infrastructure and networks.',
    location: 'Hyd',
    salary: 1250000,
    jobType: 'FULL_TIME',
    minimumCgpa: 7.00,
    experienceRequired: '0',
    deadline: '2026-11-20',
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
    jobId: 8,
    job: DEFAULT_JOBS[7],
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
    return merged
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
