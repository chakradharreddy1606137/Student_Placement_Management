import axios from 'axios'
import { jobReach } from './board'
import { MockStore, SAMPLE_CODE, SAMPLE_SKILLS } from './mockData'
import { daysLeft, isOpen, MAX_OPEN_DAYS } from './placement'
import { retryDelay } from './retry'

export const getActiveApiUrl = () => {
  if (typeof window !== 'undefined') {
    const custom = localStorage.getItem('spm_custom_api_url')
    if (custom) return custom.trim().replace(/\/+$/, '')
  }
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.trim().replace(/\/+$/, '')
  }
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return 'http://localhost:8083'
  }
  return ''
}

const SAMPLE_TOKEN = 'demo-' // real tokens start with "ey"

const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

/** True when the user logged in with sample data because the server was offline. */
export const isDemoMode = () => {
  const session = getSession()
  return Boolean(session) && (!session.token || session.token.startsWith(SAMPLE_TOKEN))
}

// Whether the server can be used: null until the first check ends
let serverUp = null
let checking = null
let lastCheck = 0

/** Asks the server if it is ready. Also wakes it up when the host has put it to sleep. */
export const checkServer = () => {
  if (!checking) {
    lastCheck = Date.now()
    checking = axios
      .get(`${getActiveApiUrl()}/api/health`, { timeout: 8000 })
      .then((res) => res.data?.database === 'CONNECTED')
      .catch(() => false)
      .then((up) => {
        serverUp = serverUp || up
        checking = null
      })
  }
  return checking
}

/** A real login always talks to the server, so nobody mistakes sample data for their own. */
const shouldUseSample = async (config) => {
  if (!getActiveApiUrl()) return true
  const isAuth = config.url?.includes('/api/auth/')
  if (!isAuth && getSession()) return isDemoMode()
  if (serverUp === null) await checkServer()
  else if (!serverUp && Date.now() - lastCheck > 10000) checkServer()
  return !serverUp
}

const answerFromSample = async (config) => {
  try {
    return { ...handleMockRequest(config), isMock: true }
  } catch (err) {
    err.isMock = true
    if (config.url?.includes('/api/auth/login') && err.response?.status === 401) {
      err.response.data.message =
        'The server is not responding, so only sample accounts work right now. If you have your own account, try again in a minute.'
    }
    throw err
  }
}

const axiosInstance = axios.create({
  baseURL: getActiveApiUrl() || undefined,
  timeout: 45000, // on busy days hundreds of students log in together
})

axiosInstance.interceptors.request.use(async (config) => {
  // The pass from a login that still has to link a phone. Only the real server gives one.
  if (config.setupPass) {
    config.baseURL = getActiveApiUrl()
    config.headers.Authorization = `Bearer ${config.setupPass}`
    return config
  }
  if (await shouldUseSample(config)) {
    config.adapter = answerFromSample
    return config
  }
  config.baseURL = getActiveApiUrl()
  const token = getSession()?.token
  if (token && !token.startsWith(SAMPLE_TOKEN)) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Mock Response Handler for Live Demo Mode / Offline Backend
function handleMockRequest(config) {
  const rawUrl = (config.url || '').toLowerCase()
  const cleanUrl = rawUrl.split('?')[0].replace(/^https?:\/\/[^/]+/, '')
  const method = (config.method || 'get').toLowerCase()
  let data = config.data

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      // keep as string
    }
  }

  const storedUserStr = localStorage.getItem('user')
  const currentUser = storedUserStr ? JSON.parse(storedUserStr) : null

  // 1. Auth Login
  if (cleanUrl.includes('/api/auth/login') && method === 'post') {
    const emailLower = (data?.email || '').trim().toLowerCase()
    const passwordInput = (data?.password || '').trim()

    const users = MockStore.getUsers()
    const foundUser = users.find((u) => u.email.toLowerCase() === emailLower)

    if (!foundUser) {
      const err = new Error('Invalid email or password. Access is restricted to registered accounts only.')
      err.response = {
        status: 401,
        data: { message: 'Invalid email or password. Access is restricted to authorized accounts only.' },
      }
      throw err
    }

    // Strictly enforce password requirement and exact match against user's own password
    if (!passwordInput || !foundUser.password || foundUser.password !== passwordInput) {
      const err = new Error('Invalid email or password.')
      err.response = {
        status: 401,
        data: { message: 'Invalid email or password. Please verify your credentials.' },
      }
      throw err
    }

    // Strictly enforce portal role restriction if requestedRole is provided
    const requestedRole = (data?.role || data?.requestedRole || '').trim().toUpperCase()
    if (requestedRole && foundUser.role.toUpperCase() !== requestedRole) {
      const err = new Error(`Access Denied: This portal is strictly restricted to ${requestedRole} accounts only.`)
      err.response = {
        status: 403,
        data: {
          message: `Access Denied: This portal is strictly restricted to ${requestedRole} accounts only. Your account role is ${foundUser.role}.`,
        },
      }
      throw err
    }

    if (!data.code) return { data: { twoStepRequired: true, sampleCode: SAMPLE_CODE }, status: 200 }
    if (data.code !== SAMPLE_CODE) {
      const err = new Error('Wrong code')
      err.response = { status: 400, data: { error: `That code is wrong. The sample code is ${SAMPLE_CODE}.` } }
      throw err
    }

    return {
      data: {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role,
        token: `${SAMPLE_TOKEN}${foundUser.id}`,
      },
      status: 200,
    }
  }

  if (['/api/auth/forgot-password', '/api/auth/reset-password', '/api/auth/register/confirm'].includes(cleanUrl) || cleanUrl.endsWith('/two-step')) {
    const err = new Error('Not available offline')
    err.response = { status: 503, data: { error: 'This needs the real server, which is not responding. Please try again in a minute.' } }
    throw err
  }

  if (cleanUrl === '/api/auth/register' && method === 'post') {
    const email = data.email.trim().toLowerCase()
    if (MockStore.getUsers().some((u) => u.email.toLowerCase() === email)) {
      const err = new Error('An account with this email already exists')
      err.response = { status: 400, data: { error: 'An account with this email already exists' } }
      throw err
    }
    const id = Date.now()
    const { name, ...profile } = data.profile
    MockStore.saveStudents([...MockStore.getStudents(), { ...profile, id, userId: id, user: { id, name, email } }])
    return { data: { id, name, email, role: 'STUDENT', token: `${SAMPLE_TOKEN}${id}`, isSample: true }, status: 201 }
  }

  if (cleanUrl === '/api/skills' && method === 'get') {
    return { data: SAMPLE_SKILLS, status: 200 }
  }

  // 2. Student Endpoints
  if (cleanUrl === '/api/students/me' && method === 'put') {
    const students = MockStore.getStudents()
    const student = students.find((s) => s.user?.email?.toLowerCase() === currentUser?.email?.toLowerCase())
    if (!student) {
      const err = new Error('Student profile not found')
      err.response = { status: 404, data: { error: 'Student profile not found' } }
      throw err
    }
    const { name, skillIds, ...profile } = data
    if (skillIds) profile.skills = SAMPLE_SKILLS.filter((s) => skillIds.includes(s.id))
    Object.assign(student, profile, { user: { ...student.user, name } })
    MockStore.saveStudents(students)
    // Recruiters see the profile as it is now, not as it was when the student applied
    MockStore.saveApplications(MockStore.getApplications().map((a) => ((a.student?.id ?? a.studentId) === student.id ? { ...a, student } : a)))
    return { data: student, status: 200 }
  }

  if ((cleanUrl === '/api/students/me' || cleanUrl.startsWith('/api/students/me')) && method === 'get') {
    const students = MockStore.getStudents()
    const student = students.find(
      (s) =>
        s.user?.email?.toLowerCase() === currentUser?.email?.toLowerCase() ||
        s.userId === currentUser?.id
    )
    if (!student) {
      const err = new Error('Student profile not found.')
      err.response = { status: 404, data: { message: 'Student profile not found. Please log in with a valid student account.' } }
      throw err
    }
    return { data: student, status: 200 }
  }

  if ((cleanUrl === '/api/students' || cleanUrl === '/api/students/') && method === 'get') {
    return { data: MockStore.getStudents(), status: 200 }
  }

  if (cleanUrl.startsWith('/api/students/') && method === 'delete') {
    const id = parseInt(cleanUrl.split('/api/students/')[1], 10)
    const students = MockStore.getStudents().filter((s) => s.id !== id)
    MockStore.saveStudents(students)
    return { data: { message: 'Student deleted successfully' }, status: 200 }
  }

  // 3. Company Endpoints
  if ((cleanUrl === '/api/companies/me' || cleanUrl.startsWith('/api/companies/me')) && method === 'get') {
    const companies = MockStore.getCompanies()
    const company = companies.find(
      (c) =>
        c.user?.email?.toLowerCase() === currentUser?.email?.toLowerCase() ||
        c.userId === currentUser?.id
    )
    if (!company) {
      const err = new Error('Company profile not found.')
      err.response = { status: 404, data: { message: 'Company profile not found. Please log in with a valid company account.' } }
      throw err
    }
    return { data: company, status: 200 }
  }

  if (cleanUrl === '/api/companies/me' && method === 'put') {
    const companies = MockStore.getCompanies()
    const company = companies.find(
      (c) => c.user?.email?.toLowerCase() === currentUser?.email?.toLowerCase()
    )
    if (!company) {
      const err = new Error('Company profile not found.')
      err.response = { status: 404, data: { message: 'Company profile not found.' } }
      throw err
    }
    company.companyName = data.companyName
    company.description = data.description
    company.location = data.location
    company.website = data.website
    MockStore.saveCompanies(companies)
    return { data: company, status: 200 }
  }

  if ((cleanUrl === '/api/companies' || cleanUrl === '/api/companies/') && method === 'get') {
    return { data: MockStore.getCompanies(), status: 200 }
  }

  if ((cleanUrl === '/api/companies' || cleanUrl === '/api/companies/') && method === 'post') {
    const companies = MockStore.getCompanies()
    let updatedCompany
    const existingIndex = companies.findIndex((c) => c.id === data.id || c.companyName === data.companyName)
    if (existingIndex >= 0) {
      companies[existingIndex] = { ...companies[existingIndex], ...data }
      updatedCompany = companies[existingIndex]
    } else {
      updatedCompany = { ...data, id: Date.now() }
      companies.push(updatedCompany)
    }
    MockStore.saveCompanies(companies)
    return { data: updatedCompany, status: 200 }
  }

  if (cleanUrl.startsWith('/api/companies/') && method === 'delete') {
    const id = parseInt(cleanUrl.split('/api/companies/')[1], 10)
    const companies = MockStore.getCompanies().filter((c) => c.id !== id)
    MockStore.saveCompanies(companies)
    return { data: { message: 'Company deleted successfully' }, status: 200 }
  }

  // 4. Job Endpoints
  if ((cleanUrl === '/api/jobs' || cleanUrl === '/api/jobs/') && method === 'get') {
    return { data: MockStore.getJobs(), status: 200 }
  }

  if (cleanUrl === '/api/jobs/reach') {
    const isAdmin = currentUser?.role?.toUpperCase() === 'ADMIN'
    const email = currentUser?.email?.toLowerCase()
    const own = MockStore.getCompanies().find((c) => c.user?.email?.toLowerCase() === email)
    const jobs = MockStore.getJobs().filter((j) => isOpen(j) && (isAdmin || (own && j.company?.id === own.id)))
    const students = MockStore.getStudents()
    return { data: jobs.map((j) => jobReach(j, students)), status: 200 }
  }

  if (cleanUrl.startsWith('/api/jobs/') && !cleanUrl.includes('/applications') && method === 'get') {
    const id = parseInt(cleanUrl.split('/api/jobs/')[1], 10)
    const job = MockStore.getJobs().find((j) => j.id === id)
    if (!job) {
      const err = new Error('Job not found')
      err.response = { status: 404, data: { message: 'Job not found' } }
      throw err
    }
    return { data: job, status: 200 }
  }

  if ((cleanUrl === '/api/jobs' || cleanUrl === '/api/jobs/') && method === 'post') {
    const jobs = MockStore.getJobs()
    const companyId = data.company?.id ?? data.companyId
    const company = MockStore.getCompanies().find((c) => c.id === companyId)
    if (!company) {
      const err = new Error('Company not found')
      err.response = { status: 400, data: { error: 'Company not found' } }
      throw err
    }
    const left = daysLeft(data.deadline)
    if (left < 0 || left > MAX_OPEN_DAYS) {
      const err = new Error('Wrong deadline')
      err.response = { status: 400, data: { error: left < 0 ? 'Deadline cannot be in the past' : `A job can stay open for ${MAX_OPEN_DAYS} days at most` } }
      throw err
    }
    const newJob = {
      id: Date.now(),
      title: data.title,
      description: data.description,
      location: data.location,
      salary: data.salary,
      jobType: data.jobType || 'FULL_TIME',
      minimumCgpa: data.minimumCgpa ?? null,
      experienceRequired: data.experienceRequired || 'Fresher',
      deadline: data.deadline,
      skills: SAMPLE_SKILLS.filter((s) => (data.skills || []).some((wanted) => wanted.id === s.id)),
      companyId: company.id,
      company,
      createdAt: new Date().toISOString(),
    }
    jobs.unshift(newJob)
    MockStore.saveJobs(jobs)
    return { data: newJob, status: 201 }
  }

  if (cleanUrl.startsWith('/api/jobs/') && method === 'delete') {
    const id = parseInt(cleanUrl.split('/api/jobs/')[1], 10)
    const jobs = MockStore.getJobs().filter((j) => j.id !== id)
    MockStore.saveJobs(jobs)
    return { data: { message: 'Job deleted successfully' }, status: 200 }
  }

  // 5. Application Endpoints
  if ((cleanUrl === '/api/applications/my' || cleanUrl.startsWith('/api/applications/my')) && method === 'get') {
    const apps = MockStore.getApplications()
    const currentStudent = MockStore.getStudents().find(
      (s) =>
        s.user?.email?.toLowerCase() === currentUser?.email?.toLowerCase() ||
        s.userId === currentUser?.id ||
        s.user?.name?.toLowerCase() === currentUser?.name?.toLowerCase()
    )

    if (!currentStudent) {
      return { data: [], status: 200 }
    }

    const myApps = apps.filter(
      (a) =>
        a.studentId === currentStudent?.id ||
        a.student?.id === currentStudent?.id ||
        a.student?.user?.email?.toLowerCase() === currentUser?.email?.toLowerCase()
    )
    return { data: myApps, status: 200 }
  }

  if ((cleanUrl === '/api/applications' || cleanUrl === '/api/applications/') && method === 'get') {
    const apps = MockStore.getApplications()
    if (currentUser?.role?.toUpperCase() === 'COMPANY') {
      // Same rule as the backend: companies only see applications for their own jobs
      const email = currentUser.email?.toLowerCase()
      return { data: apps.filter((a) => a.job?.company?.user?.email?.toLowerCase() === email), status: 200 }
    }
    return { data: apps, status: 200 }
  }

  if ((cleanUrl === '/api/applications' || cleanUrl === '/api/applications/') && method === 'post') {
    const apps = MockStore.getApplications()
    const jobId = data.jobId || data.job_id || data.job?.id
    const job = MockStore.getJobs().find((j) => j.id === jobId)
    if (!job) {
      const err = new Error('Job not found')
      err.response = { status: 404, data: { message: 'Job not found' } }
      throw err
    }

    const currentStudent = MockStore.getStudents().find(
      (s) =>
        s.user?.email?.toLowerCase() === currentUser?.email?.toLowerCase() ||
        s.userId === currentUser?.id ||
        s.user?.name?.toLowerCase() === currentUser?.name?.toLowerCase()
    )

    if (!currentStudent) {
      const err = new Error('Only registered students can apply for jobs.')
      err.response = { status: 403, data: { message: 'Only registered students can apply for jobs.' } }
      throw err
    }

    if (daysLeft(job.deadline) < 0) {
      const err = new Error('Application deadline has passed')
      err.response = { status: 400, data: { error: 'Application deadline has passed' } }
      throw err
    }

    // Check CGPA eligibility
    if (job.minimumCgpa && currentStudent.cgpa < job.minimumCgpa) {
      const err = new Error(`CGPA requirement not met (Requires: ${job.minimumCgpa}, Your CGPA: ${currentStudent.cgpa})`)
      err.response = {
        status: 400,
        data: { message: `CGPA requirement not met (Requires: ${job.minimumCgpa}, Your CGPA: ${currentStudent.cgpa})` },
      }
      throw err
    }

    const has = new Set((currentStudent.skills || []).map((s) => s.id))
    const missing = (job.skills || []).filter((s) => !has.has(s.id))
    if (missing.length > 0) {
      const err = new Error('Skills missing')
      err.response = { status: 400, data: { error: `This job needs: ${missing.map((s) => s.name).join(', ')}` } }
      throw err
    }

    // Prevent duplicate application to same job
    const alreadyApplied = apps.some(
      (a) =>
        (a.studentId === currentStudent?.id || a.student?.id === currentStudent?.id) &&
        (a.jobId === job.id || a.job?.id === job.id)
    )

    if (alreadyApplied) {
      const err = new Error('You have already applied for this position.')
      err.response = {
        status: 400,
        data: { message: 'You have already applied for this position.' },
      }
      throw err
    }

    const newApp = {
      id: Date.now(),
      studentId: currentStudent.id,
      student: currentStudent,
      jobId: job.id,
      job,
      status: 'PENDING',
      appliedAt: new Date().toISOString(),
    }
    apps.unshift(newApp)
    MockStore.saveApplications(apps)
    return { data: newApp, status: 201 }
  }

  if (cleanUrl.includes('/api/applications/') && cleanUrl.endsWith('/status') && (method === 'patch' || method === 'put')) {
    const idStr = cleanUrl.split('/api/applications/')[1].split('/status')[0]
    const id = parseInt(idStr, 10)
    const apps = MockStore.getApplications()
    const app = apps.find((a) => a.id === id)
    if (app) {
      app.status = data.status || app.status
      MockStore.saveApplications(apps)
      return { data: app, status: 200 }
    }
    return { data: { message: 'Application status updated' }, status: 200 }
  }

  if (cleanUrl.startsWith('/api/applications/') && method === 'delete') {
    const id = parseInt(cleanUrl.split('/api/applications/')[1], 10)
    const apps = MockStore.getApplications().filter((a) => a.id !== id)
    MockStore.saveApplications(apps)
    return { data: { message: 'Application deleted successfully' }, status: 200 }
  }

  if (cleanUrl.startsWith('/api/jobs/') && (method === 'put' || method === 'patch')) {
    const id = parseInt(cleanUrl.split('/api/jobs/')[1], 10)
    const jobs = MockStore.getJobs()
    const jobIdx = jobs.findIndex((j) => j.id === id)
    if (jobIdx >= 0) {
      jobs[jobIdx] = { ...jobs[jobIdx], ...data }
      MockStore.saveJobs(jobs)
      return { data: jobs[jobIdx], status: 200 }
    }
    return { data: { message: 'Job updated' }, status: 200 }
  }

  // 6. User Endpoints
  if ((cleanUrl === '/api/users' || cleanUrl === '/api/users/') && method === 'get') {
    return { data: MockStore.getUsers(), status: 200 }
  }

  if (cleanUrl.startsWith('/api/users/') && method === 'delete') {
    const id = parseInt(cleanUrl.split('/api/users/')[1], 10)
    const users = MockStore.getUsers().filter((u) => u.id !== id)
    MockStore.saveUsers(users)
    return { data: { message: 'User deleted successfully' }, status: 200 }
  }

  return { data: [], status: 200 }
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.isMock) return Promise.reject(error)

    const { config } = error
    const delay = config && retryDelay({
      method: config.method,
      url: config.url,
      status: error.response?.status,
      timedOut: ['ECONNABORTED', 'ETIMEDOUT', 'ERR_CANCELED'].includes(error.code),
      attempt: config.attempt || 0,
    })
    if (typeof delay === 'number') {
      await new Promise((resolve) => setTimeout(resolve, delay))
      return axiosInstance({ ...config, attempt: (config.attempt || 0) + 1 })
    }

    if (error.response?.status === 401 && config?.setupPass) {
      error.response.data = { error: 'This took more than 15 minutes. Go back and log in again.' }
      return Promise.reject(error)
    }

    // The login expired or the account was removed
    if (error.response?.status === 401 && !error.config?.url?.includes('/api/auth/login')) {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      if (!window.location.hash.includes('/login')) window.location.href = '#/'
      return Promise.reject(error)
    }

    // No answer, or the host answered for a server that is down
    if (!error.response || [502, 503, 504].includes(error.response.status)) {
      const isRead = (error.config?.method || 'get') === 'get'
      const message = isRead
        ? 'The server is not responding. Please try again in a minute.'
        : 'The server is taking too long to answer. Your change may still have been saved, so check before you try again.'
      error.response = { ...error.response, status: 503, data: { error: message, message } }
    }
    return Promise.reject(error)
  }
)

export default axiosInstance
