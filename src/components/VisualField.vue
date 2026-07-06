<template>
  <canvas ref="canvas" class="visual-field" aria-hidden="true"></canvas>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  density: { type: Number, default: 52 },
  connectionDistance: { type: Number, default: 132 },
  accent: { type: String, default: '112, 159, 255' },
})

const canvas = ref(null)
let context
let frame
let resizeObserver
let particles = []
let width = 0
let height = 0
let dpr = 1
let running = true
let reducedMotion = false
let coarsePointer = false
const pointer = { x: -9999, y: -9999, active: false }

function buildParticles() {
  const area = Math.max(1, width * height)
  const base = Math.round(area / 26000)
  const max = coarsePointer ? Math.min(24, props.density) : props.density
  const count = Math.max(12, Math.min(max, base))

  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * (0.18 + (index % 4) * 0.025),
    vy: (Math.random() - 0.5) * (0.18 + (index % 3) * 0.03),
    radius: 0.7 + Math.random() * 1.35,
    alpha: 0.28 + Math.random() * 0.5,
  }))
}

function resize() {
  if (!canvas.value) return
  const rect = canvas.value.getBoundingClientRect()
  width = Math.max(1, rect.width)
  height = Math.max(1, rect.height)
  dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  canvas.value.width = Math.round(width * dpr)
  canvas.value.height = Math.round(height * dpr)
  context = canvas.value.getContext('2d')
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  buildParticles()
}

function drawParticle(particle) {
  context.beginPath()
  context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
  context.fillStyle = `rgba(${props.accent}, ${particle.alpha})`
  context.shadowColor = `rgba(${props.accent}, .5)`
  context.shadowBlur = 8
  context.fill()
  context.shadowBlur = 0
}

function updateParticle(particle) {
  if (!reducedMotion) {
    particle.x += particle.vx
    particle.y += particle.vy
  }

  if (particle.x < -10) particle.x = width + 10
  if (particle.x > width + 10) particle.x = -10
  if (particle.y < -10) particle.y = height + 10
  if (particle.y > height + 10) particle.y = -10

  if (pointer.active && !coarsePointer && !reducedMotion) {
    const dx = particle.x - pointer.x
    const dy = particle.y - pointer.y
    const distance = Math.hypot(dx, dy)
    if (distance > 0 && distance < 120) {
      const force = (120 - distance) / 120
      particle.x += (dx / distance) * force * 0.7
      particle.y += (dy / distance) * force * 0.7
    }
  }
}

function drawConnections() {
  const maxDistance = coarsePointer ? props.connectionDistance * 0.72 : props.connectionDistance
  for (let index = 0; index < particles.length; index += 1) {
    for (let next = index + 1; next < particles.length; next += 1) {
      const first = particles[index]
      const second = particles[next]
      const distance = Math.hypot(first.x - second.x, first.y - second.y)
      if (distance >= maxDistance) continue

      const opacity = (1 - distance / maxDistance) * 0.17
      context.beginPath()
      context.moveTo(first.x, first.y)
      context.lineTo(second.x, second.y)
      context.strokeStyle = `rgba(${props.accent}, ${opacity})`
      context.lineWidth = 0.7
      context.stroke()
    }
  }
}

function render() {
  if (!running || !context) return
  context.clearRect(0, 0, width, height)
  particles.forEach((particle) => {
    updateParticle(particle)
    drawParticle(particle)
  })
  drawConnections()
  frame = requestAnimationFrame(render)
}

function onPointerMove(event) {
  if (!canvas.value || coarsePointer) return
  const rect = canvas.value.getBoundingClientRect()
  pointer.x = event.clientX - rect.left
  pointer.y = event.clientY - rect.top
  pointer.active = true
}

function onPointerLeave() {
  pointer.active = false
}

function onVisibilityChange() {
  running = !document.hidden
  if (running) {
    cancelAnimationFrame(frame)
    render()
  } else {
    cancelAnimationFrame(frame)
  }
}

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  coarsePointer = window.matchMedia('(pointer: coarse)').matches
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas.value)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('blur', onPointerLeave)
  document.addEventListener('visibilitychange', onVisibilityChange)
  resize()
  render()
})

onBeforeUnmount(() => {
  running = false
  cancelAnimationFrame(frame)
  resizeObserver?.disconnect()
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('blur', onPointerLeave)
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>
