import * as THREE from 'three'
import { COACHES } from '../utils/coaches'
import { makeRecruiter } from './recruiter'

const HALF_WIDTH = 1.35
const HALF_HEIGHT = 2
const CENTRE = 1.85
export const COACH = 3.8
const NOSE = 4.2
// The side of a coach is a flat wall; roof and floor curve away above and below it
const WALL = { from: 0.504, half: 1.55, z: 1.29 }
const WINDOW = { x: -2.5, width: 2.3, bottom: 1.62, top: 3.02 }

const soft = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.35)

/** A point on the skin of the train. `t` runs from the cab (0) to the tip of the nose (1), `a` around the body. */
function skinPoint(t, a, puff, out) {
  const s = Math.pow(Math.max(0, 1 - Math.pow(t, 2.3)), 0.62)
  const height = HALF_HEIGHT * (0.12 + 0.88 * s) * puff
  const width = HALF_WIDTH * (0.1 + 0.9 * Math.pow(s, 0.75)) * puff
  const drop = (1 - s) * HALF_HEIGHT * 0.62
  return out.set(t * NOSE, CENTRE - drop + soft(Math.sin(a)) * height, soft(Math.cos(a)) * width)
}

function skin([t0, t1], [a0, a1], puff = 1, rows = 40, columns = 72) {
  const positions = []
  const index = []
  const p = new THREE.Vector3()
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= columns; j++) {
      skinPoint(t0 + ((t1 - t0) * i) / rows, a0 + ((a1 - a0) * j) / columns, puff, p)
      positions.push(p.x, p.y, p.z)
      if (i < rows && j < columns) {
        const k = i * (columns + 1) + j
        index.push(k, k + 1, k + columns + 1, k + 1, k + columns + 2, k + columns + 1)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

/** Everything of a coach but the wall beside the platform. */
function shell() {
  const positions = []
  const index = []
  const steps = 64
  for (let i = 0; i <= steps; i++) {
    const a = WALL.from + ((Math.PI * 2 - WALL.from * 2) * i) / steps
    for (const x of [0, -COACH + 0.1]) positions.push(x, CENTRE + soft(Math.sin(a)) * HALF_HEIGHT, soft(Math.cos(a)) * HALF_WIDTH)
    const k = i * 2
    if (i < steps) index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function rounded(path, width, height, radius, x = 0, y = 0) {
  const [l, r, b, t] = [x - width / 2, x + width / 2, y - height / 2, y + height / 2]
  path.moveTo(l + radius, b)
  path.lineTo(r - radius, b).quadraticCurveTo(r, b, r, b + radius)
  path.lineTo(r, t - radius).quadraticCurveTo(r, t, r - radius, t)
  path.lineTo(l + radius, t).quadraticCurveTo(l, t, l, t - radius)
  path.lineTo(l, b + radius).quadraticCurveTo(l, b, l + radius, b)
  return path
}
const panel = (width, height, radius) => new THREE.ShapeGeometry(rounded(new THREE.Shape(), width, height, radius), 8)

/** The recruiters, two for each coach. The next coaches mix them in other pairs. */
const PEOPLE = [
  { suit: '#475569', skin: '#c98a5e', hair: '#1d1412', style: 'ponytail', holds: 'laptop' },
  { suit: '#1f6f5c', tie: '#facc15', skin: '#dba67c', hair: '#3a2017', style: 'combed', glasses: true },
  { suit: '#1f2937', tie: '#f59e0b', skin: '#8d5a3a', hair: '#15100f', style: 'combed' },
  { suit: '#374151', skin: '#dba67c', hair: '#2a1810', style: 'ponytail', holds: 'folder' },
  { suit: '#1e3a8a', tie: '#e2e8f0', skin: '#dba67c', hair: '#1d1412', style: 'combed', glasses: true },
  { suit: '#1e3a8a', tie: '#b91c1c', skin: '#a86a43', hair: '#15100f', style: 'combed' },
  { suit: '#64748b', skin: '#a86a43', hair: '#15100f', style: 'ponytail', waves: true },
  { suit: '#52525b', tie: '#0ea5e9', skin: '#c98a5e', hair: '#3a2017', style: 'combed' },
  { suit: '#111827', tie: '#10b981', skin: '#c98a5e', hair: '#1d1412', style: 'combed', waves: true },
  { suit: '#334155', skin: '#a86a43', hair: '#15100f', style: 'ponytail' },
]
const pair = (coach) => {
  const round = Math.floor(coach / 5)
  return [PEOPLE[(coach * 2 + round * 2) % 10], PEOPLE[(coach * 2 + 1 + round * 4) % 10]]
}

/** A white name board with the vacancies in yellow below, like the destination sign of a real train. */
function signTexture(label, name, vacancies) {
  const texture = label(name, { width: 1000, height: 340, color: '#0b1533', background: '#ffffff', size: 0 })
  const c = texture.image.getContext('2d')
  const write = (text, y, size) => {
    c.font = c.font.replace(/[\d.]+px/, `${size}px`)
    c.fillStyle = '#0b1533'
    c.fillText(text, 500, y, 960)
  }
  write(name, 98, 172)
  c.fillStyle = '#ffcc1a'
  c.fillRect(0, 184, 1000, 156)
  write(`${vacancies} vacancies`, 268, 146)
  return texture
}

/** The night express. Its nose points along +x; recruiters look out of every coach. */
export function makeTrain(label) {
  const train = new THREE.Group()
  const add = (geometry, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    train.add(m)
    return m
  }
  const paint = new THREE.MeshPhysicalMaterial({ color: '#1f4fbf', metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide })
  const yellow = new THREE.MeshPhysicalMaterial({ color: '#ffcc1a', roughness: 0.35, clearcoat: 0.8, side: THREE.DoubleSide })
  const dark = new THREE.MeshStandardMaterial({ color: '#0a0f1d', roughness: 0.6 })
  const glass = new THREE.MeshPhysicalMaterial({ color: '#050b18', roughness: 0.05, metalness: 0.4, clearcoat: 1, side: THREE.DoubleSide })
  const pane = new THREE.MeshBasicMaterial({ color: '#dbeafe', transparent: true, opacity: 0.1, depthWrite: false })
  const glow = new THREE.MeshBasicMaterial({ color: '#ffdf94' })
  const lamp = new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })

  add(skin([0, 1], [0, Math.PI * 2]), paint).castShadow = true
  add(skin([0.2, 0.62], [Math.PI * 0.2, Math.PI * 0.8], 1.012), glass)
  // One yellow line runs from the tip along every coach
  for (const [a, b] of [[-0.133, -0.063], [Math.PI + 0.063, Math.PI + 0.133]]) add(skin([0, 0.97], [a, b], 1.01, 40, 8), yellow)
  const lamps = [-0.01, Math.PI + 0.01].map((a) => {
    const p = skinPoint(0.86, a, 1, new THREE.Vector3())
    add(new THREE.SphereGeometry(0.15, 20, 14), lamp, p.x, p.y, p.z)
    return p
  })

  const body = shell()
  const windowHeight = WINDOW.top - WINDOW.bottom
  const windowMiddle = (WINDOW.top + WINDOW.bottom) / 2
  const long = COACH - 0.1
  const wallShape = new THREE.Shape([[-long, CENTRE - WALL.half], [0, CENTRE - WALL.half], [0, CENTRE + WALL.half], [-long, CENTRE + WALL.half]].map(([x, y]) => new THREE.Vector2(x, y)))
  wallShape.holes.push(rounded(new THREE.Path(), WINDOW.width, windowHeight, 0.2, WINDOW.x, windowMiddle))
  const wall = new THREE.ShapeGeometry(wallShape, 8)
  const frameShape = rounded(new THREE.Shape(), WINDOW.width + 0.14, windowHeight + 0.14, 0.25)
  frameShape.holes.push(rounded(new THREE.Path(), WINDOW.width, windowHeight, 0.2))
  const frame = new THREE.ExtrudeGeometry(frameShape, { depth: 0.05, bevelEnabled: false, curveSegments: 8 })
  const frameMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.5, roughness: 0.35 })
  const windowPane = panel(WINDOW.width, windowHeight, 0.2)
  const roomBox = new THREE.BoxGeometry(COACH - 0.3, 2.1, 1.75)
  const roomMat = new THREE.MeshBasicMaterial({ color: '#f6dca6', side: THREE.BackSide })
  const seat = new THREE.BoxGeometry(2.9, 0.75, 0.16)
  const seatMat = new THREE.MeshStandardMaterial({ color: '#b4532a', roughness: 0.8 })
  const strip = new THREE.BoxGeometry(2.4, 0.05, 0.3)
  const doorway = panel(0.8, 2.5, 0.08)
  const leaf = panel(0.4, 2.5, 0.05)
  const leafGlass = panel(0.22, 1.1, 0.06)
  const inside = new THREE.MeshBasicMaterial({ color: '#ffe9b8' })
  const board = new THREE.BoxGeometry(2.5, 0.85, 0.12)
  const wheel = new THREE.CylinderGeometry(0.36, 0.36, 0.18, 24)
  wheel.rotateX(Math.PI / 2)
  const stripe = new THREE.PlaneGeometry(long, 0.226)
  const wheels = []
  const leaves = []
  const crew = []

  COACHES.forEach(({ name, vacancies }, i) => {
    const end = -i * COACH
    const middle = end + WINDOW.x
    add(body, paint, end).castShadow = true
    add(wall, paint, end, 0, WALL.z)
    add(new THREE.BoxGeometry(0.1, 3, 2.3), dark, end - COACH + 0.05, CENTRE, 0)
    add(new THREE.BoxGeometry(COACH - 1, 0.35, 1.7), dark, end - COACH / 2, -0.05, 0)
    add(stripe, yellow, end - long / 2, 0.977, WALL.z + 0.008)

    add(roomBox, roomMat, end - COACH / 2, 2.22, WALL.z - 0.9)
    add(seat, seatMat, middle, 1.75, WALL.z - 1.3)
    add(strip, lamp, middle, 3.2, WALL.z - 0.8)
    add(windowPane, pane, middle, windowMiddle, WALL.z + 0.01)
    add(frame, frameMat, middle, windowMiddle, WALL.z)
    // Far coaches are seen from the side, so their people stand further back along the window
    const place = i % 5
    const shift = -0.06 - place * 0.13
    pair(i).forEach((look, k) => {
      const person = makeRecruiter(look)
      person.root.position.set(middle + shift + (k ? 0.47 : -0.47), 1.1, WALL.z - 0.42)
      person.root.scale.setScalar(0.85)
      person.root.rotation.y = 0.35 + place * 0.1
      train.add(person.root)
      crew.push(person)
    })
    const door = end - 0.62
    add(doorway, inside, door, 1.75, WALL.z + 0.004)
    for (const s of [-1, 1]) {
      const x = door + s * 0.2
      leaves.push({ parts: [add(leaf, yellow, x, 1.75, WALL.z + 0.014), add(leafGlass, glow, x, 2.2, WALL.z + 0.02)], x, s })
    }
    const sign = new THREE.MeshBasicMaterial({ map: signTexture(label, name, vacancies) })
    add(board, [frameMat, frameMat, frameMat, frameMat, sign, frameMat], middle, 3.52, WALL.z + 0.07)
    for (const x of [end - 0.8, end - COACH + 0.8]) wheels.push(add(wheel, dark, x, -0.08, 0.95))
  })

  return {
    train,
    wheels,
    lamps,
    openDoors(amount) {
      for (const { parts, x, s } of leaves) for (const m of parts) m.position.x = x + s * 0.36 * amount
    },
    /** The recruiters look at the visitor. */
    update(time, delta, focus) {
      for (const person of crew) person.update(time, delta, focus)
    },
    /** The coach at a point of the train, or -1 for the nose. */
    coachAt: (point) => (point.x > 0 ? -1 : Math.min(COACHES.length - 1, Math.floor(-point.x / COACH))),
  }
}
