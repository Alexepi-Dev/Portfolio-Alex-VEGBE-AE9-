import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Icosahedron, MeshDistortMaterial } from '@react-three/drei'
import { useEffect, useRef } from 'react'

function Shape({ pointer }) {
  const ref = useRef(null)
  useFrame((state, delta) => {
    if (!ref.current) return
    ref.current.rotation.x += delta * 0.18
    ref.current.rotation.y += delta * 0.26
    const tx = pointer.current.x * 0.35
    const ty = pointer.current.y * 0.25
    ref.current.rotation.y += (tx - ref.current.rotation.y) * 0.02
    ref.current.rotation.x += (-ty - ref.current.rotation.x) * 0.02
    ref.current.position.x = pointer.current.x * 0.18
    ref.current.position.y = pointer.current.y * 0.12
  })
  return (
    <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.7}>
      <Icosahedron ref={ref} args={[1.15, 1]} scale={1.15}>
        <MeshDistortMaterial
          color="#ff8a2a"
          wireframe
          transparent
          opacity={0.28}
          distort={0.18}
          speed={1.6}
          roughness={0.2}
        />
      </Icosahedron>
    </Float>
  )
}

export default function HeroScene() {
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="hero-3d-canvas" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.2], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 3, 4]} intensity={1.2} color="#ffb36a" />
        <Shape pointer={pointer} />
      </Canvas>
    </div>
  )
}
