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
import { useTheme } from "next-themes";
import type { DesignElement, MugColors } from "@/lib/types";

interface MugViewerProps {
  elements: DesignElement[];
  colors: MugColors;
  viewAngle: number;
  setViewAngle: (angle: number) => void;
  isAnimating: boolean;
  modelUrl: string;
}

function CeramicMug({
  colors,
  elements,
  modelUrl,
}: {
  colors: MugColors;
  elements: DesignElement[];
  modelUrl: string;
}) {
  const { scene } = useGLTF(modelUrl);
  const { size } = useThree();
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
        ctx.font = `${element.fontStyle || "normal"} ${element.fontWeight || "normal"} ${(element.fontSize || 16) * scaleY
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
    const boxSize = box.getSize(new THREE.Vector3());

    const maxDim = Math.max(boxSize.x, boxSize.y, boxSize.z);

    // Responsive scaling: Smaller on mobile, standard on desktop
    const isMobile = size.width < 768; // Standard md breakpoint
    const targetSize = isMobile ? 1.2 : 2.2;

    const scale = targetSize / maxDim;

    // Calculate centered position
    // We want the model centered horizontally and sitting at y=0
    const position: [number, number, number] = [
      -center.x * scale,
      -box.min.y * scale, // Sit on ground instead of center
      -center.z * scale,
    ];

    setModelProps({ position, scale });
  }, [scene, size.width]);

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

// useGLTF.preload("/Mug%203D%20Model%20by%20Roabon.glb");

function CameraController() {
  const controlsRef = useRef<any>(null);

  useLayoutEffect(() => {
    if (controlsRef.current) {
      // Set target to center of mug (slightly above ground)
      controlsRef.current.target.set(0, 0.4, 0);
      controlsRef.current.update();
    }
  }, []);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={3}
      maxDistance={8}
      enableDamping={true}
      dampingFactor={0.05}
      target={[0, 0.4, 0]}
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
  modelUrl,
}: MugViewerProps) {
  const { resolvedTheme } = useTheme();
  const bgColor = resolvedTheme === "dark" ? "#09090b" : "#fafafa";

  return (
    <Canvas
      shadows
      camera={{ position: [0, 1.5, 4.5], fov: 40 }}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      className="touch-none"
    >
      <color attach="background" args={[bgColor]} />

      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={0.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-3, 3, -3]} intensity={0.4} />

      {/* Environment */}
      <Environment preset="studio" />

      {/* Mug */}
      <CeramicMug
        colors={colors}
        elements={elements}
        modelUrl={modelUrl}
      />

      {/* Shadow */}
      <ContactShadows
        position={[0, -1.19, 0]}
        opacity={0.3}
        scale={8}
        blur={2}
        far={4}
      />

      {/* Camera Controls - Free Rotation */}
      <CameraController />
    </Canvas>
  );
}
