const movement = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']

export function bindInput(
  canvas: HTMLCanvasElement,
  joystick: HTMLDivElement,
  knob: HTMLSpanElement,
  rotate: (dx: number, dy: number) => void,
  zoom: (amount: number, pinch: boolean) => void,
) {
  const events = new AbortController()
  const { signal } = events
  const touches = new Map<number, { x: number; y: number }>()
  const keys = new Set<string>()
  let stick = { x: 0, y: 0 }
  let stickId: number | undefined

  const distance = () => {
    const [a, b] = touches.values()
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }, { signal })

  canvas.addEventListener('pointermove', event => {
    const previous = touches.get(event.pointerId)
    if (!previous) return
    const before = distance()
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (before > 0) zoom(before - distance(), true)
    else if (touches.size === 1) rotate(event.clientX - previous.x, event.clientY - previous.y)
  }, { signal })

  const releaseCanvas = (event: PointerEvent) => touches.delete(event.pointerId)
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    canvas.addEventListener(type, releaseCanvas, { signal })
  }

  canvas.addEventListener('wheel', event => {
    event.preventDefault()
    zoom(Math.max(-80, Math.min(80, event.deltaY * (event.deltaMode === 1 ? 15 : 1))), false)
  }, { signal, passive: false })

  function updateStick(event: PointerEvent) {
    const box = joystick.getBoundingClientRect()
    const radius = box.width * .32
    const x = (event.clientX - box.left - box.width / 2) / radius
    const y = (event.clientY - box.top - box.height / 2) / radius
    const length = Math.max(1, Math.hypot(x, y))
    stick = { x: x / length, y: y / length }
    knob.style.transform = `translate(${stick.x * radius}px,${stick.y * radius}px)`
  }

  function releaseStick() {
    stick = { x: 0, y: 0 }
    stickId = undefined
    knob.style.transform = ''
  }

  joystick.addEventListener('pointerdown', event => {
    if (stickId !== undefined || (event.pointerType === 'mouse' && event.button !== 0)) return
    stickId = event.pointerId
    joystick.setPointerCapture(event.pointerId)
    updateStick(event)
  }, { signal })
  joystick.addEventListener('pointermove', event => {
    if (event.pointerId === stickId) updateStick(event)
  }, { signal })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    joystick.addEventListener(type, event => {
      if (event.pointerId === stickId) releaseStick()
    }, { signal })
  }

  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase()
    if (!movement.includes(key) || event.metaKey || event.ctrlKey || event.altKey) return
    event.preventDefault()
    keys.add(key)
  }, { signal })
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()), { signal })
  window.addEventListener('blur', () => {
    touches.clear()
    keys.clear()
    releaseStick()
  }, { signal })

  const pressed = (letter: string, arrow: string) => Number(keys.has(letter) || keys.has(arrow))
  return {
    read: () => ({
      x: stick.x + pressed('d', 'arrowright') - pressed('a', 'arrowleft'),
      z: -stick.y + pressed('w', 'arrowup') - pressed('s', 'arrowdown'),
    }),
    releaseStick,
    dispose: () => events.abort(),
  }
}
