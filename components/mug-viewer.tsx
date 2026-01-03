"use client"

import { useRef, useMemo } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei"
import * as THREE from "three"
import type { DesignElement, MugColors } from "@/lib/types"

interface MugViewerProps {
  elements: DesignElement[]
  colors: MugColors
  viewAngle: number
  setViewAngle: (angle: number) => void
  isAnimating: boolean
}

function CeramicMug({ colors, elements }: { colors: MugColors; elements: DesignElement[] }) {
  const groupRef = useRef<THREE.Group>(null)

  // Create texture from design elements
  const designTexture = useMemo(() => {
    if (typeof window === "undefined") return null

    const canvas = document.createElement("canvas")
    canvas.width = 2048
    canvas.height = 1024
    const ctx = canvas.getContext("2d")
    if (!ctx) return null

    // Fill with body color
    ctx.fillStyle = colors.body
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw elements
    elements.forEach((element) => {
      ctx.save()

      // Scale element position to texture space
      const scaleX = canvas.width / 240
      const scaleY = canvas.height / 100

      const centerX = (element.x + element.width / 2) * scaleX
      const centerY = (element.y + element.height / 2) * scaleY

      ctx.translate(centerX, centerY)
      ctx.rotate((element.rotation * Math.PI) / 180)

      if (element.type === "image" && element.src) {
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.src = element.src
        if (img.complete) {
          ctx.drawImage(
            img,
            (-element.width * scaleX) / 2,
            (-element.height * scaleY) / 2,
            element.width * scaleX,
            element.height * scaleY,
          )
        }
      } else if (element.type === "text" && element.text) {
        ctx.font = `${element.fontStyle || "normal"} ${element.fontWeight || "normal"} ${
          (element.fontSize || 16) * scaleY
        }px ${element.fontFamily || "Geist, sans-serif"}`
        ctx.fillStyle = element.color || "#000000"
        ctx.textAlign = element.textAlign || "left"
        ctx.textBaseline = "middle"

        if (element.backgroundColor) {
          const metrics = ctx.measureText(element.text)
          ctx.fillStyle = element.backgroundColor
          ctx.fillRect(
            -metrics.width / 2 - 10,
            (-element.fontSize! * scaleY) / 2 - 5,
            metrics.width + 20,
            element.fontSize! * scaleY + 10,
          )
          ctx.fillStyle = element.color || "#000000"
        }

        ctx.fillText(element.text, 0, 0)
      }

      ctx.restore()
    })

    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }, [colors.body, elements])

  // Mug body geometry
  const mugGeometry = useMemo(() => {
    const shape = new THREE.Shape()

    // Mug profile - ceramic mug shape
    shape.moveTo(0, 0)
    shape.lineTo(1.2, 0)
    shape.quadraticCurveTo(1.25, 0.1, 1.2, 0.2)
    shape.lineTo(1.15, 2.2)
    shape.quadraticCurveTo(1.1, 2.4, 1.0, 2.4)
    shape.lineTo(0.1, 2.4)
    shape.quadraticCurveTo(0, 2.4, 0, 2.3)
    shape.lineTo(0, 0)

    const points = shape.getPoints(32)
    const geometry = new THREE.LatheGeometry(
      points.map((p) => new THREE.Vector2(p.x, p.y)),
      64,
    )

    return geometry
  }, [])

  // Handle geometry
  const handleGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.2, 1.8, 0),
      new THREE.Vector3(1.6, 1.6, 0),
      new THREE.Vector3(1.7, 1.2, 0),
      new THREE.Vector3(1.6, 0.8, 0),
      new THREE.Vector3(1.2, 0.6, 0),
    ])

    return new THREE.TubeGeometry(curve, 32, 0.12, 16, false)
  }, [])

  // Rim geometry
  const rimGeometry = useMemo(() => {
    return new THREE.TorusGeometry(1.0, 0.08, 16, 64)
  }, [])

  // Inner surface geometry
  const innerGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0.1, 0.2)
    shape.lineTo(1.05, 0.2)
    shape.lineTo(1.0, 2.3)
    shape.lineTo(0.1, 2.3)
    shape.lineTo(0.1, 0.2)

    const points = shape.getPoints(32)
    return new THREE.LatheGeometry(
      points.map((p) => new THREE.Vector2(p.x, p.y)),
      64,
    )
  }, [])

  return (
    <group ref={groupRef} position={[0, -1.2, 0]}>
      {/* Mug body */}
      <mesh geometry={mugGeometry} castShadow receiveShadow>
        <meshStandardMaterial map={designTexture} roughness={0.3} metalness={0.1} envMapIntensity={0.5} />
      </mesh>

      {/* Inner surface */}
      <mesh geometry={innerGeometry}>
        <meshStandardMaterial color={colors.inner} roughness={0.4} metalness={0.1} side={THREE.BackSide} />
      </mesh>

      {/* Rim */}
      <mesh geometry={rimGeometry} position={[0, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={colors.rim} roughness={0.3} metalness={0.15} />
      </mesh>

      {/* Handle */}
      <mesh geometry={handleGeometry} castShadow>
        <meshStandardMaterial color={colors.handle} roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  )
}

function CameraController({
  viewAngle,
  isAnimating,
  setViewAngle,
}: {
  viewAngle: number
  isAnimating: boolean
  setViewAngle: (angle: number) => void
}) {
  const { camera } = useThree()
  const controlsRef = useRef<any>(null)

  useFrame((_, delta) => {
    if (isAnimating) {
      const newAngle = (viewAngle + delta * 30) % 360
      setViewAngle(newAngle)
    }

    const radius = 5
    const rad = (viewAngle * Math.PI) / 180
    camera.position.x = Math.sin(rad) * radius
    camera.position.z = Math.cos(rad) * radius
    camera.position.y = 1
    camera.lookAt(0, 0, 0)
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={3}
      maxDistance={8}
      minPolarAngle={Math.PI / 4}
      maxPolarAngle={Math.PI / 2}
    />
  )
}

function GridFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
      <planeGeometry args={[20, 20, 40, 40]} />
      <meshStandardMaterial color="#2a2a35" wireframe transparent opacity={0.3} />
    </mesh>
  )
}

export function MugViewer({ elements, colors, viewAngle, setViewAngle, isAnimating }: MugViewerProps) {
  return (
    <Canvas shadows camera={{ position: [0, 1, 5], fov: 45 }} gl={{ preserveDrawingBuffer: true, antialias: true }}>
      <color attach="background" args={["#1e1e24"]} />

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1} castShadow shadow-mapSize={[2048, 2048]} />
      <directionalLight position={[-5, 3, -5]} intensity={0.5} />
      <spotLight position={[0, 10, 0]} intensity={0.3} angle={0.5} penumbra={1} />

      {/* Environment */}
      <Environment preset="studio" />

      {/* Mug */}
      <CeramicMug colors={colors} elements={elements} />

      {/* Floor */}
      <GridFloor />
      <ContactShadows position={[0, -1.19, 0]} opacity={0.4} scale={10} blur={2} far={4} />

      {/* Camera Controls */}
      <CameraController viewAngle={viewAngle} isAnimating={isAnimating} setViewAngle={setViewAngle} />
    </Canvas>
  )
}
