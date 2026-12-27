// Tests the running cluster: 1,000 students, a crash, a live update and growth to 8 copies.
// Usage: node cluster-test.mjs http://NODE:PORT   (needs kubectl and docker; only for a throwaway kind cluster)
import http from 'node:http'
import { execFile, execFileSync } from 'node:child_process'
import { createHmac } from 'node:crypto'
import { promisify } from 'node:util'
import { retryDelay } from '../../frontend/src/utils/retry.js'

const BASE = new URL(process.argv[2])
const STUDENTS = 1000
const agent = new http.Agent({ keepAlive: false, maxSockets: Infinity })
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const range = (n) => [...Array(n).keys()]
// Not the Sync version: that would freeze the visitors while it waits
const kubectl = async (...args) => (await promisify(execFile)('kubectl', ['-n', 'placement', ...args], { maxBuffer: 1e8 })).stdout.trim()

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

/** What an authenticator app shows for this key right now. */
const phoneCode = (secret) => {
  const bits = [...secret].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('')
  const key = Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)))
  const step = Buffer.alloc(8)
  step.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const hash = createHmac('sha1', key).update(step).digest()
  return String((hash.readUInt32BE(hash[19] & 15) & 0x7fffffff) % 1e6).padStart(6, '0')
}

/** Links a phone with the pass from a sign-up or first login, as every account must. Keeps the slowest time. */
const linkPhone = async (first) => {
  if (!first.body?.twoStepSetup) return first
  const start = await call('POST', '/api/account/two-step/start', {}, first.body.token)
  if (start.status !== 200) return start
  const end = await call('POST', '/api/account/two-step/finish', { code: phoneCode(start.body.secret) }, first.body.token)
  return { ...end, ms: Math.max(first.ms, start.ms, end.ms), secret: start.body.secret, token: end.body?.login?.token }
}
const login = async (email, password) => (await linkPhone(await call('POST', '/api/auth/login', { email, password }))).token
const admin = await login('chakri@gmail.com', process.env.ADMIN_PASSWORD)
const company = await login('ram_214@gmail.com', process.env.DEMO_PASSWORD)
const newJob = async (title) => (await call('POST', '/api/jobs', { title, deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), minimumCgpa: 7 }, company)).body

const pods = async () => JSON.parse(await kubectl('get', 'pods', '-l', 'app=placement-backend', '-o', 'json')).items
const isReady = (pod) => pod.status.containerStatuses?.every((c) => c.ready)
const testStarted = Date.now()
const startCopies = (await pods()).filter(isReady).length
let most = startCopies
let mostAt = 0
setInterval(async () => {
  const count = (await pods().catch(() => [])).filter(isReady).length
  if (count > most) [most, mostAt] = [count, Math.round((Date.now() - testStarted) / 1000)]
}, 3000)

// ---- 1,000 students: accounts and logins within 2 minutes each, then everybody in the same second ----
const job = await newJob('Everyone applies')
const email = (i) => `student${i}@load.test.com`
const step = async (title, count, send, good, seconds = 0) => {
  const results = await Promise.all(range(count).map(async (i) => {
    await sleep((i / count) * seconds * 1000)
    return send(i)
  }))
  report(results.every((r) => r.status === good), title, summary(results))
  return results
}
const accounts = await step('1000 sign up and link a phone in 2 minutes', STUDENTS, async (i) => linkPhone(await call('POST', '/api/auth/register', { email: email(i), password: 'load-password', profile })), 200, 120)
const tokens = accounts.map((a) => a.token)
await step('1000 log in with password and phone code in 2 minutes', STUDENTS, async (i) => {
  const details = { email: email(i), password: 'load-password' }
  const first = await call('POST', '/api/auth/login', details)
  if (!first.body?.twoStepRequired) return { ...first, status: `no second step (${first.status})` }
  const second = await call('POST', '/api/auth/login', { ...details, code: phoneCode(accounts[i].secret || 'A') })
  return second.status === 200 && !second.body?.token ? { ...second, status: 'no login' } : second
}, 200, 120)
const pages = ['/api/students/me', '/api/jobs', '/api/applications/my']
await step('1000 open the dashboard in the same second (3000 requests)', STUDENTS * 3, (i) => call('GET', pages[i % 3], undefined, tokens[Math.floor(i / 3)]), 200)
await step('1000 apply to one job in the same second', STUDENTS, (i) => call('POST', '/api/applications', { job: { id: job.id } }, tokens[i]), 201)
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
const waitFor = async (check, seconds) => {
  const started = Date.now()
  while (Date.now() - started < seconds * 1000) {
    if (await check()) return Math.round((Date.now() - started) / 1000)
    await sleep(2000)
  }
  return null
}

let stop = visitors()
await sleep(3000)
const victim = (await pods()).find(isReady)
const containerId = victim.status.containerStatuses[0].containerID.replace('containerd://', '')
const node = victim.spec.nodeName
const pid = JSON.parse(execFileSync('docker', ['exec', node, 'crictl', 'inspect', containerId], { encoding: 'utf8' })).info.pid
execFileSync('docker', ['exec', node, 'kill', '-9', String(pid)])
const back = await waitFor(async () => {
  const pod = (await pods()).find((p) => p.metadata.name === victim.metadata.name)
  return pod && pod.status.containerStatuses[0].restartCount > 0 && isReady(pod)
}, 240)
await sleep(5000)
let results = await stop()
report(back !== null, 'Crashed copy restarts by itself', back === null ? 'not back after 4 minutes' : `ready again after ${back}s`)
report(results.every((r) => r.status === 200), 'Visitors during the crash', summary(results))

stop = visitors()
await sleep(3000)
await kubectl('set', 'image', 'deployment/placement-backend', 'backend=placement-backend:2')
const updateStarted = Date.now()
const finished = await kubectl('rollout', 'status', 'deployment/placement-backend', '--timeout=8m').then(() => true, () => false)
const updateSeconds = Math.round((Date.now() - updateStarted) / 1000)
await sleep(15000)
results = await stop()
const running = (await pods()).filter(isReady)
const updated = running.filter((p) => p.spec.containers[0].image.endsWith(':2')).length
report(finished && running.length > 0 && updated === running.length, 'Live update of every copy', `${finished ? 'finished' : 'not finished'} after ${updateSeconds}s, ${updated} of ${running.length} ready copies updated`)
report(results.every((r) => r.status === 200), 'Visitors during the update', summary(results))

// ---- growth ----
let busy = true
const load = range(60).map(async (i) => {
  while (busy) await call('POST', '/api/auth/login', { email: email(i), password: 'load-password' })
})
await waitFor(() => most >= 8, 600)
busy = false
await Promise.all(load)
report(startCopies === 3 && most >= 8, 'Growth under load', `from ${startCopies} to ${most} copies, ${mostAt}s after the test began`)
report((await call('GET', '/api/users', undefined, admin)).status === 200, 'Login from the start still works', 'same login valid on every copy')
process.exit(failed ? 1 : 0)
