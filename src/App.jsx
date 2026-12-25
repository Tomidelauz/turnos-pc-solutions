import { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { db } from './firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import AnimatedBackground from './AnimatedBackground'
import './index.css'

// ─── Corner Accent Brackets ───────────────────────────────────────────────────
const ESQUINAS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']

function CornerAccents() {
  const refs = useRef([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        refs.current,
        { opacity: 0, scale: 0.6 },
        { opacity: 0.25, scale: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1 }
      )
    })
    return () => ctx.revert()
  }, [])

  return ESQUINAS.map((esquina, i) => (
    <div
      key={esquina}
      ref={(el) => { refs.current[i] = el }}
      className={`corner-accent ${esquina}`}
    />
  ))
}

// ─── Floating data tags (HUD style) ──────────────────────────────────────────
const ETIQUETAS = [
  { label: 'SYS: ONLINE', x: '5%', y: '18%', delay: 0.5 },
  { label: 'SECURE', x: '88%', y: '25%', delay: 0.8 },
  { label: 'v2.0', x: '7%', y: '80%', delay: 1.1 },
]

function HudTags() {
  const refs = useRef([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      ETIQUETAS.forEach(({ delay }, i) => {
        const el = refs.current[i]
        gsap.fromTo(
          el,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 1, ease: 'power2.out', delay }
        )
        // Pulso continuo
        gsap.to(el, {
          opacity: 0.4,
          duration: 2.5 + i * 0.5,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: delay + 1,
        })
      })
    })
    return () => ctx.revert()
  }, [])

  return (
    <div
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2 }}
    >
      {ETIQUETAS.map((t, i) => (
        <div
          key={t.label}
          ref={(el) => { refs.current[i] = el }}
          style={{
            position: 'absolute',
            left: t.x,
            top: t.y,
            opacity: 0,
            fontSize: '9px',
            letterSpacing: '0.18em',
            color: 'rgba(164,230,255,0.7)',
            fontFamily: 'monospace',
            textTransform: 'uppercase',
            borderLeft: '1px solid rgba(164,230,255,0.3)',
            paddingLeft: '8px',
          }}
        >
          {t.label}
        </div>
      ))}
    </div>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────
function App() {
  const [formData, setFormData] = useState({
    nombre: '',
    equipo: '',
    servicio: '',
    problema: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  // GSAP refs para animaciones de entrada
  const headerRef = useRef(null)
  const heroRef = useRef(null)
  const cardRef = useRef(null)
  const footerRef = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

    tl.fromTo(headerRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9 }
    )
    .fromTo(heroRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8 },
      '-=0.4'
    )
    .fromTo(cardRef.current,
      { y: 50, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.9 },
      '-=0.5'
    )
    .fromTo(footerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.7 },
      '-=0.3'
    )

    // Glow pulsante continuo en el título
    gsap.to('.title-glow', {
      textShadow: '0 0 30px rgba(0,209,255,0.9), 0 0 60px rgba(0,209,255,0.4)',
      duration: 2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    })
  }, [])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.nombre || !formData.equipo || !formData.servicio || !formData.problema) {
      alert('Por favor, completá todos los campos.')
      return
    }

    setIsSubmitting(true)
    const { nombre, equipo, servicio, problema } = formData

    try {
      await addDoc(collection(db, 'clientes'), {
        nombreCompleto: nombre,
        tipoEquipo: equipo,
        servicioRequerido: servicio,
        descripcionProblema: problema,
        fechaSolicitud: serverTimestamp(),
        origenContacto: 'Web - Reserva de Turnos',
        estado: 'Nuevo Turno',
      })

      const mensaje =
        `¡Hola! Vengo de la página web para sacar un turno.\n\n` +
        `*Mi nombre es:* ${nombre}\n` +
        `*Equipo:* ${equipo}\n` +
        `*Servicio:* ${servicio}\n` +
        `*Detalle del problema:*\n${problema}\n\n` +
        `¡Avisame cuando puedas revisarlo! Gracias.`

      const numeroCelular = '5492214388765'
      const urlWa = `https://wa.me/${numeroCelular}?text=${encodeURIComponent(mensaje)}`
      window.location.href = urlWa
    } catch (error) {
      console.error('Error al guardar en la base de datos: ', error)
      alert('Uh, hubo un problema al procesar tu reserva. Por favor contactanos por redes de igual manera.')
      setIsSubmitting(false)
    }
  }

  return (
    <>
      {/* ── Fondo interactivo ── */}
      <AnimatedBackground />

      {/* ── Detalles HUD ── */}
      <CornerAccents />
      <HudTags />

      {/* ── Contenido principal ── */}
      <div className="page-root selection:bg-primary selection:text-on-primary">

        {/* Header */}
        <header
          ref={headerRef}
          className="fixed top-0 w-full z-50 bg-[#0b1326]/60 backdrop-blur-xl border-b border-[#3c494e]/15"
          style={{ opacity: 0 }}
        >
          <div className="flex justify-between items-center px-8 py-4 max-w-[1440px] mx-auto w-full">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#a4e6ff]">memory</span>
              <h1 className="text-xl md:text-2xl font-bold tracking-[0.2em] text-[#a4e6ff] drop-shadow-[0_0_10px_rgba(0,209,255,0.5)] font-headline uppercase">
                PC SOLUTIONS
              </h1>
            </div>
            <div className="flex gap-4 items-center">
              <a
                className="text-[#dae2fd]/60 hover:text-[#a4e6ff] transition-all duration-300 font-label text-[9px] sm:text-[10px] uppercase tracking-[0.1em] border border-[#a4e6ff]/20 px-2 sm:px-3 py-1 rounded-full whitespace-nowrap"
                href="https://pc-repair-manager.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Seguir <span className="hidden xs:inline">Reparación</span>
              </a>
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="flex-grow pt-28 pb-12 px-6 relative flex flex-col items-center">

          <section className="w-full max-w-md relative z-10">

            {/* Hero Header */}
            <div ref={heroRef} className="mb-10 text-center" style={{ opacity: 0 }}>
              <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-on-surface uppercase">
                Reserva tu{' '}
                <span className="title-glow" style={{ color: '#a4e6ff' }}>
                  Turno
                </span>
              </h2>
              <p className="mt-2 text-[#dae2fd]/60 font-body text-sm lowercase tracking-wider">
                Servicio Técnico Especializado
              </p>
              <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-primary/40 to-transparent mx-auto mt-4" />
            </div>

            {/* Booking Form Panel */}
            <div
              ref={cardRef}
              className="glass-panel p-8 rounded-xl shadow-2xl relative"
              style={{ opacity: 0 }}
            >
              <form className="space-y-6" onSubmit={handleSubmit}>

                <div className="space-y-2">
                  <label className="font-label text-[10px] uppercase tracking-[0.1em] text-[#ddb7ff]/70 text-left block">
                    Nombre Completo
                  </label>
                  <input
                    className="w-full bg-[#171f33]/50 border-none rounded-lg p-4 text-on-surface placeholder:text-[#bbc9cf]/30 focus:ring-0 input-focus-glow transition-all duration-300 font-body text-sm"
                    type="text"
                    name="nombre"
                    placeholder="Tu Nombre y Apellido"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-label text-[10px] uppercase tracking-[0.1em] text-[#ddb7ff]/70 text-left block">
                    Tipo de Equipo
                  </label>
                  <select
                    className="w-full bg-[#171f33]/50 border-none rounded-lg p-4 text-on-surface focus:ring-0 transition-all duration-300 font-body text-sm appearance-none cursor-pointer"
                    name="equipo"
                    value={formData.equipo}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                  >
                    <option value="" disabled>Seleccioná tu equipo...</option>
                    <option value="Notebook">Notebook</option>
                    <option value="PC Escritorio">PC Escritorio</option>
                    <option value="All-in-One">All-in-One</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="font-label text-[10px] uppercase tracking-[0.1em] text-[#ddb7ff]/70 text-left block">
                    Servicio Requerido
                  </label>
                  <select
                    className="w-full bg-[#171f33]/50 border-none rounded-lg p-4 text-on-surface focus:ring-0 transition-all duration-300 font-body text-sm appearance-none cursor-pointer"
                    name="servicio"
                    value={formData.servicio}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                  >
                    <option value="" disabled>¿Qué necesitás hacer?</option>
                    <option value="Reparación">Reparación</option>
                    <option value="Armado">Armado</option>
                    <option value="Mantenimiento">Mantenimiento</option>
                    <option value="Actualización">Actualización</option>
                    <option value="Consulta">Consulta</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="font-label text-[10px] uppercase tracking-[0.1em] text-[#ddb7ff]/70 text-left block">
                    Descripción del Problema
                  </label>
                  <textarea
                    className="w-full bg-[#171f33]/50 border-none rounded-lg p-4 text-on-surface placeholder:text-[#bbc9cf]/30 focus:ring-0 input-focus-glow transition-all duration-300 font-body text-sm resize-none"
                    rows="4"
                    name="problema"
                    placeholder="Contame qué le pasa a la compu..."
                    value={formData.problema}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <button
                  className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-primary to-primary-container p-[1px] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,209,255,0.4)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isSubmitting}
                >
                  <div className="bg-[#131b2e]/20 backdrop-blur-sm px-6 py-4 rounded-[calc(0.75rem-1px)] flex items-center justify-center gap-3">
                    <span className="material-symbols-outlined text-on-primary text-sm">bolt</span>
                    <span className="font-label font-bold text-on-primary uppercase tracking-widest text-xs">
                      {isSubmitting ? 'Procesando...' : 'Confirmar y WhatsApp'}
                    </span>
                  </div>
                </button>

              </form>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer
          ref={footerRef}
          className="bg-[#060e20]/80 backdrop-blur-md w-full py-8 px-8 border-t border-[#3c494e]/15 mt-auto relative z-10"
          style={{ opacity: 0 }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 max-w-[1440px] mx-auto w-full">
            <div className="flex flex-col gap-2 items-center md:items-start text-center md:text-left">
              <span className="text-sm font-bold text-[#a4e6ff] font-headline tracking-[0.15em]">PC SOLUTIONS</span>
              <span className="font-body text-[10px] uppercase tracking-[0.1em] text-[#dae2fd]/40">
                © 2024 TODOS LOS DERECHOS RESERVADOS.
              </span>
            </div>
            <nav className="flex gap-6">
              <a
                className="font-label text-[9px] uppercase tracking-[0.1em] text-[#dae2fd]/40 hover:text-primary transition-all"
                href="https://pc-repair-manager.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Seguimiento
              </a>
            </nav>
          </div>
        </footer>

      </div>
    </>
  )
}

export default App
