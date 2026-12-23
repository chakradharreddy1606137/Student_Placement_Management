import { COACHES } from './coaches'

const KEY = 'station-visit'
const MORNINGS = ['clear', 'golden', 'misty']
const LIVERIES = ['#12479b', '#e8641b', '#0d7a6b', '#a3172f']

/** Every visit meets another morning, another train colour and another company in the first coach. */
export function nextVisit() {
  const saved = Number.parseInt(localStorage.getItem(KEY), 10)
  const n = Number.isInteger(saved) && saved >= 0 ? saved : 0
  localStorage.setItem(KEY, String(n + 1))
  const first = (n * 4) % COACHES.length
  return {
    morning: MORNINGS[n % MORNINGS.length],
    livery: LIVERIES[n % LIVERIES.length],
    coaches: [...COACHES.slice(first), ...COACHES.slice(0, first)],
  }
}
