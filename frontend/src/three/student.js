import * as THREE from 'three'

const mat = (color, roughness = 0.7, extra) => new THREE.MeshPhysicalMaterial({ color, roughness, ...extra })

function mesh(parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  m.scale.set(sx, sy, sz)
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
}

const group = (parent, x, y, z) => {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

const ball = new THREE.SphereGeometry(1, 40, 28)
const HEAD = [0.4, 0.42, 0.38]

/** The iris is painted once per colour: a dark ring, bright streaks and a deep pupil. */
function irisTexture(color) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  const light = new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35).getStyle()
  const glow = c.createRadialGradient(64, 78, 8, 64, 64, 62)
  glow.addColorStop(0, light)
  glow.addColorStop(0.7, color)
  glow.addColorStop(1, '#160c08')
  c.fillStyle = glow
  c.fillRect(0, 0, 128, 128)
  c.strokeStyle = light
  c.globalAlpha = 0.35
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    c.beginPath()
    c.moveTo(64 + Math.cos(a) * 28, 64 + Math.sin(a) * 28)
    c.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50)
    c.stroke()
  }
  c.globalAlpha = 1
  c.fillStyle = '#080506'
  c.beginPath()
  c.arc(64, 64, 27, 0, 7)
  c.fill()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function eye(head, side, skin, iris) {
  const socket = group(head, side * 0.155, 0.0, 0.305)
  mesh(socket, ball, mat('#ffffff', 0.12, { clearcoat: 1 }), [0, 0, 0], [0.112, 0.132, 0.07])
  const look = group(socket, 0, 0, 0)
  const disc = new THREE.CircleGeometry(0.088, 40)
  mesh(look, disc, new THREE.MeshBasicMaterial({ map: irisTexture(iris), toneMapped: false }), [0, 0, 0.0725]).castShadow = false
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
  mesh(look, new THREE.CircleGeometry(0.026, 20), shine, [0.03, 0.036, 0.077]).castShadow = false
  mesh(look, new THREE.CircleGeometry(0.012, 14), shine, [-0.028, -0.032, 0.077]).castShadow = false
  // The lid is a skin-coloured cap that rolls down over the eye
  const lid = group(socket, 0, 0, 0)
  mesh(lid, new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), skin, [0, 0, 0], [0.12, 0.14, 0.092])
  const lash = mesh(lid, new THREE.TorusGeometry(1, 0.075, 8, 28, Math.PI), mat('#1c1210'), [0, 0, 0], [0.12, 0.092, 0.092])
  lash.rotation.x = Math.PI / 2
  return { look, lid }
}

const hairStyles = {
  long(head, hair) {
    mesh(head, new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, [0, 0.05, -0.035], [0.435, 0.43, 0.42]).rotation.x = -0.42
    mesh(head, ball, hair, [0, -0.2, -0.24], [0.4, 0.55, 0.2])
    for (const s of [-1, 1]) {
      mesh(head, ball, hair, [s * 0.37, -0.16, -0.03], [0.09, 0.42, 0.13])
      mesh(head, ball, hair, [s * 0.17, 0.33, 0.21], [0.23, 0.09, 0.13]).rotation.z = s * -0.5
    }
  },
  short(head, hair) {
    mesh(head, new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, [0, 0.05, -0.04], [0.43, 0.42, 0.41]).rotation.x = -0.48
    const tufts = [[-0.24, 0.35, 0.16, 0.5], [-0.1, 0.42, 0.2, 0.25], [0.06, 0.43, 0.2, -0.1], [0.21, 0.37, 0.17, -0.5]]
    tufts.forEach(([x, y, z, r]) => { mesh(head, ball, hair, [x, y, z], [0.14, 0.11, 0.16]).rotation.z = r })
    for (const s of [-1, 1]) mesh(head, ball, hair, [s * 0.375, 0.08, 0.02], [0.05, 0.14, 0.1])
  },
  ponytail(head, hair, accent) {
    mesh(head, new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, [0, 0.05, -0.035], [0.43, 0.42, 0.41]).rotation.x = -0.42
    mesh(head, ball, hair, [0.1, 0.35, 0.19], [0.28, 0.09, 0.14]).rotation.z = -0.3
    mesh(head, ball, hair, [-0.24, 0.29, 0.2], [0.13, 0.08, 0.1]).rotation.z = 0.8
    mesh(head, new THREE.TorusGeometry(0.09, 0.035, 10, 20), mat(accent), [0.05, 0.34, -0.36])
    mesh(head, ball, hair, [0.1, 0.1, -0.52], [0.15, 0.36, 0.14]).rotation.x = 0.25
  },
}

/** A small toy-like student. `pose` is 'ticket', 'wave' or 'phone'. */
export function makeStudent({ skin, hair, iris, shirt, trousers, bag, style, pose, glasses, ticket }) {
  const root = new THREE.Group()
  const body = group(root, 0, 0, 0)
  const skinMat = mat(skin, 0.5, { sheen: 0.6, sheenColor: '#ff9d7a' })
  const hairMat = mat(hair, 0.35, { clearcoat: 0.4, clearcoatRoughness: 0.35 })
  const shirtMat = mat(shirt, 0.85)
  const legMat = mat(trousers, 0.9)
  const white = mat('#f8fafc', 0.5)

  for (const s of [-1, 1]) {
    mesh(body, new THREE.CapsuleGeometry(0.095, 0.4, 8, 20), legMat, [s * 0.13, 0.37, 0])
    mesh(body, ball, white, [s * 0.135, 0.075, 0.05], [0.115, 0.08, 0.18])
    mesh(body, ball, mat(bag, 0.5), [s * 0.135, 0.12, 0.03], [0.1, 0.07, 0.13])
  }
  mesh(body, new THREE.CapsuleGeometry(0.235, 0.32, 10, 28), shirtMat, [0, 0.86, 0], [1, 1, 0.82])
  mesh(body, new THREE.CylinderGeometry(0.235, 0.245, 0.2, 28), shirtMat, [0, 0.66, 0], [1, 1, 0.82])
  mesh(body, new THREE.TorusGeometry(0.13, 0.045, 10, 28), shirtMat, [0, 1.17, 0.01]).rotation.x = Math.PI / 2
  mesh(body, new THREE.CylinderGeometry(0.085, 0.1, 0.16, 18), skinMat, [0, 1.2, 0])
  // College bag with straps
  mesh(body, new THREE.CapsuleGeometry(0.22, 0.24, 8, 20), mat(bag, 0.8), [0, 0.88, -0.27], [1, 1, 0.6])
  for (const s of [-1, 1]) {
    const strap = mesh(body, new THREE.TorusGeometry(0.21, 0.026, 8, 24, Math.PI), mat(bag, 0.8), [s * 0.14, 0.93, 0], [1, 1, 1])
    strap.rotation.set(0, -Math.PI / 2, 0)
  }

  const arm = (s) => {
    const shoulder = group(body, s * 0.25, 1.06, 0)
    mesh(shoulder, new THREE.CapsuleGeometry(0.075, 0.2, 8, 16), shirtMat, [0, -0.13, 0])
    const elbow = group(shoulder, 0, -0.27, 0)
    mesh(elbow, new THREE.CapsuleGeometry(0.058, 0.2, 8, 16), skinMat, [0, -0.11, 0])
    const hand = group(elbow, 0, -0.27, 0)
    mesh(hand, ball, skinMat, [0, 0, 0], [0.078, 0.085, 0.062])
    return { shoulder, elbow, hand }
  }
  const left = arm(-1)
  const right = arm(1)
  left.shoulder.rotation.z = -0.16
  right.shoulder.rotation.z = 0.16

  const head = group(body, 0, 1.6, 0)
  mesh(head, ball, skinMat, [0, 0, 0], HEAD)
  mesh(head, ball, skinMat, [0, -0.13, 0.03], [0.34, 0.27, 0.32])
  for (const s of [-1, 1]) mesh(head, ball, skinMat, [s * 0.4, -0.03, 0], [0.055, 0.09, 0.06])
  mesh(head, ball, skinMat, [0, -0.085, 0.385], [0.036, 0.032, 0.036])
  const blush = new THREE.MeshBasicMaterial({ color: '#ff6f61', transparent: true, opacity: 0.22, depthWrite: false })
  for (const s of [-1, 1]) {
    const cheek = mesh(head, new THREE.CircleGeometry(0.062, 24), blush, [s * 0.235, -0.135, 0.318])
    cheek.rotation.y = s * 0.62
    cheek.castShadow = false
  }
  // An open smile: a dark half disc with a row of teeth
  const smile = group(head, 0, -0.17, 0.352)
  smile.rotation.x = 0.2
  mesh(smile, new THREE.CircleGeometry(0.092, 28, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: '#6b1620' }), [0, 0, 0], [1, 0.78, 1]).castShadow = false
  mesh(smile, new THREE.PlaneGeometry(0.15, 0.022), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [0, -0.012, 0.002]).castShadow = false

  const eyes = [eye(head, -1, skinMat, iris), eye(head, 1, skinMat, iris)]
  const brows = [-1, 1].map((s) => {
    const b = mesh(head, new THREE.CapsuleGeometry(0.017, 0.11, 6, 12), hairMat, [s * 0.16, 0.185, 0.345])
    b.rotation.z = Math.PI / 2 - s * 0.16
    return b
  })
  if (glasses) {
    const frame = mat('#111827', 0.25)
    for (const s of [-1, 1]) mesh(head, new THREE.TorusGeometry(0.135, 0.013, 10, 40), frame, [s * 0.158, 0, 0.392])
    mesh(head, new THREE.BoxGeometry(0.05, 0.014, 0.014), frame, [0, 0.02, 0.395])
  }
  hairStyles[style](head, hairMat, bag)

  if (pose === 'ticket') {
    right.shoulder.rotation.set(-0.95, 0, 0.3)
    right.elbow.rotation.x = -1.35
    const t = mesh(right.hand, new THREE.BoxGeometry(0.62, 0.34, 0.012), [mat('#e9ddbd'), mat('#e9ddbd'), mat('#e9ddbd'), mat('#e9ddbd'), ticket, mat('#e9ddbd')], [0.06, -0.17, 0.06])
    t.rotation.set(2.3, 0, 0)
    t.userData.isTicket = true
  }
  if (pose === 'phone') {
    left.shoulder.rotation.set(-0.7, 0, -0.1)
    left.elbow.rotation.x = -1.3
    mesh(left.hand, new THREE.BoxGeometry(0.13, 0.24, 0.02), mat('#0f172a', 0.2), [0, -0.1, 0.05])
  }

  // The hand that is free: tickets and phones stay where they are
  const [raised, raisedSide] = pose === 'ticket' ? [left, -1] : [right, 1]
  const target = new THREE.Vector3()
  const seed = Math.random() * 5
  let cheer = 0

  return {
    root,
    cheer: () => { cheer = 1 },
    /** Breathes, blinks, and turns head and eyes to the point the visitor looks at. */
    update(time, delta, focus) {
      const t = time + seed
      cheer = Math.max(0, cheer - delta / 1.6)
      const hop = Math.abs(Math.sin(cheer * Math.PI * 3)) * cheer
      body.position.y = hop * 0.28
      body.scale.y = 1 + Math.sin(t * 1.9) * 0.008 - hop * 0.02
      body.rotation.z = Math.sin(t * 0.8) * 0.012

      target.copy(focus)
      root.worldToLocal(target)
      const yaw = THREE.MathUtils.clamp(Math.atan2(target.x, target.z), -0.75, 0.75)
      const pitch = THREE.MathUtils.clamp(-Math.atan2(target.y - 1.6, Math.hypot(target.x, target.z)), -0.35, 0.3)
      const ease = Math.min(1, delta * 5)
      head.rotation.y += (yaw * 0.6 - head.rotation.y) * ease
      head.rotation.x += (pitch * 0.6 - head.rotation.x) * ease
      head.rotation.z = Math.sin(t * 0.7) * 0.03
      const closed = Math.max(0, 1 - Math.abs((t % 3.7) - 0.12) / 0.1)
      for (const { look, lid } of eyes) {
        look.position.x += (THREE.MathUtils.clamp(yaw - head.rotation.y, -0.5, 0.5) * 0.06 - look.position.x) * ease
        look.position.y += (-THREE.MathUtils.clamp(pitch - head.rotation.x, -0.4, 0.4) * 0.06 - look.position.y) * ease
        lid.rotation.x = -1.0 + closed * 2
      }
      for (const b of brows) b.position.y = 0.185 + cheer * 0.03 + Math.sin(t * 0.6) * 0.004

      if (pose === 'wave' || cheer > 0) {
        const up = pose === 'wave' ? 1 : Math.min(1, cheer * 3)
        raised.shoulder.rotation.z = raisedSide * (0.16 + up * 1.75)
        raised.elbow.rotation.z = raisedSide * up * (0.75 + Math.sin(t * 7) * 0.3)
      } else {
        raised.shoulder.rotation.z = raisedSide * 0.16
        raised.elbow.rotation.z = 0
      }
    },
  }
}
