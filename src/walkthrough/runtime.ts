import * as T from 'three'
import type { Hotspot, Landmark } from '../data/shenzhen'
import { createWorld, limits, type Footprint } from './world'
import { disposeObjects, loadModel } from './assets'
import { bindInput } from './input'

export type ViewMode = 'ground' | 'orbit'

interface RuntimeOptions {
  canvas: HTMLCanvasElement
  joystick: HTMLDivElement
  knob: HTMLSpanElement
  pins: Map<string, HTMLButtonElement>
  landmark: Landmark
  onReady: (customModel: boolean) => void
  onLoss: () => void
}

const EYE = 1.7
const spawn = new T.Vector3(3.2, EYE, 29.2)
const orbitCenter = new T.Vector3(0, 2.8, 6)
const PLAYER_RADIUS = .44
const clamp = T.MathUtils.clamp

function easeAngle(current: number, target: number, factor: number) {
  return current + Math.atan2(Math.sin(target - current), Math.cos(target - current)) * factor
}

function blocked(x: number, z: number, footprints: Footprint[]) {
  if (x < limits.left || x > limits.right || z < limits.far || z > limits.near) return true
  return footprints.some(footprint => {
    const dx = x - footprint.x
    const dz = z - footprint.z
    const c = Math.cos(footprint.yaw)
    const s = Math.sin(footprint.yaw)
    const u = (dx * c - dz * s) / (footprint.rx + PLAYER_RADIUS)
    const v = (dx * s + dz * c) / (footprint.rz + PLAYER_RADIUS)
    return u * u + v * v < 1
  })
}

export function startWalkthrough({ canvas, joystick, knob, pins, landmark, onReady, onLoss }: RuntimeOptions) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.11
  const scene = new T.Scene()
  const world = createWorld(scene)
  let footprints = world.footprints
  const camera = new T.PerspectiveCamera(65, 1, .12, 310)
  const rig = new T.PerspectiveCamera()
  const player = spawn.clone()
  const velocity = new T.Vector2()
  const desired = new T.Vector2()
  const viewRay = new T.Vector3()
  const projected = new T.Vector3()
  const positions = (landmark.hotspots ?? []).map(spot => ({id: spot.id, point: new T.Vector3(...spot.position)}))
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const abort = new AbortController()
  let mode: ViewMode = 'ground'
  let yaw = .13
  let pitch = .092
  let yawTarget = yaw
  let pitchTarget = pitch
  let orbitYaw = .46
  let orbitPitch = .61
  let orbitYawTarget = orbitYaw
  let orbitPitchTarget = orbitPitch
  let radius = 59
  let radiusTarget = radius
  let zoomFactor = 1
  let zoomTarget = 1
  let raf = 0
  let stopped = false
  let initialized = false
  let customModel = false
  let previous = performance.now()
  let width = 1
  let height = 1

  function resize() {
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    camera.aspect = width / height
    renderer.setSize(width, height, false)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  const controller = bindInput(canvas, joystick, knob, (dx, dy) => {
    if (mode === 'ground') {
      yawTarget += dx * .0043
      pitchTarget = clamp(pitchTarget + dy * .0036, -.55, .68)
    } else {
      orbitYawTarget -= dx * .0057
      orbitPitchTarget = clamp(orbitPitchTarget + dy * .0038, .19, 1.34)
    }
  }, (amount, pinch) => {
    if (mode === 'orbit') radiusTarget = clamp(radiusTarget * Math.exp(amount * .0043), 22, 115)
    else if (!pinch) zoomTarget = clamp(zoomTarget * Math.exp(-amount * .0024), .75, 1.7)
  })

  function stopFrames() {
    cancelAnimationFrame(raf)
    stopped = true
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    stopFrames()
    onLoss()
  }, { signal: abort.signal })

  const abortLoading = new AbortController()
  let fallbackPending = true
  const loadTimeout = window.setTimeout(() => {
    abortLoading.abort()
    useFallback()
  }, 3800)

  function activate() {
    if (stopped) return
    previous = performance.now()
    raf = requestAnimationFrame(tick)
  }

  function useFallback() {
    if (stopped || !fallbackPending) return
    fallbackPending = false
    scene.add(world.fallback)
    activate()
  }

  void loadModel(landmark.modelUrl, abortLoading.signal).then(result => {
    clearTimeout(loadTimeout)
    if (!result) {
      useFallback()
      return
    }
    if (stopped || !fallbackPending) {
      disposeObjects(result.model)
      return
    }
    fallbackPending = false
    customModel = true
    scene.add(result.model)
    footprints = result.footprints
    disposeObjects(world.fallback)
    activate()
  })

  function tick(now: number) {
    const dt = Math.min((now - previous) / 1000, .045)
    previous = now
    const turn = reducedMotion ? 1 : 1 - Math.exp(-13 * dt)
    const ease = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt)
    yaw = easeAngle(yaw, yawTarget, turn)
    pitch = T.MathUtils.lerp(pitch, pitchTarget, turn)
    orbitYaw = easeAngle(orbitYaw, orbitYawTarget, turn)
    orbitPitch = T.MathUtils.lerp(orbitPitch, orbitPitchTarget, turn)
    radius = T.MathUtils.lerp(radius, radiusTarget, ease)
    zoomFactor = T.MathUtils.lerp(zoomFactor, zoomTarget, ease)

    if (mode === 'ground') {
      const input = controller.read()
      const sin = Math.sin(yaw)
      const cos = Math.cos(yaw)
      desired.set(input.x * cos - input.z * sin, -input.x * sin - input.z * cos)
      if (desired.lengthSq() > 1) desired.normalize()
      velocity.lerp(desired.multiplyScalar(5.4), 1 - Math.exp(-10 * dt))
      const x = player.x + velocity.x * dt
      const z = player.z + velocity.y * dt
      if (!blocked(x, player.z, footprints)) player.x = x
      if (!blocked(player.x, z, footprints)) player.z = z
      rig.position.copy(player)
      const flat = Math.cos(pitch)
      viewRay.set(-sin * flat, Math.sin(pitch), -cos * flat).add(player)
      rig.lookAt(viewRay)
    } else {
      const flat = Math.cos(orbitPitch) * radius
      rig.position.set(Math.sin(orbitYaw) * flat, Math.sin(orbitPitch) * radius, Math.cos(orbitYaw) * flat).add(orbitCenter)
      rig.lookAt(orbitCenter)
    }

    const transition = initialized ? ease : 1
    camera.position.lerp(rig.position, transition)
    camera.quaternion.slerp(rig.quaternion, transition)
    const portraitFov = T.MathUtils.radToDeg(2 * Math.atan(.605 / camera.aspect))
    camera.fov = clamp(Math.max(56, portraitFov), 56, 105)
    camera.zoom = T.MathUtils.lerp(camera.zoom, mode === 'ground' ? zoomFactor : 1, transition)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    world.waterTime.value = now / 1000
    renderer.render(scene, camera)
    for (const { id, point } of positions) {
      const pin = pins.get(id)
      if (!pin) continue
      projected.copy(point).project(camera)
      const visible = projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < .91 && Math.abs(projected.y) < .77
      pin.style.visibility = visible ? 'visible' : 'hidden'
      if (visible) {
        pin.style.left = `${(projected.x + 1) * width / 2}px`
        pin.style.top = `${(1 - projected.y) * height / 2}px`
      }
    }

    if (!initialized) {
      initialized = true
      onReady(customModel)
    }
    raf = requestAnimationFrame(tick)
  }

  return {
    setMode(next: ViewMode) {
      mode = next
      velocity.set(0, 0)
      controller.releaseStick()
    },
    reset() {
      player.copy(spawn)
      yawTarget = .13
      pitchTarget = .092
      orbitYawTarget = .46
      orbitPitchTarget = .61
      radiusTarget = 59
      zoomTarget = 1
      velocity.set(0, 0)
    },
    focus(spot: Hotspot) {
      const [x, y, z] = spot.position
      if (mode === 'ground') {
        const dx = x - player.x
        const dz = z - player.z
        yawTarget = easeAngle(yawTarget, Math.atan2(-dx, -dz), .72)
        pitchTarget = clamp(Math.atan2(y - EYE, Math.hypot(dx, dz)), -.53, .60)
      } else {
        orbitYawTarget = easeAngle(orbitYawTarget, Math.atan2(x, z), .26)
      }
    },
    dispose() {
      stopFrames()
      abort.abort()
      abortLoading.abort()
      clearTimeout(loadTimeout)
      observer.disconnect()
      controller.dispose()
      disposeObjects(scene)
      if (fallbackPending) disposeObjects(world.fallback)
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
