const DELAYS = [500, 1500, 3500]

// Safe to send twice: the server accepts one application per job, and logging in changes nothing
const SAFE_POSTS = ['/api/applications', '/api/auth/login']

/**
 * How long to wait before sending a failed request again, or null to give up. Covers the seconds in which
 * one copy of the server has crashed and the others take over. `status` is undefined without an answer.
 */
export const retryDelay = ({ method = 'get', url = '', status, timedOut, attempt }) => {
  const isSafe = method.toLowerCase() === 'get' || (method.toLowerCase() === 'post' && SAFE_POSTS.includes(url))
  const isOutage = status === undefined || [502, 503, 504].includes(status)
  // After a timeout the server is busy, and asking again would only make it busier
  if (!isSafe || !isOutage || timedOut || attempt >= DELAYS.length) return null
  // Spread out, so that hundreds of browsers do not all come back in the same instant
  return DELAYS[attempt] * (0.5 + Math.random())
}
