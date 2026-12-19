import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { motion } from 'framer-motion'

function Bead({ y, on, onClick }) {
  const m = useRef()
  useFrame((_, dt) => { m.current.position.y += (y - m.current.position.y) * Math.min(1, dt * 10) })
  return <mesh ref={m} onClick={onClick} onPointerOver={() => (document.body.style.cursor = 'pointer')} scale={[1, .55, 1]}>
    <sphereGeometry args={[.3, 24, 16]} /><meshStandardMaterial color={on ? '#ffc65a' : '#7c5cd6'} metalness={.5} roughness={.3} /></mesh>
}
function Abacus({ onValue }) {
  const [c, setC] = useState([0, 0, 0, 0, 0])
  const toggle = (r, i) => setC(a => { const n = [...a]; n[r] = i < n[r] ? i : i + 1; onValue(n.reduce((s, v, k) => s + v * 10 ** (4 - k), 0)); return n })
  return (
    <Canvas camera={{ position: [0, 0, 6.5], fov: 40 }}>
      <ambientLight intensity={.8} /><pointLight position={[3, 3, 5]} intensity={40} />
      <mesh><boxGeometry args={[6, 3.4, .2]} /><meshStandardMaterial color="#1a1230" wireframe /></mesh>
      {c.map((cnt, r) => (
        <group key={r} position={[(r - 2) * 1.1, 0, 0]}>
          <mesh><cylinderGeometry args={[.04, .04, 3.2, 8]} /><meshStandardMaterial color="#cbb8ff" metalness={1} roughness={.2} /></mesh>
          {[0, 1, 2, 3, 4].map(i => <Bead key={i} on={i < cnt} y={i < cnt ? -1.2 + i * .36 : 1.2 - (4 - i) * .36} onClick={() => toggle(r, i)} />)}
        </group>))}
    </Canvas>
  )
}
function Face() {
  const g = useRef(), scan = useRef()
  useFrame(({ clock }, dt) => { g.current.rotation.y = Math.sin(clock.elapsedTime * .6) * .6; scan.current.position.y = Math.sin(clock.elapsedTime * 1.4) * 1.4 })
  return (
    <>
      <group ref={g} scale={[1, 1.3, .95]}>
        <mesh><icosahedronGeometry args={[1.1, 3]} /><meshBasicMaterial color="#22d3ee" wireframe transparent opacity={.5} /></mesh>
        <points><icosahedronGeometry args={[1.1, 4]} /><pointsMaterial color="#f0abfc" size={.03} /></points>
      </group>
      <mesh ref={scan}><planeGeometry args={[3.4, .04]} /><meshBasicMaterial color="#ec4899" /></mesh>
      {[0, 1, 2, 3, 4, 5].map(i => <mesh key={i} position={[(i - 2.5) * .62, -2.3, 0]}><planeGeometry args={[.5, .35]} /><meshBasicMaterial color={i % 3 === 1 ? '#ffc65a' : '#3b3b66'} transparent opacity={.8} /></mesh>)}
    </>
  )
}

export default function Detail({ p, onClose }) {
  const [val, setVal] = useState(0)
  return (
    <motion.div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={p.title}>
      <motion.div className="glass mx-auto my-8 grid max-w-5xl gap-8 p-6 md:grid-cols-2 md:p-10" initial={{ y: 70, scale: .94, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
        <div>
          <h2 className="text-4xl font-extrabold">{p.title}</h2>
          <p className="mt-2 text-white/70">{p.sub}</p>
          <ul className="mt-6 space-y-3 text-white/85">{p.points.map(t => <li key={t}>{t}</li>)}</ul>
          <p className="mt-6 flex flex-wrap gap-2">{p.tech.map(t => <span key={t} className="rounded-full border border-white/20 px-3 py-1 text-sm">{t}</span>)}</p>
          <div className="mt-8 flex gap-3"><a className="btn" href="https://github.com/sainathreddy0324-web" target="_blank" rel="noreferrer">GitHub</a><button className="btn" onClick={onClose}>Close</button></div>
        </div>
        <div>
          <div className="h-80 rounded-2xl bg-black/40">{p.id === 'abacus' ? <Abacus onValue={setVal} /> : <Canvas camera={{ position: [0, 0, 6], fov: 40 }}><Face /></Canvas>}</div>
          <p className="mt-3 text-sm text-white/60">{p.id === 'abacus' ? `Click the beads to slide them. Value: ${val}` : 'Illustrative face-mesh and frame-scan visualization.'}</p>
        </div>
      </motion.div>
    </motion.div>
  )
}
