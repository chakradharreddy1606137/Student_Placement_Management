import * as THREE from 'three'

const COUNT = 90
const FRONT = 4
const BENCH = 0.62

function rounded(width, height, depth, radius) {
  const s = new THREE.Shape()
  const [w, h, r] = [width / 2 - radius, height / 2 - radius, radius]
  s.absarc(w, h, r, 0, Math.PI / 2)
  s.absarc(-w, h, r, Math.PI / 2, Math.PI)
  s.absarc(-w, -h, r, Math.PI, Math.PI * 1.5)
  s.absarc(w, -h, r, Math.PI * 1.5, Math.PI * 2)
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 10 })
  g.translate(0, 0, -depth / 2)
  return g
}

const paint = (color, roughness = 0.4) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.7 })
const metal = (color) => new THREE.MeshStandardMaterial({ color, metalness: 0.8, roughness: 0.3 })
const rubber = new THREE.MeshStandardMaterial({ color: '#161a24', roughness: 0.7 })
const handle = (radius, thick) => new THREE.TorusGeometry(radius, thick, 10, 28, Math.PI)

/** Every skill travels in its own kind of bag. Each builder returns where the name plate goes: [y, z]. */
const BAGS = {
  // A college backpack
  Python(add) {
    add(rounded(0.46, 0.6, 0.2, 0.16), paint('#2f6fae', 0.7), 0, 0.35, 0)
    add(rounded(0.36, 0.2, 0.06, 0.07), paint('#ffd43b', 0.7), 0, 0.2, 0.15)
    add(handle(0.08, 0.018), rubber, 0, 0.67, 0)
    return [0.44, 0.137]
  },
  // An old leather briefcase
  C(add) {
    add(rounded(0.64, 0.42, 0.12, 0.05), paint('#8a4b24', 0.5), 0, 0.25, 0)
    add(new THREE.BoxGeometry(0.7, 0.025, 0.19), paint('#5e2f14', 0.6), 0, 0.36, 0)
    add(handle(0.1, 0.02), paint('#5e2f14', 0.6), 0, 0.48, 0)
    for (const x of [-0.2, 0.2]) add(new THREE.BoxGeometry(0.07, 0.08, 0.03), metal('#e0b04a'), x, 0.36, 0.1)
    return [0.2, 0.097]
  },
  // A hard trolley case
  'C++'(add) {
    add(rounded(0.46, 0.6, 0.18, 0.08), paint('#7c5cf0'), 0, 0.4, 0)
    for (const x of [-0.13, 0, 0.13]) add(new THREE.BoxGeometry(0.03, 0.52, 0.02), paint('#5d3fd0'), x, 0.4, 0.125)
    for (const x of [-0.15, 0.15]) add(new THREE.SphereGeometry(0.05, 14, 10), rubber, x, 0.05, 0)
    for (const x of [-0.1, 0.1]) add(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), metal('#cbd5e1'), x, 0.82, 0)
    add(new THREE.CapsuleGeometry(0.022, 0.2, 6, 10), rubber, 0, 0.94, 0).rotation.z = Math.PI / 2
    return [0.42, 0.142]
  },
  // A soft sports bag
  Java(add) {
    add(new THREE.CapsuleGeometry(0.21, 0.32, 14, 28), paint('#e0492f', 0.75), 0, 0.23, 0).rotation.z = Math.PI / 2
    for (const x of [-0.2, 0.2]) add(new THREE.TorusGeometry(0.212, 0.018, 8, 36), rubber, x, 0.23, 0).rotation.y = Math.PI / 2
    add(handle(0.2, 0.018), rubber, 0, 0.38, 0.06)
    return [0.23, 0.222]
  },
  // A round hat box
  JavaScript(add) {
    add(new THREE.CylinderGeometry(0.29, 0.29, 0.22, 48), paint('#f7df1e'), 0, 0.31, 0).rotation.x = Math.PI / 2
    for (const z of [-0.09, 0.09]) add(new THREE.TorusGeometry(0.29, 0.018, 10, 48), rubber, 0, 0.31, z)
    add(handle(0.09, 0.02), rubber, 0, 0.6, 0)
    return [0.31, 0.125]
  },
  // A small shipping container
  Docker(add) {
    add(new THREE.BoxGeometry(0.7, 0.44, 0.28), paint('#1f8fe0', 0.6), 0, 0.24, 0)
    for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.03, 0.38, 0.02), paint('#1670b5', 0.6), -0.28 + i * 0.07, 0.24, 0.145)
    for (const x of [-0.34, 0.34]) for (const z of [-0.13, 0.13]) add(new THREE.BoxGeometry(0.05, 0.48, 0.05), metal('#e2e8f0'), x, 0.24, z)
    return [0.24, 0.162]
  },
  // A ship's wheel
  Kubernetes(add) {
    add(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 7), paint('#3b5fe0'), 0, 0.36, 0).rotation.x = Math.PI / 2
    add(new THREE.TorusGeometry(0.26, 0.035, 12, 48), paint('#c98a3d', 0.5), 0, 0.36, 0.05)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.PI / 2
      add(new THREE.CapsuleGeometry(0.022, 0.07, 6, 10), paint('#8a5521', 0.5), Math.cos(a) * 0.32, 0.36 + Math.sin(a) * 0.32, 0.05).rotation.z = a - Math.PI / 2
    }
    return [0.36, 0.11]
  },
}

/** One bag per skill: four on the floor, the rest on a bench. A packed one has a ring of light and a green tag. */
export function makeLuggage(skills, label) {
  const root = new THREE.Group()
  const bags = skills.map((skill, i) => {
    const bag = new THREE.Group()
    const add = (geometry, material, x, y, z) => {
      const m = new THREE.Mesh(geometry, material)
      m.position.set(x, y, z)
      m.castShadow = true
      m.userData.skill = skill.id
      bag.add(m)
      return m
    }
    const [y, z] = (BAGS[skill.name] || BAGS['C++'])(add)
    const width = skill.name.length > 6 ? 0.5 : skill.name.length > 3 ? 0.4 : 0.28
    const plate = add(new THREE.PlaneGeometry(width, 0.17), new THREE.MeshBasicMaterial({ map: label(skill.name, { width: width * 700, height: 119, color: '#111827', background: '#fdf6e3', size: 0.72 }) }), 0, y, z)
    const tag = add(new THREE.CircleGeometry(0.1, 28), new THREE.MeshBasicMaterial({ map: label('\u2713', { width: 128, height: 128, background: '#15803d' }) }), 0.25, y + 0.22, z + 0.02)
    const ring = add(new THREE.RingGeometry(0.38, 0.45, 40), new THREE.MeshBasicMaterial({ color: '#4ade80', transparent: true, opacity: 0.85 }), 0, 0.015, 0)
    ring.rotation.x = -Math.PI / 2
    plate.castShadow = ring.castShadow = tag.castShadow = false
    root.add(bag)
    return { id: skill.id, bag, tag, ring, packed: false, hop: 0, lift: 0, floor: i < FRONT ? 0 : BENCH }
  })

  const bench = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: '#9a6a3a', roughness: 0.6 })
  const board = (w, h, d, material, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    bench.add(m)
  }
  for (const z of [-0.2, 0, 0.2]) board(2.7, 0.05, 0.17, wood, 0, BENCH - 0.03, z)
  for (const x of [-1.15, 1.15]) board(0.08, BENCH - 0.05, 0.5, rubber, x, BENCH / 2 - 0.03, 0)
  root.add(bench)

  return {
    root,
    setPacked(ids) {
      for (const b of bags) {
        const packed = ids.has(b.id)
        if (packed !== b.packed) b.hop = 1
        b.packed = packed
        b.tag.visible = b.ring.visible = packed
      }
    },
    update(time, delta, hovered) {
      bags.forEach((b, i) => {
        b.hop = Math.max(0, b.hop - delta / 0.7)
        b.lift += ((hovered === b.id ? 1 : 0) - b.lift) * Math.min(1, delta * 10)
        // Bags nobody has packed yet take turns to wiggle, so people see that they can be picked up
        const turn = Math.max(0, Math.sin(time * 1.4 - i * 0.9) - 0.86) * (b.packed ? 0 : 1)
        const up = Math.sin(b.hop * Math.PI) * 0.5 + b.lift * 0.09 + turn * 0.5
        b.bag.position.y = b.floor + up
        b.bag.rotation.z = Math.sin(time * 16) * turn * 0.35
        b.bag.scale.setScalar(1 + b.lift * 0.08)
        b.ring.position.y = 0.015 - up
      })
    },
    /** `center` is the middle of the front row; `turn` faces the bags to the visitor. */
    arrange(center, turn, size) {
      root.position.copy(center)
      root.rotation.y = turn
      root.scale.setScalar(size)
      bench.position.z = -0.75
      bags.forEach(({ bag }, i) => {
        const front = i < FRONT
        const slot = front ? i - (FRONT - 1) / 2 : i - FRONT - (bags.length - FRONT - 1) / 2
        bag.position.x = slot * 0.84
        bag.position.z = front ? 0 : -0.75
      })
    },
  }
}

export function makeConfetti() {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), COUNT)
  mesh.frustumCulled = false
  mesh.visible = false
  const colors = ['#ffcc1a', '#4ade80', '#60a5fa', '#f472b6', '#ffffff']
  const pieces = Array.from({ length: COUNT }, (_, i) => {
    mesh.setColorAt(i, new THREE.Color(colors[i % colors.length]))
    return { at: new THREE.Vector3(), speed: new THREE.Vector3(), spin: 0 }
  })
  const place = new THREE.Object3D()
  let age = 9
  return {
    mesh,
    burst(from) {
      age = 0
      mesh.visible = true
      for (const p of pieces) {
        const a = Math.random() * Math.PI * 2
        const force = 0.6 + Math.random() * 1.9
        p.at.copy(from)
        p.speed.set(Math.cos(a) * force, 2.6 + Math.random() * 2.6, Math.sin(a) * force)
        p.spin = 4 + Math.random() * 9
      }
    },
    update(delta) {
      if (!mesh.visible) return
      age += delta
      if (age > 3) mesh.visible = false
      pieces.forEach((p, i) => {
        p.speed.y -= 4.6 * delta
        p.speed.multiplyScalar(1 - delta * 0.7)
        p.at.addScaledVector(p.speed, delta)
        p.at.y = Math.max(0.02, p.at.y)
        place.position.copy(p.at)
        place.rotation.set(age * p.spin, age * p.spin * 0.7, i)
        place.scale.setScalar(Math.min(1, (3 - age) * 2))
        place.updateMatrix()
        mesh.setMatrixAt(i, place.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
