import * as THREE from 'three'

const HALF_WIDTH = 1.25
const HALF_HEIGHT = 1.42
const CENTRE = 1.32
const COACH = 7.4
const COACHES = 6
const NOSE = 3.4

const soft = (v) => Math.sign(v) * Math.sqrt(Math.abs(v))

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

function coachBody() {
  const shape = new THREE.Shape()
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2
    const x = soft(Math.cos(a)) * HALF_WIDTH
    const y = soft(Math.sin(a)) * HALF_HEIGHT
    if (i) shape.lineTo(x, y)
    else shape.moveTo(x, y)
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: COACH - 0.16, bevelEnabled: false, curveSegments: 4 })
  g.rotateY(-Math.PI / 2)
  return g
}

function roundedPanel(width, height, radius) {
  const s = new THREE.Shape()
  const [w, h] = [width / 2, height / 2]
  s.moveTo(-w + radius, -h)
  s.lineTo(w - radius, -h).quadraticCurveTo(w, -h, w, -h + radius)
  s.lineTo(w, h - radius).quadraticCurveTo(w, h, w - radius, h)
  s.lineTo(-w + radius, h).quadraticCurveTo(-w, h, -w, h - radius)
  s.lineTo(-w, -h + radius).quadraticCurveTo(-w, -h, -w + radius, -h)
  return new THREE.ShapeGeometry(s, 6)
}

/** The night express. Its nose points along +x and `coaches` name the companies on board. */
export function makeTrain(companies, label) {
  const names = companies.map((name) => label(name, { width: 620, height: 88 }))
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
  const glow = new THREE.MeshBasicMaterial({ color: '#ffdf94' })
  const lamp = new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })

  add(skin([0, 1], [0, Math.PI * 2]), paint).castShadow = true
  add(skin([0.2, 0.62], [Math.PI * 0.2, Math.PI * 0.8], 1.012), glass)
  // One yellow line runs from the tip along every coach
  for (const [a, b] of [[-0.2455, -0.145], [Math.PI + 0.145, Math.PI + 0.2455]]) add(skin([0, 0.97], [a, b], 1.01, 40, 8), yellow)
  const p = new THREE.Vector3()
  for (const a of [-0.02, Math.PI + 0.02]) {
    skinPoint(0.86, a, 1, p)
    add(new THREE.SphereGeometry(0.12, 20, 14), lamp, p.x, p.y, p.z)
  }

  const body = coachBody()
  const windowShape = roundedPanel(0.92, 0.78, 0.16)
  const doorway = roundedPanel(0.86, 1.95, 0.08)
  const leaf = roundedPanel(0.43, 1.95, 0.05)
  const leafGlass = roundedPanel(0.24, 0.8, 0.06)
  const inside = new THREE.MeshBasicMaterial({ color: '#ffe9b8' })
  const person = new THREE.MeshBasicMaterial({ color: '#8a6430' })
  const face = new THREE.CircleGeometry(0.13, 20)
  const shoulders = new THREE.CircleGeometry(0.24, 24, 0, Math.PI)
  const wheel = new THREE.CylinderGeometry(0.36, 0.36, 0.18, 24)
  wheel.rotateX(Math.PI / 2)
  const stripe = new THREE.PlaneGeometry(COACH - 0.16, 0.16)
  const side = HALF_WIDTH + 0.012
  const wheels = []
  const leaves = []
  const plates = []

  Array.from({ length: COACHES }, (_, i) => {
    const end = -i * COACH
    const middle = end - COACH / 2
    add(body, paint, end - 0.0, CENTRE, 0).castShadow = true
    add(new THREE.BoxGeometry(COACH - 1, 0.35, 1.7), dark, middle, -0.12, 0)
    add(stripe, yellow, middle + 0.08, CENTRE - 0.62, side)
    for (let w = 0; w < 4; w++) {
      const x = end - 2 - w * 1.13
      add(windowShape, glow, x, CENTRE + 0.32, side)
      if ((i * 3 + w * 5) % 4 < 2) {
        add(face, person, x + 0.12, CENTRE + 0.3, side + 0.004)
        add(shoulders, person, x + 0.12, CENTRE - 0.06, side + 0.004)
      }
    }
    for (const x of [end - 0.95, end - COACH + 0.95]) {
      add(doorway, inside, x, CENTRE - 0.2, side + 0.002)
      for (const s of [-1, 1]) {
        const panel = add(leaf, yellow, x + s * 0.215, CENTRE - 0.2, side + 0.012)
        const pane = add(leafGlass, glow, x + s * 0.215, CENTRE + 0.25, side + 0.016)
        leaves.push({ panel, pane, x: x + s * 0.215, s })
      }
    }
    const plate = add(new THREE.PlaneGeometry(3.1, 0.44), new THREE.MeshBasicMaterial({ map: names[i % names.length], transparent: true }), middle, CENTRE - 0.24, side + 0.006)
    plate.renderOrder = 1
    plates.push(plate)
    for (const x of [end - 1.2, end - 2.2, end - COACH + 1.2, end - COACH + 2.2]) wheels.push(add(wheel, dark, x, -0.12, 0.85))
  })

  return {
    train,
    wheels,
    openDoors(amount) {
      for (const { panel, pane, x, s } of leaves) panel.position.x = pane.position.x = x + s * 0.4 * amount
    },
    /** Every train that pulls in brings other companies. */
    bring(trip) {
      plates.forEach((p, i) => { p.material.map = names[(trip * COACHES + i) % names.length] })
    },
  }
}
