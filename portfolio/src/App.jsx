import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { me, projects } from './data.js'
const Scene = lazy(() => import('./Scene.jsx'))
const Detail = lazy(() => import('./Detail.jsx'))

const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } })()
const lite = reduce || !webgl

function useMagnet() {
  const r = useRef()
  useEffect(() => {
    const el = r.current; if (!el || lite) return
    const mv = e => { const b = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .25}px,${(e.clientY - b.top - b.height / 2) * .25}px)` }
    const out = () => (el.style.transform = '')
    el.addEventListener('mousemove', mv); el.addEventListener('mouseleave', out)
    return () => { el.removeEventListener('mousemove', mv); el.removeEventListener('mouseleave', out) }
  }, [])
  return r
}

function Cursor() {
  const r = useRef()
  useEffect(() => {
    let x = 0, y = 0, tx = 0, ty = 0, raf
    const mv = e => { tx = e.clientX; ty = e.clientY; const t = e.target; r.current.style.transform += ''; const big = t.closest && t.closest('a,button,input,textarea'); r.current.style.width = r.current.style.height = big ? '56px' : '34px'; r.current.style.margin = big ? '-28px 0 0 -28px' : '-17px 0 0 -17px' }
    const loop = () => { x += (tx - x) * .18; y += (ty - y) * .18; r.current.style.transform = `translate(${x}px,${y}px)`; raf = requestAnimationFrame(loop) }
    addEventListener('mousemove', mv); loop()
    return () => { removeEventListener('mousemove', mv); cancelAnimationFrame(raf) }
  }, [])
  return <div id="cursor" ref={r} />
}

function Intro({ done }) {
  return (
    <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-[#06050a]" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 2.6, duration: 1.2 }} style={{ pointerEvents: 'none' }} onAnimationComplete={done}>
      <motion.div className="grid h-40 w-40 place-items-center rounded-full border-2 border-[#ffc65a] display text-5xl font-extrabold text-[#ffc65a]"
        style={{ boxShadow: '0 0 60px #ffc65a66, inset 0 0 40px #ffc65a33' }} initial={{ scale: .6, opacity: 0 }} animate={{ scale: [.6, 1, 1, 6], opacity: [0, 1, 1, 0] }} transition={{ duration: 2.8, times: [0, .35, .7, 1] }}>SR</motion.div>
    </motion.div>
  )
}

function Nav() {
  const go = id => e => { e.preventDefault(); window.__lenis ? window.__lenis.scrollTo('#' + id) : document.getElementById(id)?.scrollIntoView() }
  return (
    <nav className="fixed right-5 top-5 z-40 flex gap-1 rounded-full border border-white/15 bg-black/30 px-2 py-1 text-sm backdrop-blur md:right-8 md:top-7" aria-label="Primary">
      {['about', 'projects', 'skills', 'certifications', 'contact'].map(id => <a key={id} href={'#' + id} onClick={go(id)} className="rounded-full px-3 py-1.5 capitalize hover:bg-white/10">{id === 'certifications' ? 'certs' : id}</a>)}
    </nav>
  )
}

function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' }), [err, setErr] = useState({}), [st, setSt] = useState('idle')
  const m1 = useMagnet(), m2 = useMagnet()
  const submit = async e => {
    e.preventDefault(); const er = {}
    if (f.name.trim().length < 2) er.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address.'
    if (f.message.trim().length < 10) er.message = 'Write at least 10 characters.'
    setErr(er); if (Object.keys(er).length) return
    const ep = import.meta.env.VITE_FORM_ENDPOINT
    if (!ep) { location.href = `mailto:${me.email}?subject=${encodeURIComponent('Portfolio message from ' + f.name)}&body=${encodeURIComponent(f.message + '\n\n' + f.email)}`; setSt('mailto'); return }
    setSt('sending')
    try { const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(f) }); setSt(r.ok ? 'sent' : 'error') } catch { setSt('error') }
  }
  const msg = { sent: 'Message sent. Thank you.', error: 'Could not send. Email me directly instead.', mailto: 'Your mail app should open with the message.', sending: 'Sending…' }[st]
  return (
    <section id="contact" className="flex flex-col justify-end pb-16 pt-[55vh]">
      <h2 className="display max-w-3xl text-4xl font-extrabold md:text-6xl">Let's Build Something Extraordinary</h2>
      <div className="mt-6 flex flex-wrap gap-3">
        <a ref={m1} className="btn" href={`mailto:${me.email}`}>{me.email}</a>
        <a className="btn" href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <a className="btn" href={me.github} target="_blank" rel="noreferrer">GitHub</a>
        <a ref={m2} className="btn" href="/resume.pdf" download="Sainath_Reddy_Resume.pdf">Download resume</a>
      </div>
      <form onSubmit={submit} noValidate className="glass mt-8 grid max-w-xl gap-4 p-6">
        {['name', 'email'].map(k => <div key={k}><label htmlFor={k} className="mb-1 block text-sm capitalize text-white/70">{k}</label><input id={k} type={k === 'email' ? 'email' : 'text'} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} aria-invalid={!!err[k]} />{err[k] && <p className="err">{err[k]}</p>}</div>)}
        <div><label htmlFor="message" className="mb-1 block text-sm text-white/70">Message</label><textarea id="message" rows={4} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} aria-invalid={!!err.message} />{err.message && <p className="err">{err.message}</p>}</div>
        <div className="flex items-center gap-4"><button className="btn" type="submit" disabled={st === 'sending'}>Send message</button><span role="status" className="text-sm text-white/70">{msg}</span></div>
      </form>
    </section>
  )
}

export default function App() {
  const prog = useRef(0), [open, setOpen] = useState(null), [intro, setIntro] = useState(!lite)
  useEffect(() => {
    const onScroll = () => { prog.current = Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))) }
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    if (reduce) return () => removeEventListener('scroll', onScroll)
    const lenis = new Lenis({ lerp: .085 }); window.__lenis = lenis; let raf
    const loop = t => { lenis.raf(t); raf = requestAnimationFrame(loop) }; raf = requestAnimationFrame(loop)
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); lenis.destroy(); window.__lenis = null }
  }, [])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; open ? window.__lenis?.stop() : window.__lenis?.start() }, [open])
  const letters = 'SAINATH REDDY'.split('')
  const proj = projects.find(p => p.id === open)
  return (
    <>
      {lite ? <div className="lite-bg" /> : <div className="canvas-wrap"><Suspense fallback={null}><Scene prog={prog} onOpen={setOpen} /></Suspense></div>}
      {!lite && <Cursor />}
      {intro && <Intro done={() => setIntro(false)} />}
      <Nav />
      <main>
        <section id="hero" className="flex flex-col justify-end pb-[12vh]">
          <h1 className="display text-[clamp(2.6rem,11vw,10rem)] font-extrabold leading-[.9] text-[#ffe3a0]" aria-label="Sainath Reddy">
            {letters.map((c, i) => <motion.span key={i} className="inline-block" initial={lite ? false : { y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: lite ? 0 : 3 + i * .05, duration: .8 }}>{c === ' ' ? '\u00a0' : c}</motion.span>)}
          </h1>
          <motion.p className="mt-4 text-lg text-white/80 md:text-2xl" initial={lite ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4 }}>Software Engineer <span className="text-[#ffc65a]">/</span> AI & ML Developer</motion.p>
        </section>
        <section id="about" className="flex items-center">
          <div className="glass max-w-xl p-8">
            <h2 className="text-3xl font-extrabold md:text-5xl">About</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/85">I'm a Computer Science and Engineering graduate (B.Tech, VFSTR, 2022–2026) who enjoys turning technical ideas into reliable, user-focused software. My interests are software development, artificial intelligence, machine learning and cross-platform application development.</p>
          </div>
        </section>
        <section id="projects" style={{ minHeight: '140vh' }} className="pt-[15vh]">
          <h2 className="display text-4xl font-extrabold md:text-6xl">Projects</h2>
          <p className="mt-3 max-w-md text-white/75">Two glass panels float in the scene as you scroll. Click either one to open it.</p>
          <div className="mt-8 flex flex-wrap gap-3">{projects.map(p => <button key={p.id} className="btn" onClick={() => setOpen(p.id)}>{p.title}</button>)}</div>
        </section>
        <section id="skills" className="pt-[15vh]"><h2 className="display text-4xl font-extrabold md:text-6xl">Skills</h2><p className="mt-3 max-w-md text-white/75">Five rings orbit the core: programming, AI/ML, libraries, tools and fundamentals.</p>
          {lite && <p className="mt-6 max-w-2xl text-white/80">Python, Java, SQL, Kotlin · Machine Learning, Deep Learning, CNN, LSTM, NLP, Ensemble Learning · NumPy, Pandas, Matplotlib, OpenCV, XGBoost · GitHub, Android Studio, Gradle, Google Colab · OOP, DBMS, Operating Systems, Computer Networks</p>}
        </section>
        <section id="certifications" className="pt-[15vh]"><h2 className="display text-4xl font-extrabold md:text-6xl">Certifications</h2>
          {lite && <ul className="mt-6 space-y-2 text-white/80"><li>Programming in Java, NPTEL (2023)</li><li>Python Essentials 1 & 2, Cisco (2025)</li><li>CCNA: Introduction to Networks (2025)</li><li>CCNA: Switching, Routing, and Wireless Essentials (2025)</li><li>CCNA: Enterprise Networking, Security, and Automation (2025)</li></ul>}
        </section>
        <Contact />
      </main>
      <AnimatePresence>{proj && <Suspense fallback={null}><Detail key={proj.id} p={proj} onClose={() => setOpen(null)} /></Suspense>}</AnimatePresence>
    </>
  )
}
