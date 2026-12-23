/** Motion is off for people who asked their device for less of it, until they press play. The choice is remembered. */
const KEY = 'station-motion'

export function wantsMotion() {
  const choice = localStorage.getItem(KEY)
  return choice ? choice === 'on' : !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const rememberMotion = (on) => localStorage.setItem(KEY, on ? 'on' : 'off')
