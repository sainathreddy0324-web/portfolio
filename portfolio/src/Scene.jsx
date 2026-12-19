import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Billboard, Environment, Lightformer, PerformanceMonitor, RoundedBox, Text, Float } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { projects, skills, certs } from './data.js'

const Z = { hero: 0, about: -32, projects: -62, skills: -100, certs: -132, contact: -168 }
const GOLD = new THREE.Color('#ffc65a')
const sstep = THREE.MathUtils.smoothstep

function Particles({ count, burstStart }) {
  const mat = useRef()
  const { pos, col, seed } = useMemo(() => {
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), seed = new Float32Array(count)
    const pal = ['#a78bfa', '#ec4899', '#22d3ee', '#3b82f6'].map(c => new THREE.Color(c))
    for (let i = 0; i < count; i++) {
      const z = 10 - Math.random() * 180
      pos.set([(Math.random() - .5) * 50, (Math.random() - .5) * 34, z], i * 3)
      let c = GOLD
      if (z < -46 && z > -84) c = pal[(Math.random() * 4) | 0]
      else if (z <= -84 && z > -140) c = pal[Math.random() < .6 ? 0 : 3]
      col.set([c.r, c.g, c.b], i * 3); seed[i] = Math.random()
    }
    return { pos, col, seed }
  }, [count])
  useFrame(({ clock, camera, pointer, raycaster }) => {
    const u = mat.current.uniforms
    u.uTime.value = clock.elapsedTime
    u.uBurst.value = THREE.MathUtils.clamp((clock.elapsedTime - burstStart) / 3, 0, 1)
    raycaster.setFromCamera(pointer, camera); raycaster.ray.at(12, u.uMouse.value)
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={pos} itemSize={3} />
        <bufferAttribute attach="attributes-aCol" count={count} array={col} itemSize={3} />
        <bufferAttribute attach="attributes-aSeed" count={count} array={seed} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial ref={mat} transparent depthWrite={false} blending={THREE.AdditiveBlending}
        uniforms={{ uTime: { value: 0 }, uBurst: { value: 0 }, uMouse: { value: new THREE.Vector3() } }}
        vertexShader={`uniform float uTime,uBurst;uniform vec3 uMouse;attribute vec3 aCol;attribute float aSeed;varying vec3 vCol;varying float vA;
        void main(){float e=1.-pow(1.-uBurst,3.);vec3 p=position;p.xy=mix(p.xy*.04,p.xy,e);
        p+=vec3(sin(uTime*.3+aSeed*20.),cos(uTime*.25+aSeed*11.),sin(uTime*.2+aSeed*7.))*.35;
        vec3 d=p-uMouse;float m=smoothstep(4.,0.,length(d));p+=normalize(d+1e-4)*m*2.;
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=(2.+aSeed*3.)*(60./-mv.z);gl_Position=projectionMatrix*mv;vCol=aCol;vA=.4+.6*aSeed;}`}
        fragmentShader={`varying vec3 vCol;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vCol*1.5,vA*smoothstep(.5,0.,d));}`} />
    </points>
  )
}

function Rig({ prog }) {
  useFrame(({ camera, pointer }, dt) => {
    const p = prog.current, d = THREE.MathUtils.damp
    camera.position.z = d(camera.position.z, 8 - p * 176, 3, dt)
    camera.position.x = d(camera.position.x, pointer.x * .8 + Math.sin(p * 12) * .6, 2, dt)
    camera.position.y = d(camera.position.y, pointer.y * .5, 2, dt)
    camera.lookAt(camera.position.x * .3, camera.position.y * .3, camera.position.z - 10)
  })
  return null
}

function Emblem() {
  const g = useRef()
  const curves = useMemo(() => [0, Math.PI].map(ph => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
    Array.from({ length: 120 }, (_, i) => { const t = i / 120 * Math.PI * 2
      return new THREE.Vector3(Math.cos(t) * 1.7, Math.sin(t) * 1.7 + Math.sin(t * 3 + ph) * .35, Math.cos(t * 3 + ph) * .5) }), true), 240, .02, 6, true)), [])
  useFrame((_, dt) => { g.current.rotation.y += dt * .35 })
  return (
    <group position={[0, 1.6, 0]}>
      <group ref={g}>{curves.map((geo, i) => <mesh key={i} geometry={geo}><meshBasicMaterial color={i ? '#ffe3a0' : '#ffb02e'} toneMapped={false} /></mesh>)}</group>
      <mesh><torusGeometry args={[1.35, .035, 12, 96]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} /></mesh>
      <Text fontSize={.9} color="#ffd27a" anchorX="center" anchorY="middle" fontWeight={700}>SR</Text>
    </group>
  )
}

function About() {
  const words = ['Software', 'Intelligence', 'Machine Learning', 'Cross-platform']
  return (
    <group position={[0, 0, Z.about]}>
      {words.map((w, i) => (
        <Float key={w} speed={1.4} floatIntensity={1.5}>
          <Text position={[(i % 2 ? 1 : -1) * (4 + i), (i - 1.5) * 2, -i * 2]} fontSize={.9 + i * .1} color={i % 2 ? '#a78bfa' : '#ffc65a'} fillOpacity={.55}>{w}</Text>
        </Float>
      ))}
      {[3, 5, 7].map((r, i) => <mesh key={r} rotation={[i, i * 1.3, 0]}><torusGeometry args={[r, .01, 8, 128]} /><meshBasicMaterial color="#ffc65a" transparent opacity={.35} toneMapped={false} /></mesh>)}
    </group>
  )
}

function Glass({ args = [4.2, 5.6, .1], color = '#b78cff', hover, children, ...p }) {
  return (
    <group {...p}>
      <RoundedBox args={args} radius={.18} smoothness={4}>
        <meshPhysicalMaterial color={color} transparent opacity={hover ? .38 : .22} roughness={.05} metalness={.15} clearcoat={1} envMapIntensity={2} />
      </RoundedBox>
      {children}
    </group>
  )
}

function Projects({ onOpen }) {
  const g = useRef(), knot = useRef(), [h, setH] = useState(-1)
  useFrame(({ clock }, dt) => { g.current.rotation.y = Math.sin(clock.elapsedTime * .3) * .2; knot.current.rotation.x += dt * .25; knot.current.rotation.y += dt * .35 })
  return (
    <group ref={g} position={[0, 0, Z.projects]}>
      <mesh ref={knot}><torusKnotGeometry args={[1.1, .28, 160, 20]} /><meshStandardMaterial color="#7c3aed" emissive="#c026d3" emissiveIntensity={.8} wireframe /></mesh>
      {projects.map((p, i) => (
        <Glass key={p.id} color={p.color} hover={h === i} position={[i ? 4.8 : -4.8, 0, 0]} rotation={[0, i ? -.35 : .35, 0]} scale={h === i ? 1.06 : 1}
          onClick={() => onOpen(p.id)} onPointerOver={() => { setH(i); document.body.dataset.hover = 1 }} onPointerOut={() => setH(-1)}>
          <Text position={[0, 1.4, .1]} fontSize={.42} maxWidth={3.5} textAlign="center" color="#fff">{p.title}</Text>
          <Text position={[0, 0, .1]} fontSize={.17} maxWidth={3.3} textAlign="center" color="#e5ddff">{p.sub}</Text>
          <Text position={[0, -1.9, .1]} fontSize={.16} color="#ffd27a">Click to open</Text>
        </Glass>
      ))}
    </group>
  )
}

function Orbit({ items, i, color }) {
  const g = useRef(), r = 3 + i * .9
  useFrame((_, dt) => { g.current.rotation.y += dt * (.15 + i * .04) * (i % 2 ? -1 : 1) })
  return (
    <group ref={g} rotation={[(i - 2) * .16, 0, (i - 2) * .1]}>
      {items.map((t, k) => { const a = k / items.length * Math.PI * 2
        return <Billboard key={t} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}><Text fontSize={.32} color={color}>{t}</Text></Billboard> })}
    </group>
  )
}
function Skills() {
  const core = useRef(), cols = ['#ffc65a', '#e879f9', '#22d3ee', '#a78bfa', '#f9a8d4']
  useFrame(({ clock }) => { core.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2) * .06); core.current.rotation.y = clock.elapsedTime * .4 })
  return (
    <group position={[0, 0, Z.skills]}>
      <mesh ref={core}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#6d28d9" emissive="#a855f7" emissiveIntensity={2.2} toneMapped={false} /></mesh>
      <pointLight color="#a855f7" intensity={60} distance={30} />
      {[-9, 9].flatMap(x => [-4, 4].map(z => <mesh key={x + '' + z} position={[x, 0, z]}><cylinderGeometry args={[.35, .5, 22, 12]} /><meshStandardMaterial color="#2a2140" metalness={1} roughness={.25} /></mesh>))}
      {Object.entries(skills).map(([k, v], i) => <Orbit key={k} items={v} i={i} color={cols[i]} />)}
    </group>
  )
}

function Certs() {
  return (
    <group position={[0, 0, Z.certs]}>
      {certs.map((c, i) => { const a = (i - 2) * .5
        return (
          <Float key={c} speed={1.2} floatIntensity={.8}>
            <Glass args={[3.2, 2, .05]} color="#22d3ee" position={[Math.sin(a) * 8, (i % 2 ? .6 : -.6), -Math.cos(a) * 3]} rotation={[0, -a, 0]}>
              <Text position={[0, 0, .05]} fontSize={.2} maxWidth={2.8} textAlign="center" color="#d9faff">{c}</Text>
            </Glass>
          </Float>) })}
    </group>
  )
}

function SRPoints({ prog }) {
  const ref = useRef()
  const { target, start, cur } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 200
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = 'bold 190px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SR', 200, 105)
    const d = x.getImageData(0, 0, 400, 200).data, t = []
    for (let y = 0; y < 200; y += 3) for (let xx = 0; xx < 400; xx += 3) if (d[(y * 400 + xx) * 4 + 3] > 128) t.push((xx - 200) / 40, (100 - y) / 40, 0)
    const target = new Float32Array(t), start = target.map(() => (Math.random() - .5) * 24)
    return { target, start, cur: new Float32Array(target.length) }
  }, [])
  useFrame(({ clock }) => {
    const a = sstep(prog.current, .86, .985), w = (1 - a) * .5, t = clock.elapsedTime
    for (let i = 0; i < cur.length; i++) cur[i] = start[i] + (target[i] - start[i]) * a + Math.sin(t + i) * w * .2
    ref.current.attributes.position.needsUpdate = true
  })
  return (
    <points position={[0, 0, Z.contact]}>
      <bufferGeometry ref={ref}><bufferAttribute attach="attributes-position" count={cur.length / 3} array={cur} itemSize={3} /></bufferGeometry>
      <pointsMaterial color="#ffc65a" size={.07} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </points>
  )
}

export default function Scene({ prog, onOpen }) {
  const [tier, setTier] = useState(2)
  const counts = [3500, 7000, 14000]
  return (
    <Canvas dpr={tier === 2 ? [1, 1.5] : 1} camera={{ position: [0, 0, 8], fov: 55, far: 300 }} gl={{ antialias: false, powerPreference: 'high-performance' }}>
      <color attach="background" args={['#06050a']} />
      <fog attach="fog" args={['#06050a', 30, 140]} />
      <PerformanceMonitor onDecline={() => setTier(t => Math.max(0, t - 1))} />
      <ambientLight intensity={.4} />
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={4} position={[0, 5, -5]} scale={[10, 3, 1]} color="#ffd27a" />
        <Lightformer form="rect" intensity={3} position={[-6, 0, 3]} scale={[3, 8, 1]} color="#a855f7" />
        <Lightformer form="rect" intensity={3} position={[6, 0, 3]} scale={[3, 8, 1]} color="#22d3ee" />
      </Environment>
      <Rig prog={prog} />
      <Particles count={counts[tier]} burstStart={1.4} />
      <Emblem /><About /><Projects onOpen={onOpen} /><Skills /><Certs /><SRPoints prog={prog} />
      {tier > 0 && <EffectComposer multisampling={0}><Bloom mipmapBlur intensity={tier === 2 ? 1.1 : .7} luminanceThreshold={.25} /></EffectComposer>}
    </Canvas>
  )
}
