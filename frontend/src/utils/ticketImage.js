import { formatPackage } from './placement'

const INK = '#14130f'
const FONT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif'

/** Draws the student's ticket as a 1200 x 630 picture and downloads it. It holds no email, phone or CGPA. */
export const downloadTicket = async ({ name, counts, stop }) => {
  await Promise.all([document.fonts.load(`600 40px ${FONT}`), document.fonts.load(`700 40px ${FONT}`)]).catch(() => {})
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 630
  const ctx = canvas.getContext('2d')
  const text = (value, x, y, size, { color = INK, weight = 600, width = 700 } = {}) => {
    ctx.font = `${weight} ${size}px ${FONT}`
    ctx.fillStyle = color
    ctx.fillText(value, x, y, width)
  }

  ctx.fillStyle = '#0f172a'
  ctx.fillRect(0, 0, 1200, 630)
  ctx.fillStyle = '#f7efd9'
  ctx.beginPath()
  ctx.roundRect(50, 50, 1100, 530, 18)
  ctx.fill()
  ctx.save()
  ctx.clip()
  ctx.fillStyle = '#ffcc1a'
  ctx.fillRect(50, 50, 1100, 104)
  ctx.restore()
  text('PLATFORM 1', 90, 122, 58, { weight: 700 })
  text('PLACEMENT TICKET', 860, 118, 36, { width: 250 })

  // Tear line with its two notches
  ctx.strokeStyle = '#8a7f63'
  ctx.lineWidth = 3
  ctx.setLineDash([4, 12])
  ctx.beginPath()
  ctx.moveTo(820, 180)
  ctx.lineTo(820, 556)
  ctx.stroke()
  ctx.fillStyle = '#0f172a'
  ctx.beginPath()
  ctx.arc(820, 580, 20, 0, Math.PI * 2)
  ctx.fill()

  const soft = { color: '#5c5440' }
  text('PASSENGER', 90, 208, 28, soft)
  text(name, 90, 262, 56, { weight: 700 })
  text('NEXT STOP', 90, 336, 28, soft)
  text(stop ? stop.skill.name : 'All aboard', 90, 428, 100, { weight: 700 })
  text(
    stop
      ? `Opens ${stop.jobs.length} more ${stop.jobs.length === 1 ? 'job' : 'jobs'}${stop.best ? `, up to ${formatPackage(stop.best)}` : ''}`
      : 'No single skill is holding me back',
    90, 484, 40
  )
  text('Which skill is your next stop?', 90, 544, 32, soft)

  const rows = [['CNF', counts.cnf, 'can apply now'], ['RAC', counts.rac, 'one skill away'], ['WL', counts.wl, 'more to learn']]
  rows.forEach(([code, count, label], i) => {
    const y = 258 + i * 120
    text(code, 860, y, 60, { weight: 700, width: 120 })
    text(String(count), 1000, y, 60, { weight: 700, width: 110 })
    text(label, 860, y + 36, 28, { ...soft, width: 250 })
  })

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'my-placement-ticket.png'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
