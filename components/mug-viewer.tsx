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
  onUpdateElement?: (id: string, updates: Partial<DesignElement>) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  isDraggingExternal?: boolean;
  setIsDraggingExternal?: (isDragging: boolean) => void;
}

function CeramicMug({
  colors,
  elements,
  modelUrl,
  onUpdateElement,
  selectedElementId,
  onSelectElement,
  setIsDraggingExternal,
}: {
  colors: MugColors;
  elements: DesignElement[];
  modelUrl: string;
  onUpdateElement?: (id: string, updates: Partial<DesignElement>) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  setIsDraggingExternal?: (isDragging: boolean) => void;
}) {
  const { scene: originalScene } = useGLTF(modelUrl);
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
    texture.flipY = false; // Set to false to correct upside-down orientation for this model
    texture.needsUpdate = true;
    return texture;
  }, [colors.body, elements]);

  // 1. Scene and Box are stable
  const scene = useMemo(() => originalScene.clone(), [originalScene]);
  const box = useMemo(() => new THREE.Box3().setFromObject(scene), [scene]);
  const boxSize = useMemo(() => box.getSize(new THREE.Vector3()), [box]);
  const center = useMemo(() => box.getCenter(new THREE.Vector3()), [box]);

  // 2. Get viewport info
  const { viewport } = useThree();

  // 3. Calculate model properties stably
  const { position, scaleFactor } = useMemo(() => {
    if (!boxSize.y)
      return {
        position: [0, -1.2, 0] as [number, number, number],
        scaleFactor: 1,
      };

    // Responsive target height based on viewport aspect ratio
    // If aspect < 1 (portrait/mobile), use a smaller multiplier
    const isPortrait = viewport.aspect < 1.0;
    const targetHeight = viewport.height * (isPortrait ? 0.45 : 0.6);
    const s = targetHeight / boxSize.y;

    // Anchor strictly to the floor plane at y = -1.19
    const floorY = -1.19;
    const yPos = floorY - box.min.y * s;
    return {
      scaleFactor: s,
      position: [-center.x * s, yPos, -center.z * s] as [number, number, number],
    };
  }, [box, boxSize.y, center, viewport.height, viewport.aspect]);

  // Apply texture to the model
  useLayoutEffect(() => {
    if (!designTexture || !scene) return;

    scene.traverse((child: THREE.Object3D) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        console.log("🔍 Mesh found:", mesh.name); // Helps identify the correct part

        if (mesh.material) {
          const m = mesh.material as THREE.MeshStandardMaterial;
          m.map = designTexture;
          m.needsUpdate = true;
        }
      }
    });
  }, [scene, designTexture]);

  const isDragging = useRef(false);
  const dragStartPos = useRef<{
    x: number;
    y: number;
    elementX: number;
    elementY: number;
  } | null>(null);

  const handlePointerDown = (e: any) => {
    if (!e.uv) return;
    e.stopPropagation();

    // Map UV (0-1) to design space (240x100)
    const designX = e.uv.x * 240;
    const designY = e.uv.y * 100;

    // Find element under cursor (check in reverse order for z-index)
    const hitElement = [...elements].reverse().find((el) => {
      return (
        designX >= el.x &&
        designX <= el.x + el.width &&
        designY >= el.y &&
        designY <= el.y + el.height
      );
    });

    if (hitElement) {
      if (onSelectElement) onSelectElement(hitElement.id);
      isDragging.current = true;
      if (setIsDraggingExternal) setIsDraggingExternal(true);
      dragStartPos.current = {
        x: designX,
        y: designY,
        elementX: hitElement.x,
        elementY: hitElement.y,
      };
      // Disable orbit controls immediately for this pointer interaction
      if (e.buttons === 1) e.target.releasePointerCapture(e.pointerId);
    } else {
      if (onSelectElement) onSelectElement(null);
    }
  };

  const handlePointerMove = (e: any) => {
    if (
      !isDragging.current ||
      !dragStartPos.current ||
      !selectedElementId ||
      !e.uv
    )
      return;
    e.stopPropagation();

    const designX = e.uv.x * 240;
    const designY = e.uv.y * 100;

    const deltaX = designX - dragStartPos.current.x;
    const deltaY = designY - dragStartPos.current.y;

    if (onUpdateElement) {
      onUpdateElement(selectedElementId, {
        x: dragStartPos.current.elementX + deltaX,
        y: dragStartPos.current.elementY + deltaY,
      });
    }
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    if (setIsDraggingExternal) setIsDraggingExternal(false);
    dragStartPos.current = null;
  };

  return (
    <group
      ref={groupRef}
      position={position}
      dispose={null}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <primitive object={scene} scale={scaleFactor} />
    </group>
  );
}

// useGLTF.preload("/Mug%203D%20Model%20by%20Roabon.glb");

function CameraController({
  enabled = true,
  viewAngle,
}: {
  enabled?: boolean;
  viewAngle: number;
}) {
  const controlsRef = useRef<any>(null);
  const lastAngleRef = useRef(viewAngle);

  useLayoutEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.4, 0);
      controlsRef.current.update();
    }
  }, []);

  // Simple reactive update when viewAngle changes from parent
  useLayoutEffect(() => {
    if (controlsRef.current && viewAngle !== lastAngleRef.current) {
      // Only rotate if manually triggered (not during user dragging)
      if (enabled) {
        controlsRef.current.setAzimuthalAngle((viewAngle * Math.PI) / 180);
        controlsRef.current.update();
      }
      lastAngleRef.current = viewAngle;
    }
  }, [viewAngle, enabled]);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={enabled}
      enableRotate={true}
      enablePan={false}
      enableZoom={true}
      minDistance={3}
      maxDistance={8}
      enableDamping={true}
      dampingFactor={0.05}
      target={[0, 0.4, 0]}
      maxPolarAngle={Math.PI / 1.8}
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
  modelUrl,
  onUpdateElement,
  selectedElementId,
  onSelectElement,
}: MugViewerProps) {
  const { resolvedTheme } = useTheme();
  const bgColor = resolvedTheme === "dark" ? "#09090b" : "#fafafa";
  const [isDragging, setIsDragging] = useState(false);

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
        onUpdateElement={onUpdateElement}
        selectedElementId={selectedElementId}
        onSelectElement={onSelectElement}
        setIsDraggingExternal={setIsDragging}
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
      <CameraController enabled={!isDragging} viewAngle={viewAngle} />
    </Canvas>
  );
}
