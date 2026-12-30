/**
 * Everything small that moves in the Bhakti Sagar water: drifting light, nectar
 * dripping between the lokas, the diver's trail, and the splash as it lands.
 * One canvas draws them all, because a page element each made phones stutter.
 *
 * Speeds are in pixels a millisecond. `moved` is how far the world slid up or
 * down the screen since the last frame, so particles stay where they are in the water.
 */

type Kind = 'drop' | 'glow' | 'ring'
type Particle = { kind: Kind; x: number; y: number; vx: number; vy: number; fall: number; age: number; life: number; size: number; color: string }
type Mote = { x: number; y: number; near: number; size: number; phase: number }

export type SagarFrame = {
  now: number
  dt: number
  moved: number
  /** Where the waterline is on screen. Nothing drifts above it. */
  waterline: number
  /** How far down the dive is, from 0 to 1. The light turns from blue to gold. */
  deep: number
}

/** The drop in the Bhaktiras logo, as in NectarIcon. */
const DROP = 'M226.69,316.91c-1.27,3.25-5.18,3.52-6.97.62-.29-.46-.49-.93-.58-1.37-.85-4.05,2.72-6.24,3.88-10.36.96,4.07,5.16,6.73,3.79,10.74-.04.12-.08.24-.12.36Z'
const DROP_HEIGHT = 16.2
const NECTAR = '#fdc500'
const TAU = Math.PI * 2

export function createSagarParticles(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  const drop = new Path2D(DROP)
  const glows = new Map<string, HTMLCanvasElement>()
  let particles: Particle[] = []
  let motes: Mote[] = []
  let width = 0
  let height = 0

  /** A soft dot of one colour, drawn once and stamped from then on. */
  function glow(color: string) {
    const made = glows.get(color)
    if (made) return made
    const dot = document.createElement('canvas')
    dot.width = dot.height = 48
    const pen = dot.getContext('2d')!
    const fade = pen.createRadialGradient(24, 24, 0, 24, 24, 24)
    fade.addColorStop(0, '#fff')
    fade.addColorStop(0.18, color)
    // The same colour faded out. Plain `transparent` is black, and leaves a dark rim.
    fade.addColorStop(1, `${color}00`)
    pen.fillStyle = fade
    pen.fillRect(0, 0, 48, 48)
    glows.set(color, dot)
    return dot
  }

  function resize(wide: number, tall: number) {
    const scale = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(wide * scale)
    canvas.height = Math.round(tall * scale)
    ctx?.setTransform(scale, 0, 0, scale, 0, 0)
    // Keep the drifting light where it is when only the keyboard changed the height.
    if (Math.abs(wide - width) > 1 || !motes.length) {
      motes = Array.from({ length: Math.round(Math.min(110, 30 + wide / 14)) }, () => {
        const near = 0.35 + Math.random() ** 2 * 1.15
        return { x: Math.random() * wide, y: Math.random() * 1000, near, size: 1.4 + near * 2.6, phase: Math.random() * TAU }
      })
    }
    width = wide
    height = tall
  }

  function add(kind: Kind, x: number, y: number, more: Partial<Particle>) {
    if (particles.length < 260) particles.push({ kind, x, y, vx: 0, vy: 0, fall: 0, age: 0, life: 1000, size: 8, color: NECTAR, ...more })
  }

  /** Light left behind by the sinking diver, spread over the water it fell through since the last frame. */
  function trail(x: number, y: number, fell: number) {
    if (Math.random() > 0.25 + fell / 14) return
    for (let i = 0; i < 1 + fell / 9; i++) {
      add('glow', x + (Math.random() - 0.5) * 30, y - Math.random() * (fell + 24), {
        vx: (Math.random() - 0.5) * 0.03, life: 600 + Math.random() * 900, size: 4 + Math.random() ** 2 * 13, color: '#ffc04d'
      })
    }
  }

  /** Sparks along a line the diver has just passed. */
  function sparks(y: number, color: string) {
    for (let i = 0; i < 18; i++) {
      add('glow', width * (0.3 + Math.random() * 0.7), y, {
        vx: (Math.random() - 0.5) * 0.12, vy: -0.03 - Math.random() * 0.14, fall: 0.0002, life: 500 + Math.random() * 600, size: 5 + Math.random() * 9, color
      })
    }
  }

  /** One drop falling from the honey at a loka's edge. */
  function drip(x: number, y: number) {
    add('drop', x, y, { fall: 0.00026, life: 1500, size: 9 + Math.random() * 6 })
  }

  /** Nectar thrown up as an answer lands. Rarer answers throw more, further. */
  function splash(x: number, y: number, points: number) {
    const count = 8 + Math.round(points / 4)
    for (let i = 0; i < count; i++) {
      // Turning by the golden angle spreads any number of drops evenly.
      const angle = i * 2.4
      const speed = 0.16 + Math.random() * 0.12 + points * 0.0022
      add('drop', x, y, {
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.12, fall: 0.0006, life: 900 + Math.random() * 600, size: 9 + Math.random() * 12
      })
    }
    for (let i = 0; i < 2 + points / 40; i++) add('ring', x, y, { age: -i * 170, life: 1100, size: 110 + points * 1.6 })
  }

  function drawMotes({ now, dt, moved, waterline, deep }: SagarFrame) {
    if (!ctx) return
    const dot = glow(deep > 0.72 ? '#ffd66e' : deep > 0.4 ? '#c9b6ff' : '#a9c8ff')
    ctx.strokeStyle = deep > 0.72 ? '#ffe3a0' : '#d5e2ff'
    ctx.lineCap = 'round'
    const span = height + 80
    for (const mote of motes) {
      mote.y += moved * mote.near - dt * 0.008 * mote.near
      mote.x += Math.sin(now * 0.0004 + mote.phase) * 0.008 * dt
      mote.y = ((mote.y + 40) % span + span) % span - 40
      if (mote.y < waterline + 14) continue
      const shine = (0.2 + mote.near * 0.38) * (0.65 + 0.35 * Math.sin(now * 0.0017 + mote.phase))
      const streak = Math.min(90, Math.abs(moved) * mote.near * 3.2)
      if (streak > 5) {
        ctx.globalAlpha = shine * 0.55
        ctx.lineWidth = mote.size * 0.38
        ctx.beginPath()
        ctx.moveTo(mote.x, mote.y)
        ctx.lineTo(mote.x, mote.y - Math.sign(moved) * streak)
        ctx.stroke()
      } else {
        const size = mote.size * 2.4
        ctx.globalAlpha = shine
        ctx.drawImage(dot, mote.x - size / 2, mote.y - size / 2, size, size)
      }
    }
  }

  function frame(state: SagarFrame) {
    if (!ctx) return
    const { dt, moved } = state
    ctx.clearRect(0, 0, width, height)
    drawMotes(state)
    particles = particles.filter(item => (item.age += dt) < item.life && item.y < height + 60 && item.y > -200)
    for (const item of particles) {
      item.y += moved
      if (item.age < 0) continue
      const drag = item.kind === 'drop' ? Math.exp(-dt / 900) : 1
      item.vx *= drag
      item.vy = item.vy * drag + item.fall * dt
      item.x += item.vx * dt
      item.y += item.vy * dt
      const left = 1 - item.age / item.life
      if (item.kind === 'ring') {
        const grown = 1 - left ** 3
        ctx.globalAlpha = left ** 1.6 * 0.7
        ctx.strokeStyle = '#ffdf7a'
        ctx.lineWidth = 0.5 + left * 2.5
        ctx.beginPath()
        ctx.ellipse(item.x, item.y, 30 + grown * item.size, (30 + grown * item.size) * 0.34, 0, 0, TAU)
        ctx.stroke()
      } else if (item.kind === 'glow') {
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = left * 0.85
        const size = item.size * (0.5 + left * 0.8)
        ctx.drawImage(glow(item.color), item.x - size / 2, item.y - size / 2, size, size)
        ctx.globalCompositeOperation = 'source-over'
      } else {
        const scale = (item.size / DROP_HEIGHT) * Math.min(1, 0.35 + item.age / 160)
        ctx.save()
        ctx.globalAlpha = Math.min(1, left * 2.6)
        ctx.translate(item.x, item.y)
        // The tip points back along the way it came.
        ctx.rotate(Math.atan2(item.vy, item.vx) - Math.PI / 2)
        ctx.scale(scale, scale)
        ctx.translate(-223.2, -313.4)
        ctx.fillStyle = item.color
        ctx.fill(drop)
        ctx.restore()
      }
    }
    ctx.globalAlpha = 1
  }

  return { resize, frame, trail, sparks, drip, splash }
}
