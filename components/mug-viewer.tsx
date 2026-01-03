"use client";

import { useRef, useMemo, useLayoutEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  ContactShadows,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import type { DesignElement, MugColors } from "@/lib/types";

interface MugViewerProps {
  elements: DesignElement[];
  colors: MugColors;
  viewAngle: number;
  setViewAngle: (angle: number) => void;
  isAnimating: boolean;
}

function CeramicMug({
  colors,
  elements,
}: {
  colors: MugColors;
  elements: DesignElement[];
}) {
  const { scene } = useGLTF("/Mug%203D%20Model%20by%20Roabon.glb");
  const groupRef = useRef<THREE.Group>(null);

  // Create texture from design elements
  const designTexture = useMemo(() => {
    if (typeof window === "undefined") return null;

    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Fill with body color
    ctx.fillStyle = colors.body;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw elements
    elements.forEach((element) => {
      ctx.save();

      // Scale element position to texture space
      const scaleX = canvas.width / 240;
      const scaleY = canvas.height / 100;

      const centerX = (element.x + element.width / 2) * scaleX;
      const centerY = (element.y + element.height / 2) * scaleY;

      ctx.translate(centerX, centerY);
      ctx.rotate((element.rotation * Math.PI) / 180);

      if (element.type === "image" && element.src) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = element.src;
        if (img.complete) {
          ctx.drawImage(
            img,
            (-element.width * scaleX) / 2,
            (-element.height * scaleY) / 2,
            element.width * scaleX,
            element.height * scaleY,
          );
        }
      } else if (element.type === "text" && element.text) {
        ctx.font = `${element.fontStyle || "normal"} ${element.fontWeight || "normal"} ${
          (element.fontSize || 16) * scaleY
        }px ${element.fontFamily || "Geist, sans-serif"}`;
        ctx.fillStyle = element.color || "#000000";
        ctx.textAlign = element.textAlign || "left";
        ctx.textBaseline = "middle";

        if (element.backgroundColor) {
          const metrics = ctx.measureText(element.text);
          ctx.fillStyle = element.backgroundColor;
          ctx.fillRect(
            -metrics.width / 2 - 10,
            (-element.fontSize! * scaleY) / 2 - 5,
            metrics.width + 20,
            element.fontSize! * scaleY + 10,
          );
          ctx.fillStyle = element.color || "#000000";
        }

        ctx.fillText(element.text, 0, 0);
      }

      ctx.restore();
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.flipY = false;
    texture.needsUpdate = true;
    return texture;
  }, [colors.body, elements]);

  const [modelProps, setModelProps] = useState({
    position: [0, 0, 0] as [number, number, number],
    scale: 1,
  });

  useLayoutEffect(() => {
    if (!scene) return;

    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 3; // Desired size in world units
    const scale = targetSize / maxDim;

    // Calculate centered position
    // We want the center of the bounding box to be at (0,0,0) AFTER scaling
    // T * R * S order means S happens first locally
    // If we scale, the center point moves to center * scale
    // So we need to translate by -center * scale
    const position: [number, number, number] = [
      -center.x * scale,
      -center.y * scale,
      -center.z * scale,
    ];

    setModelProps({ position, scale });
  }, [scene]);

  // Apply texture to the model
  useMemo(() => {
    if (!designTexture) return;

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        // Apply to everything for now as we don't know the exact mesh names
        // Ideally we'd target specific parts if we knew their names in the GLB
        // For a simple mug model, often it's one mesh or the main body is obvious
        if (mesh.material) {
          const m = mesh.material as THREE.MeshStandardMaterial;
          m.map = designTexture;
          m.needsUpdate = true;
        }
      }
    });
  }, [scene, designTexture]);

  return (
    <group ref={groupRef} position={[0, 0, 0]} dispose={null}>
      <primitive
        object={scene}
        position={modelProps.position}
        scale={modelProps.scale}
      />
    </group>
  );
}

useGLTF.preload("/Mug%203D%20Model%20by%20Roabon.glb");

function CameraController({
  viewAngle,
  isAnimating,
  setViewAngle,
}: {
  viewAngle: number;
  isAnimating: boolean;
  setViewAngle: (angle: number) => void;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  // Handle auto-rotation
  useFrame((_, delta) => {
    if (isAnimating) {
      const newAngle = (viewAngle + delta * 30) % 360;
      setViewAngle(newAngle);
    }
  });

  // Update camera position when viewAngle changes (e.g. buttons or animation)
  // We use useEffect instead of useFrame so that manual orbit controls work when not animating
  useLayoutEffect(() => {
    const radius = 5;
    const rad = (viewAngle * Math.PI) / 180;
    camera.position.x = Math.sin(rad) * radius;
    camera.position.z = Math.cos(rad) * radius;
    camera.position.y = 1;
    camera.lookAt(0, 0, 0);
    controlsRef.current?.update();
  }, [viewAngle, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      minDistance={2}
      maxDistance={10}
    />
  );
}

function GridFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
      <planeGeometry args={[20, 20, 40, 40]} />
      <meshStandardMaterial
        color="#2a2a35"
        wireframe
        transparent
        opacity={0.3}
      />
    </mesh>
  );
}

export function MugViewer({
  elements,
  colors,
  viewAngle,
  setViewAngle,
  isAnimating,
}: MugViewerProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 1, 5], fov: 45 }}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
    >
      <color attach="background" args={["#f5f5f5"]} />

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-5, 3, -5]} intensity={0.5} />
      <spotLight
        position={[0, 10, 0]}
        intensity={0.3}
        angle={0.5}
        penumbra={1}
      />

      {/* Environment */}
      <Environment preset="studio" />

      {/* Mug */}
      <CeramicMug colors={colors} elements={elements} />

      {/* Floor */}
      <GridFloor />
      <ContactShadows
        position={[0, -1.19, 0]}
        opacity={0.4}
        scale={10}
        blur={2}
        far={4}
      />

      {/* Camera Controls */}
      <CameraController
        viewAngle={viewAngle}
        isAnimating={isAnimating}
        setViewAngle={setViewAngle}
      />
    </Canvas>
  );
}
