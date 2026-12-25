import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

// ─── Hero Image con zoom-in al abrir ─────────────────────────────────────────
function HeroImage() {
  const imgRef = useRef(null)
  const overlayRef = useRef(null)

  useEffect(() => {
    // Image starts zoomed in and zooms OUT to normal (cinematic reveal)
    gsap.fromTo(
      imgRef.current,
      { scale: 1.35, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 3.5,
        ease: 'power2.out',
        delay: 0.2,
      }
    )
    // Overlay darkens slightly as image settles
    gsap.fromTo(
      overlayRef.current,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 2.5,
        ease: 'power1.inOut',
        delay: 0.8,
      }
    )

    // Subtle breathing zoom loop after initial animation
    gsap.to(imgRef.current, {
      scale: 1.05,
      duration: 20,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 3.8,
    })
  }, [])

  return (
    <div className="hero-image-container" aria-hidden="true">
      <img
        ref={imgRef}
        src="/gaming-pc-bg.png"
        alt=""
        className="hero-image"
      />
      {/* Dark gradient overlay so content is legible */}
      <div ref={overlayRef} className="hero-overlay" style={{ opacity: 0 }} />
    </div>
  )
}

// ─── Neon Orbs animados con GSAP ─────────────────────────────────────────────
function NeonOrbs() {
  const orb1 = useRef(null)
  const orb2 = useRef(null)
  const orb3 = useRef(null)

  useEffect(() => {
    gsap.to(orb1.current, {
      x: 80, y: 60, duration: 8,
      ease: 'sine.inOut', yoyo: true, repeat: -1,
    })
    gsap.to(orb2.current, {
      x: -100, y: -80, duration: 11,
      ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2,
    })
    gsap.to(orb3.current, {
      x: 60, y: -50, duration: 9,
      ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 4,
    })
  }, [])

  return (
    <div className="orbs-container" aria-hidden="true">
      <div ref={orb1} className="orb orb-1" />
      <div ref={orb2} className="orb orb-2" />
      <div ref={orb3} className="orb orb-3" />
    </div>
  )
}

// ─── Canvas de partículas con conexiones interactivas ────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null)
  const mouse = useRef({ x: -9999, y: -9999 })
  const animRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let W = (canvas.width = window.innerWidth)
    let H = (canvas.height = window.innerHeight)

    const NUM_PARTICLES = window.innerWidth < 600 ? 40 : 70
    const MAX_DIST = 140
    const MOUSE_REPEL = 100
    const COLORS = ['#a4e6ff', '#ddb7ff', '#5ac8ff', '#b48eff', '#00d1ff']

    class Particle {
      constructor() { this.reset(true) }

      reset(init = false) {
        this.x = Math.random() * W
        this.y = init ? Math.random() * H : H + 10
        this.size = 0.8 + Math.random() * 1.6
        this.color = COLORS[Math.floor(Math.random() * COLORS.length)]
        this.speedX = (Math.random() - 0.5) * 0.3
        this.speedY = -0.1 - Math.random() * 0.25
        this.opacity = 0.2 + Math.random() * 0.5
        this.pulse = Math.random() * Math.PI * 2
        this.pulseSpeed = 0.01 + Math.random() * 0.02
      }

      update() {
        this.pulse += this.pulseSpeed
        const pulseFactor = 0.85 + Math.sin(this.pulse) * 0.15

        const dx = this.x - mouse.current.x
        const dy = this.y - mouse.current.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < MOUSE_REPEL) {
          const force = (MOUSE_REPEL - dist) / MOUSE_REPEL
          this.x += dx * force * 0.04
          this.y += dy * force * 0.04
        }

        this.x += this.speedX
        this.y += this.speedY
        this.currentOpacity = this.opacity * pulseFactor

        if (this.y < -10) this.reset()
        if (this.x < -10) this.x = W + 5
        if (this.x > W + 10) this.x = -5
      }

      draw() {
        ctx.save()
        ctx.globalAlpha = this.currentOpacity
        ctx.fillStyle = this.color
        ctx.shadowColor = this.color
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    const particles = Array.from({ length: NUM_PARTICLES }, () => new Particle())

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.2
            ctx.save()
            ctx.globalAlpha = alpha
            const grad = ctx.createLinearGradient(
              particles[i].x, particles[i].y,
              particles[j].x, particles[j].y
            )
            grad.addColorStop(0, particles[i].color)
            grad.addColorStop(1, particles[j].color)
            ctx.strokeStyle = grad
            ctx.lineWidth = 0.5
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke()
            ctx.restore()
          }
        }
      }

      particles.forEach(p => { p.update(); p.draw() })
      animRef.current = requestAnimationFrame(draw)
    }

    draw()

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      const clientY = e.touches ? e.touches[0].clientY : e.clientY
      mouse.current = { x: clientX - rect.left, y: clientY - rect.top }
    }
    const onLeave = () => { mouse.current = { x: -9999, y: -9999 } }
    const onResize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('mouseleave', onLeave)
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
}

// ─── Scanlines + Vignette ────────────────────────────────────────────────────
function ScanLines() {
  return <div className="scanlines" aria-hidden="true" />
}

function Vignette() {
  return <div className="vignette" aria-hidden="true" />
}

// ─── Export principal ────────────────────────────────────────────────────────
export default function AnimatedBackground() {
  return (
    <div className="animated-bg" aria-hidden="true">
      <HeroImage />
      <ParticleCanvas />
      <NeonOrbs />
      <ScanLines />
      <Vignette />
    </div>
  )
}
