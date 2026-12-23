import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ball, group, hairStyles, HEAD, mat, mesh } from './student'

const suitMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })

/** Turns a figure made of many parts into one mesh, so that a full train stays quick to draw. */
function bake(figure) {
  figure.updateMatrixWorld(true)
  const parts = []
  figure.traverse((o) => {
    if (!o.isMesh) return
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld)
    g.deleteAttribute('uv')
    const { r, g: green, b } = o.material.color
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) colors.set([r, green, b], i)
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    parts.push(g)
  })
  const merged = new THREE.Mesh(mergeGeometries(parts), suitMaterial)
  parts.forEach((g) => g.dispose())
  return merged
}

const flat = (...points) => new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))))

function makeBody({ suit, tie, skin, holds }) {
  const body = new THREE.Group()
  const cloth = mat(suit)
  const lapel = mat(new THREE.Color(suit).multiplyScalar(0.6))
  const white = mat('#ffffff')
  mesh(body, new THREE.CapsuleGeometry(0.25, 0.32, 8, 24), cloth, [0, 0.86, 0], [1.08, 1, 0.82])
  mesh(body, new THREE.CylinderGeometry(0.085, 0.1, 0.16, 16), mat(skin), [0, 1.2, 0])
  mesh(body, flat([-0.12, 1.13], [0, 0.62], [0.12, 1.13]), white, [0, 0, 0.212])
  for (const s of [-1, 1]) {
    const edge = [[s * 0.12, 1.13], [0, 0.6], [s * 0.05, 0.6], [s * 0.2, 0.98]]
    mesh(body, flat(...(s > 0 ? edge.reverse() : edge)), lapel, [0, 0, 0.216])
    mesh(body, new THREE.BoxGeometry(0.12, 0.07, 0.03), white, [s * 0.065, 1.125, 0.17]).rotation.set(-0.4, s * 0.3, s * 0.5)
  }
  if (tie) {
    mesh(body, ball, mat(tie), [0, 1.085, 0.215], [0.034, 0.03, 0.02])
    mesh(body, flat([0, 1.09], [-0.042, 0.74], [0, 0.68], [0.042, 0.74]), mat(tie), [0, 0, 0.222])
  }
  if (holds) {
    const [color, w, h] = holds === 'laptop' ? ['#cbd5e1', 0.44, 0.28] : ['#f59e0b', 0.3, 0.36]
    mesh(body, new THREE.BoxGeometry(w, h, 0.03), mat(color), [0.02, 0.75, 0.3])
    if (holds === 'laptop') mesh(body, ball, mat('#64748b'), [0.02, 0.77, 0.316], [0.03, 0.03, 0.004])
    for (const s of [-1, 1]) mesh(body, ball, mat(skin), [0.02 + s * (w / 2), 0.7, 0.32], [0.06, 0.07, 0.05])
  }
  return body
}

function makeArm({ suit, skin }, s, reach) {
  const arm = new THREE.Group()
  mesh(arm, new THREE.CapsuleGeometry(0.08, 0.2, 6, 14), mat(suit), [0, -0.13, 0])
  const elbow = group(arm, 0, -0.27, 0)
  elbow.rotation.set(reach ? -1.1 : 0, 0, s * (reach ? -0.5 : 0))
  mesh(elbow, new THREE.CapsuleGeometry(0.07, 0.17, 6, 14), mat(suit), [0, -0.1, 0])
  mesh(elbow, new THREE.CylinderGeometry(0.066, 0.066, 0.05, 16), mat('#ffffff'), [0, -0.215, 0])
  mesh(elbow, ball, mat(skin), [0, -0.28, 0], [0.075, 0.085, 0.06])
  return arm
}

function makeHead({ skin, hair, iris = '#5b3417', style, glasses, headset }) {
  const head = new THREE.Group()
  const skinMat = mat(skin)
  const hairMat = mat(hair)
  mesh(head, ball, skinMat, [0, 0, 0], HEAD)
  mesh(head, ball, skinMat, [0, -0.13, 0.03], [0.34, 0.27, 0.32])
  mesh(head, ball, skinMat, [0, -0.085, 0.385], [0.036, 0.032, 0.036])
  const smile = group(head, 0, -0.17, 0.356)
  smile.rotation.x = 0.2
  mesh(smile, new THREE.CircleGeometry(0.085, 24, Math.PI, Math.PI), mat('#6b1620'), [0, 0, 0], [1, 0.7, 1])
  mesh(smile, new THREE.PlaneGeometry(0.14, 0.022), mat('#ffffff'), [0, -0.012, 0.003])
  for (const s of [-1, 1]) {
    mesh(head, ball, skinMat, [s * 0.4, -0.03, 0], [0.055, 0.09, 0.06])
    const eye = group(head, s * 0.155, 0, 0.305)
    mesh(eye, ball, mat('#ffffff'), [0, 0, 0], [0.1, 0.115, 0.07])
    mesh(eye, new THREE.CircleGeometry(0.07, 28), mat(iris), [0, 0, 0.073])
    mesh(eye, new THREE.CircleGeometry(0.038, 20), mat('#080506'), [0, 0, 0.075])
    mesh(eye, new THREE.CircleGeometry(0.02, 14), mat('#ffffff'), [0.024, 0.028, 0.077])
    mesh(head, new THREE.CapsuleGeometry(0.017, 0.11, 6, 12), hairMat, [s * 0.16, 0.17, 0.35]).rotation.z = Math.PI / 2 - s * 0.16
    if (glasses) mesh(head, new THREE.TorusGeometry(0.13, 0.014, 8, 32), mat('#111827'), [s * 0.158, 0, 0.392])
  }
  if (glasses) mesh(head, new THREE.BoxGeometry(0.05, 0.014, 0.014), mat('#111827'), [0, 0.02, 0.395])
  hairStyles[style](head, hairMat)
  if (headset) {
    const black = mat('#0b0f14')
    mesh(head, new THREE.TorusGeometry(0.46, 0.024, 10, 40, Math.PI), black, [0, 0.03, -0.02])
    for (const s of [-1, 1]) mesh(head, new THREE.CylinderGeometry(0.1, 0.1, 0.07, 20), black, [s * 0.45, -0.02, 0]).rotation.z = Math.PI / 2
    const boom = mesh(head, new THREE.CapsuleGeometry(0.012, 0.28, 4, 8), black, [-0.36, -0.17, 0.2])
    boom.rotation.set(1.05, 0, -0.5)
    mesh(head, ball, mat('#3ddc84'), [-0.27, -0.24, 0.33], [0.03, 0.03, 0.03])
  }
  return head
}

/** The same person can work in several coaches: the parts are built once and shared. */
const built = new Map()
function partsOf(look) {
  if (!built.has(look)) {
    built.set(look, {
      body: bake(makeBody(look)),
      head: bake(makeHead(look)),
      arms: [-1, 1].map((s) => bake(makeArm(look, s, Boolean(look.holds)))),
    })
  }
  const { body, head, arms } = built.get(look)
  return { body: body.clone(), head: head.clone(), arms: arms.map((a) => a.clone()) }
}

/** A recruiter in a suit, seen from the waist up through a train window. */
export function makeRecruiter(look) {
  const root = new THREE.Group()
  const { body, head, arms } = partsOf(look)
  root.add(body)
  head.position.y = 1.6
  root.add(head)
  arms.forEach((arm, k) => {
    const s = k ? 1 : -1
    arm.position.set(s * 0.29, 1.05, 0)
    arm.rotation.z = s * 0.14
    root.add(arm)
  })
  const seed = Math.random() * 6
  const target = new THREE.Vector3()
  return {
    root,
    update(time, delta, focus) {
      const t = time + seed
      root.worldToLocal(target.copy(focus))
      const yaw = THREE.MathUtils.clamp(Math.atan2(target.x, target.z), -0.6, 0.6) + Math.sin(t * 0.5) * 0.12
      head.rotation.y += (yaw - head.rotation.y) * Math.min(1, delta * 4)
      head.rotation.x = Math.sin(t * 1.3) * 0.035
      head.rotation.z = Math.sin(t * 0.6) * 0.04
      if (look.waves) arms[1].rotation.z = 2.5 + Math.sin(t * 6) * 0.22
    },
  }
}
