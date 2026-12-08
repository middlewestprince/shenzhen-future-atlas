import * as T from 'three'

export interface Footprint { x: number; z: number; rx: number; rz: number; yaw: number }
interface Stone extends Footprint { height: number; tilt: number }

const stones: readonly Stone[] = [
  { x: -9, z: 0, rx: 5.1, rz: 4.0, height: 11.8, yaw: -.22, tilt: 1.45 },
  { x: 1.7, z: 4.5, rx: 4.8, rz: 4.0, height: 6.2, yaw: -.29, tilt: .6 },
  { x: 11.2, z: -2.8, rx: 5.5, rz: 3.3, height: 7.4, yaw: .33, tilt: -.7 },
  { x: 3.5, z: -8.2, rx: 4.0, rz: 3.7, height: 8.7, yaw: .18, tilt: -.9 },
  { x: -15.5, z: -8.8, rx: 3.5, rz: 3.2, height: 5.9, yaw: -.13, tilt: .48 },
  { x: -5.2, z: -13.3, rx: 5.0, rz: 3.0, height: 4.4, yaw: -.43, tilt: .52 },
]
export const limits = { left: -34, right: 34, near: 33, far: -27 }

const TAU = Math.PI * 2

function mesh(geometry: T.BufferGeometry, material: T.Material, parent: T.Object3D, x = 0, y = 0, z = 0) {
  const result = new T.Mesh(geometry, material)
  result.position.set(x, y, z)
  parent.add(result)
  return result
}

function ring(parent: T.Object3D, rx: number, rz: number, width: number, y: number, material: T.Material, z = 0) {
  const vertices: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= 120; i++) {
    const a = i / 120 * TAU
    vertices.push(Math.cos(a) * rx, y, Math.sin(a) * rz + z)
    vertices.push(Math.cos(a) * (rx + width), y, Math.sin(a) * (rz + width) + z)
    if (i < 120) {
      const n = i * 2
      indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
    }
  }
  const geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return mesh(geometry, material, parent)
}

function shadow(parent: T.Object3D, x: number, z: number, rx: number, rz: number, material: T.Material, y = .021) {
  const patch = mesh(new T.PlaneGeometry(rx * 2, rz * 2), material, parent, x, y, z)
  patch.rotation.x = -Math.PI / 2
  return patch
}

function buildings() {
  const group = new T.Group()
  const rock = new T.MeshStandardMaterial({ color: 0xeaf6fc, roughness: .66, metalness: .06 })
  const frame = new T.MeshStandardMaterial({ color: 0x314753, roughness: .55, metalness: .35 })
  const glass = new T.MeshStandardMaterial({ color: 0x4f8a9c, roughness: .3, metalness: .25, emissive: 0x3d9eae, emissiveIntensity: .52 })
  const skylight = new T.MeshStandardMaterial({ color: 0xd7ffef, roughness: .25, emissive: 0x73f7d6, emissiveIntensity: 1.4 })
  const beam = new T.MeshBasicMaterial({ color: 0xffe2a5 })
  const ambientShadow = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv; void main(){float v=1.-smoothstep(.16,.5,length(vUv-.5));gl_FragColor=vec4(.018,.043,.059,.56*v);}',
  })

  stones.forEach((stone, index) => {
    shadow(group, stone.x, stone.z, stone.rx * 1.45, stone.rz * 1.5, ambientShadow)
    const body = new T.Group()
    body.position.set(stone.x, .05, stone.z)
    body.rotation.y = stone.yaw
    group.add(body)
    const geometry = new T.SphereGeometry(1, 42, 28)
    const positions = geometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const y = positions.getY(i)
      const z = positions.getZ(i)
      const h = (y + 1) / 2
      const expand = (1.24 - .46 * h) * (1 + .055 * Math.sin(x * 4 + h * 5 + index))
      const recess = Math.max(0, z) * Math.exp(-((h - .17) ** 2) / .015) * .15
      positions.setXYZ(i, x * stone.rx * expand + stone.tilt * h * h, h * stone.height, z * stone.rz * (expand - recess))
    }
    geometry.computeVertexNormals()
    mesh(geometry, rock, body)
    const entryWidth = stone.rx * .67
    const entryHeight = Math.min(stone.height * .27, 2.35)
    const entry = mesh(new T.SphereGeometry(1, 24, 18), frame, body, 0, entryHeight * .46, stone.rz * .69)
    entry.scale.set(entryWidth, entryHeight * .55, stone.rz * .31)
    const glazing = mesh(new T.SphereGeometry(1, 24, 18), glass, body, 0, entryHeight * .43, stone.rz * .75)
    glazing.scale.set(entryWidth * .87, entryHeight * .46, stone.rz * .29)
    for (let k = -2; k <= 2; k++) {
      const x = k * entryWidth / 3.2
      const ratio = Math.sqrt(1 - (x / (entryWidth * .91)) ** 2)
      mesh(new T.BoxGeometry(.035, entryHeight * .83 * ratio, .048), frame, body, x, entryHeight * .43, stone.rz * (.75 + .294 * ratio))
    }
    mesh(new T.BoxGeometry(entryWidth * 1.55, .055, .115), beam, body, 0, .065, stone.rz * 1.035)
    const lid = mesh(new T.SphereGeometry(1, 24, 12), skylight, body, stone.tilt * .92, stone.height * .969, stone.rz * .12)
    lid.scale.set(stone.rx * .26, .10, stone.rz * .35)
  })
  return group
}

function sky(scene: T.Scene) {
  const skyMaterial = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vPosition; void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec3 vPosition;
      void main() {
        vec3 d=normalize(vPosition);
        float h=smoothstep(-.04,.57,d.y);
        float light=pow(max(0.,dot(d,normalize(vec3(-.62,.08,-.73)))),7.);
        vec3 horizon=mix(vec3(.27,.49,.61),vec3(.92,.55,.43),light*.83);
        vec3 color=mix(horizon,vec3(.039,.086,.19),h);
        float haze=exp(-abs(d.y-.04)*11.);
        gl_FragColor=vec4(color+vec3(.13,.11,.10)*haze*light,1.);
      }`,
  })
  const dome = mesh(new T.SphereGeometry(235, 30, 16), skyMaterial, scene)
  dome.renderOrder = -100
  const stars: number[] = []
  for (let i = 0; i < 430; i++) {
    const y = 30 + (i * 73 % 197)
    const r = Math.sqrt(220 ** 2 - Math.min(y, 218) ** 2)
    const a = i * 2.39996
    stars.push(Math.cos(a) * r, Math.min(y, 218), Math.sin(a) * r)
  }
  const geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  scene.add(new T.Points(geometry, new T.PointsMaterial({ color: 0xc4e6fd, size: .47, transparent: true, opacity: .70, fog: false, depthWrite: false })))
}

function waterfront(scene: T.Scene) {
  const uniform = { time: { value: 0 } }
  const water = new T.ShaderMaterial({
    uniforms: uniform,
    vertexShader: 'varying vec3 w; void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `
      uniform float time; varying vec3 w;
      void main(){
        vec3 v=normalize(cameraPosition-w);
        float a=sin(w.x*.26+w.z*2.2+time*.75);
        float b=sin(w.x*.7-w.z*4.5-time*.55);
        float c=sin(w.z*7.+sin(w.x*.57)+time*.7);
        float flecks=pow(max(0.,a*.43+b*.27+c*.30),4.);
        float horizon=pow(1.-abs(v.y),3.);
        float sunset=exp(-pow((w.x+13.+(w.z-31.)*.33)*.045,2.));
        vec3 color=mix(vec3(.035,.13,.21),vec3(.18,.30,.45),horizon);
        color+=flecks*mix(vec3(.14,.38,.50),vec3(.65,.43,.30),sunset)*(.4+horizon);
        gl_FragColor=vec4(color,1.);
      }`,
  })
  mesh(new T.PlaneGeometry(315, 160), water, scene, 0, -.19, 100).rotation.x = -Math.PI / 2
  return uniform.time
}

function skyline(scene: T.Scene) {
  const blocks = new T.MeshStandardMaterial({ color: 0x2b435d, roughness: .82 })
  const bright = new T.MeshBasicMaterial({ color: 0xaed8ec, transparent: true, opacity: .59 })
  const box = new T.BoxGeometry()
  const far = new T.InstancedMesh(box, blocks, 65)
  const windows = new T.InstancedMesh(box, bright, 324)
  const node = new T.Object3D()
  let window = 0
  for (let i = 0; i < 65; i++) {
    const acrossWater = i >= 43
    const x = acrossWater ? -111 + (i - 43) * 10.7 : -130 + i * 6.2
    const z = acrossWater ? 106 + i % 4 * 6 : -58 - i % 7 * 7
    const height = acrossWater ? 2 + i * 3.6 % 9 : 6 + i * 7.13 % 23
    const width = 3.1 + i * .8 % 4.5
    node.position.set(x, height / 2 - 1, z)
    node.scale.set(width, height, 3.9)
    node.updateMatrix()
    far.setMatrixAt(i, node.matrix)
    if (acrossWater) continue
    far.setColorAt(i, new T.Color().setHSL(.58 + i % 4 * .016, .24, .48 + .055 * (i % 5)))
    for (let floor = 1; floor < 9 && window < 324; floor++) {
      if ((i + floor * 2) % 6 === 0) continue
      node.position.set(x + Math.sin(i + floor) * .6, height * floor / 9, z + 1.97)
      node.scale.set(width * (.24 + floor % 4 * .12), .10, .045)
      node.updateMatrix()
      windows.setMatrixAt(window++, node.matrix)
    }
  }
  windows.count = window
  scene.add(far, windows)

  const profile = Array.from({length: 24}, (_, i) => {
    const t = i / 23
    return new T.Vector2(5.8 * Math.pow(1 - t, .72) + .16, t * 42)
  })
  const bamboo = new T.MeshStandardMaterial({ color: 0x7796ac, metalness: .24, roughness: .42 })
  mesh(new T.LatheGeometry(profile, 32), bamboo, scene, 31, 0, -63)
  const bars = new T.LineBasicMaterial({ color: 0x9ec6d4, transparent: true, opacity: .52 })
  const lines: T.Vector3[] = []
  for (let n = 1; n < profile.length; n++) {
    const { x: r, y } = profile[n]
    for (let i = 0; i < 32; i++) {
      const p = i / 32 * TAU
      const q = (i + 1) / 32 * TAU
      lines.push(new T.Vector3(31 + Math.cos(p) * (r + .03), y, -63 + Math.sin(p) * (r + .03)), new T.Vector3(31 + Math.cos(q) * (r + .03), y, -63 + Math.sin(q) * (r + .03)))
    }
  }
  scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lines), bars))
}

function park(scene: T.Scene) {
  const ground = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })
  const grassSurface = new T.PlaneGeometry(183, 112, 70, 54)
  grassSurface.rotateX(-Math.PI / 2)
  const positions = grassSurface.attributes.position
  const colors: number[] = []
  const shaded = new T.Color(0x2b4c4c)
  const lit = new T.Color(0x405f52)
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    const patch = .49 + .24 * Math.sin(x * .35 + z * .17) + .21 * Math.cos(z * .46 - x * .37)
    const color = shaded.clone().lerp(lit, patch)
    colors.push(color.r, color.g, color.b)
  }
  grassSurface.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const concrete = new T.MeshStandardMaterial({color: 0x899da2, roughness: .86, side: T.DoubleSide})
  const trim = new T.MeshBasicMaterial({color: 0xa4cfc6, side: T.DoubleSide})
  mesh(grassSurface, ground, scene, 0, -.001, -21)
  ring(scene, 24, 18, 2.8, .025, concrete, 0)
  ring(scene, 24, 18, .12, .033, trim, 0)
  ring(scene, 26.7, 20.7, .11, .033, trim, 0)
  ring(scene, 9.75, 11.8, 1.15, .024, concrete, 6)
  mesh(new T.BoxGeometry(110, .1, 5), concrete, scene, 0, -.04, 31.5)
  mesh(new T.BoxGeometry(110, .035, .15), trim, scene, 0, .026, 33.9)
  mesh(new T.BoxGeometry(2.3, .055, 14), concrete, scene, 2.4, 0, 24.0)
  const grass = new T.MeshStandardMaterial({ color: 0x466956, roughness: 1 })
  const hill = new T.SphereGeometry(1, 24, 14)
  for (const [x, z, rx, height, rz] of [[-23,-18,11,2.4,8],[19,-17,12,2.9,7], [0,-22,15,1.9,4],[-28,11,6,1.3,8],[28,8,5,1.5,7]]) {
    mesh(hill, grass, scene, x, -.53, z).scale.set(rx, height, rz)
  }
  const pillars = new T.MeshStandardMaterial({ color: 0x24353e, roughness: .81 })
  const lum = new T.MeshBasicMaterial({ color: 0xecffcc })
  const bollards = new T.InstancedMesh(new T.CylinderGeometry(.067, .089, .78, 7), pillars, 39)
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(.082, 8, 6), lum, 39)
  const node = new T.Object3D()
  for (let i = 0; i < 39; i++) {
    const a = i * TAU / 39
    const x = Math.cos(a) * 27.2
    const z = Math.sin(a) * 21.3
    node.position.set(x, .37, z)
    node.updateMatrix()
    bollards.setMatrixAt(i, node.matrix)
    node.position.y = .77
    node.updateMatrix()
    bulbs.setMatrixAt(i, node.matrix)
  }
  scene.add(bollards, bulbs)

  const paving = new T.LineBasicMaterial({ color: 0x536e76, transparent: true, opacity: .48 })
  const seams: T.Vector3[] = []
  for (let x = -55; x <= 55; x += 1.55) seams.push(new T.Vector3(x, .012, 29), new T.Vector3(x, .012, 34))
  for (let z = 29.4; z < 34; z += 1.08) seams.push(new T.Vector3(-55, .012, z), new T.Vector3(55, .012, z))
  scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seams), paving))

  const branches = new T.InstancedMesh(new T.CylinderGeometry(.074, .10, 1.3, 5), pillars, 43)
  const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), grass, 43)
  for (let i = 0; i < 43; i++) {
    const x = -80 + i * 3.81 + Math.sin(i * 2.8)
    const z = -33 - (i * 37 % 12)
    const height = .82 + (i * 13 % 9) / 15
    node.position.set(x, .61 * height, z)
    node.scale.set(1, height, 1)
    node.updateMatrix()
    branches.setMatrixAt(i, node.matrix)
    node.position.y = 1.75 * height
    node.scale.set(height * .68, height, height * .78)
    node.updateMatrix()
    crowns.setMatrixAt(i, node.matrix)
    crowns.setColorAt(i, new T.Color(i % 3 ? 0xc0dfca : 0x91bcbb))
  }
  scene.add(branches, crowns)

  const rail = new T.LineBasicMaterial({ color: 0xadc9d0 })
  const rails: T.Vector3[] = []
  for (const y of [.39, .85]) rails.push(new T.Vector3(-55, y, 33.85), new T.Vector3(55, y, 33.85))
  for (let x = -55; x <= 55; x += 2.5) rails.push(new T.Vector3(x, 0, 33.85), new T.Vector3(x, .88, 33.85))
  scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(rails), rail))
}

function footbridge(parent: T.Object3D) {
  const bridge = new T.Group()
  const deck = new T.MeshStandardMaterial({ color: 0x769b97, roughness: .71, metalness: .16 })
  const railing = new T.MeshBasicMaterial({ color: 0xc5f4d1 })
  const bank = new T.MeshStandardMaterial({ color: 0x557963, roughness: 1 })
  const group = new T.Group()
  group.position.set(11.3, 0, 3.1)
  group.rotation.y = .25
  bridge.add(group)
  mesh(new T.BoxGeometry(10.8, .34, 1.6), deck, group, 0, 2.38)
  for (const z of [-.75, .75]) mesh(new T.BoxGeometry(10.8, .06, .07), railing, group, 0, 2.86, z)
  for (const x of [-4.3, -1.8, 1.8, 4.3]) {
    mesh(new T.CylinderGeometry(.13, .20, 2.3, 8), deck, group, x, 1.15)
    for (const z of [-.75, .75]) mesh(new T.BoxGeometry(.045, .48, .045), railing, group, x, 2.62, z)
  }
  mesh(new T.SphereGeometry(1, 24, 16), bank, group, 5.1, -.50, 0).scale.set(5.4, 2.9, 3.2)
  parent.add(bridge)
}

export function createWorld(scene: T.Scene) {
  scene.fog = new T.FogExp2(0x638497, .006)
  scene.add(new T.HemisphereLight(0xc9e6ff, 0x55736a, 2.15))
  const sunset = new T.DirectionalLight(0xffdcbb, 2.45)
  sunset.position.set(-28, 33, 15)
  scene.add(sunset)
  const rim = new T.DirectionalLight(0x9cdbff, 1.7)
  rim.position.set(24, 24, -30)
  scene.add(rim)
  sky(scene)
  const waterTime = waterfront(scene)
  park(scene)
  skyline(scene)
  const fallback = buildings()
  footbridge(fallback)
  return { waterTime, fallback, footprints: [...stones, {x: 16.4, z: 2, rx: 5.0, rz: 3.1, yaw: .25}] as Footprint[] }
}
