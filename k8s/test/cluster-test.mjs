// Tests the running cluster: 1,000 students at once, a crash, a live update and growth to 8 copies.
// Usage: node cluster-test.mjs http://NODE:PORT   (needs kubectl and docker; only for a throwaway kind cluster)
import http from 'node:http'
import { execFileSync } from 'node:child_process'
import { retryDelay } from '../../frontend/src/utils/retry.js'

const BASE = new URL(process.argv[2])
const STUDENTS = 1000
const agent = new http.Agent({ keepAlive: false, maxSockets: Infinity })
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const range = (n) => [...Array(n).keys()]
const kubectl = (...args) => execFileSync('kubectl', ['-n', 'placement', ...args], { encoding: 'utf8' }).trim()

let failed = false
const report = (ok, title, text) => {
  if (!ok) failed = true
  console.log(`::${ok ? 'notice' : 'error'} title=${title}::${text}`)
}

const once = (method, path, body, token) =>
  new Promise((resolve) => {
    const started = performance.now()
    const data = body && JSON.stringify(body)
    const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}
    if (token) headers.Authorization = `Bearer ${token}`
    const req = http.request(new URL(path, BASE), { method, headers, agent, timeout: 45000 }, (res) => {
      let text = ''
      res.on('data', (chunk) => (text += chunk))
      res.on('error', () => resolve({ ms: performance.now() - started, error: 'cut off' }))
      res.on('end', () => {
        let json
        try {
          json = JSON.parse(text)
        } catch {
          json = null
        }
        resolve({ status: res.statusCode, body: json, ms: performance.now() - started })
      })
    })
    let timedOut = false
    req.on('timeout', () => {
      timedOut = true
      req.destroy()
    })
    req.on('error', (e) => resolve({ timedOut, error: timedOut ? 'timeout' : e.code || e.message, ms: performance.now() - started }))
    req.end(data)
  })

/** Sends a request the way the website does, including its retries. */
const call = async (method, path, body, token) => {
  let firstTryFailed = false
  for (let attempt = 0; ; attempt++) {
    const res = await once(method, path, body, token)
    const broken = res.status === undefined || res.status >= 500
    if (attempt === 0) firstTryFailed = broken
    const delay = broken ? retryDelay({ method, url: path, status: res.status, timedOut: res.timedOut, attempt }) : null
    if (delay === null) return { ...res, broken, firstTryFailed }
    await sleep(delay)
  }
}

const summary = (results) => {
  const answers = {}
  for (const r of results) answers[r.status ?? r.error] = (answers[r.status ?? r.error] || 0) + 1
  const slowest = Math.max(...results.map((r) => r.ms)) / 1000
  return `${JSON.stringify(answers)}, first try failed: ${results.filter((r) => r.firstTryFailed).length}, slowest ${slowest.toFixed(1)}s`
}

const profile = { name: 'Test', college: 'Test', degree: 'B.Tech', branch: 'CSE', graduationYear: 2027, cgpa: 9 }
const login = async (email, password) => (await call('POST', '/api/auth/login', { email, password })).body.token
const admin = await login('chakri@gmail.com', process.env.ADMIN_PASSWORD)
const company = await login('rohan@example.com', process.env.DEMO_PASSWORD)
const newJob = async (title) => (await call('POST', '/api/jobs', { title, deadline: '2099-01-01', minimumCgpa: 7 }, company)).body

// ---- 1,000 students at once ----
const job = await newJob('Everyone applies')
const email = (i) => `student${i}@load.test.com`
const step = async (title, count, send, good) => {
  const results = await Promise.all(range(count).map(send))
  report(results.every((r) => r.status === good), title, summary(results))
  return results
}
const accounts = await step('1000 sign up', STUDENTS, (i) => call('POST', '/api/auth/register', { email: email(i), password: 'load-password', profile }), 201)
const tokens = accounts.map((a) => a.body?.token)
await step('1000 log in', STUDENTS, (i) => call('POST', '/api/auth/login', { email: email(i), password: 'load-password' }), 200)
const pages = ['/api/students/me', '/api/jobs', '/api/applications/my']
await step('1000 open the dashboard (3000 requests)', STUDENTS * 3, (i) => call('GET', pages[i % 3], undefined, tokens[Math.floor(i / 3)]), 200)
await step('1000 apply to one job', STUDENTS, (i) => call('POST', '/api/applications', { job: { id: job.id } }, tokens[i]), 201)
const stored = (await call('GET', '/api/applications', undefined, company)).body.filter((a) => a.job.id === job.id)
report(stored.length === STUDENTS && new Set(stored.map((a) => a.student.id)).size === STUDENTS, 'Applications stored', `${stored.length} for ${STUDENTS} students`)

// ---- steady visitors during a crash and an update ----
const visitors = () => {
  let on = true
  const results = []
  const loops = range(40).map(async (i) => {
    while (on) {
      results.push(await call('GET', pages[i % 3], undefined, tokens[i]))
      await sleep(100)
    }
  })
  return async () => {
    on = false
    await Promise.all(loops)
    return results
  }
}
const pods = () => JSON.parse(kubectl('get', 'pods', '-l', 'app=placement-backend', '-o', 'json')).items
const waitFor = async (check, seconds) => {
  const started = Date.now()
  while (Date.now() - started < seconds * 1000) {
    if (check()) return Math.round((Date.now() - started) / 1000)
    await sleep(2000)
  }
  return null
}
const isReady = (pod) => pod.status.containerStatuses?.every((c) => c.ready)

let stop = visitors()
await sleep(3000)
const victim = pods().find(isReady)
const containerId = victim.status.containerStatuses[0].containerID.replace('containerd://', '')
const node = victim.spec.nodeName
const pid = JSON.parse(execFileSync('docker', ['exec', node, 'crictl', 'inspect', containerId], { encoding: 'utf8' })).info.pid
execFileSync('docker', ['exec', node, 'kill', '-9', String(pid)])
const back = await waitFor(() => {
  const pod = pods().find((p) => p.metadata.name === victim.metadata.name)
  return pod && pod.status.containerStatuses[0].restartCount > 0 && isReady(pod)
}, 240)
await sleep(5000)
let results = await stop()
report(back !== null, 'Crashed copy restarts by itself', back === null ? 'not back after 4 minutes' : `ready again after ${back}s`)
report(results.every((r) => r.status === 200), 'Visitors during the crash', summary(results))

stop = visitors()
await sleep(3000)
kubectl('set', 'image', 'deployment/placement-backend', 'backend=placement-backend:2')
kubectl('rollout', 'status', 'deployment/placement-backend', '--timeout=8m')
await sleep(15000)
results = await stop()
report(results.every((r) => r.status === 200) && pods().filter(isReady).every((p) => p.spec.containers[0].image.endsWith(':2')), 'Live update of every copy', summary(results))

// ---- growth ----
let busy = true
const load = range(60).map(async (i) => {
  while (busy) await call('POST', '/api/auth/login', { email: email(i), password: 'load-password' })
})
let most = 0
const grown = await waitFor(() => {
  most = Math.max(most, pods().filter(isReady).length)
  return most >= 8
}, 600)
busy = false
await Promise.all(load)
report(grown !== null, 'Growth under load', grown === null ? `only ${most} copies after 10 minutes` : `8 copies ready after ${grown}s`)
report((await call('GET', '/api/users', undefined, admin)).status === 200, 'Login from the start still works', 'same login valid on every copy')
process.exit(failed ? 1 : 0)
