import { Mesh, Program, Renderer, Triangle } from 'ogl'
import { vertex, fragment } from './galaxyShaders.js'

export function createGalaxy(host) {
  const canvas = document.createElement('canvas')
  const attributes = { alpha: false, depth: false, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }
  if (!canvas.getContext('webgl', attributes)) return

  const renderer = new Renderer({ ...attributes, canvas, webgl: 1 })
  const gl = renderer.gl
  const geometry = new Triangle(gl)
  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: [1, 1] },
    uMouse: { value: [0.5, 0.5] },
    uMouseActive: { value: 0 },
  }
  const program = new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false })
  const mesh = new Mesh(gl, { geometry, program })
  const pointer = [0.5, 0.5]
  let pointerActive = false
  let active = false
  let pointerEvent = null
  let frame = 0
  let lastTime = null

  function render() {
    renderer.render({ scene: mesh })
  }

  function resize() {
    const width = host.clientWidth
    const height = host.clientHeight
    if (!width || !height) return
    renderer.dpr = Math.min(1, Math.sqrt(400000 / (width * height)))
    renderer.setSize(width, height)
    uniforms.uResolution.value = [canvas.width, canvas.height]
    if (active && !gl.isContextLost()) render()
  }

  function tick(time) {
    if (lastTime === null || time - lastTime >= 41) {
      const elapsed = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.06)
      lastTime = time
      uniforms.uTime.value += elapsed
      if (pointerEvent) {
        const rect = host.getBoundingClientRect()
        pointer[0] = (pointerEvent.clientX - rect.left) / rect.width
        pointer[1] = 1 - (pointerEvent.clientY - rect.top) / rect.height
        pointerActive = pointer[0] >= 0 && pointer[0] <= 1 && pointer[1] >= 0 && pointer[1] <= 1
        pointerEvent = null
      }
      const mouse = uniforms.uMouse.value
      mouse[0] += (pointer[0] - mouse[0]) * 0.12
      mouse[1] += (pointer[1] - mouse[1]) * 0.12
      uniforms.uMouseActive.value += ((pointerActive ? 1 : 0) - uniforms.uMouseActive.value) * 0.1
      render()
    }
    frame = requestAnimationFrame(tick)
  }

  function syncAnimation() {
    cancelAnimationFrame(frame)
    lastTime = null
    if (active && !gl.isContextLost()) {
      frame = requestAnimationFrame(tick)
    }
  }

  function move(event) {
    if (active && event.pointerType === 'mouse') pointerEvent = event
  }

  function clearPointer() {
    pointerActive = false
    pointerEvent = null
  }

  function contextLost() {
    canvas.remove()
    setActive(false)
  }

  const sizes = new ResizeObserver(resize)
  host.append(canvas)
  resize()
  sizes.observe(host)
  window.addEventListener('blur', clearPointer)
  canvas.addEventListener('webglcontextlost', contextLost)

  function setActive(next) {
    next = next && !gl.isContextLost()
    if (active === next) return
    active = next
    if (active) window.addEventListener('pointermove', move, { passive: true })
    else {
      window.removeEventListener('pointermove', move)
      clearPointer()
    }
    syncAnimation()
  }

  function dispose() {
    cancelAnimationFrame(frame)
    sizes.disconnect()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('blur', clearPointer)
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.remove()
    program.remove()
    geometry.remove()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  return { setActive, dispose }
}
