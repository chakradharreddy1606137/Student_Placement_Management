import * as THREE from 'three'

const COUNT = 90

/** Paper pieces that fly up when a student cheers. */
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
