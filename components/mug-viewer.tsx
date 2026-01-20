"use client";

import { useRef, useMemo, useLayoutEffect, useState, useEffect } from "react";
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
  modelUrl?: string;
  onUpdateElement?: (id: string, updates: Partial<DesignElement>) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  showGrid?: boolean;
  showSceneGrid?: boolean;
  isShifted?: boolean;
  isElementDragging?: boolean;
  onDragChange?: (isDragging: boolean) => void;
  showPrintBounds?: boolean;
}

interface CeramicMugProps {
  colors: MugColors;
  elements: DesignElement[];
  modelUrl?: string;
  onUpdateElement?: (id: string, updates: Partial<DesignElement>) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  showGrid?: boolean;
  isShifted?: boolean;
  isElementDragging?: boolean;
  onDragChange?: (isDragging: boolean) => void;
  showPrintBounds?: boolean;
}

function CeramicMug({
  elements,
  colors,
  modelUrl = "/Cup (1).glb",
  onUpdateElement,
  selectedElementId,
  onSelectElement,
  showGrid,
  isShifted,
  isElementDragging,
  onDragChange,
  showPrintBounds = true,
}: CeramicMugProps) {
  const { scene: originalScene } = useGLTF(modelUrl);
  const { size, camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  // Create stable canvas and texture references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  // Initialize texture once
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    // Create canvas if it doesn't exist
    if (!canvasRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = 2048;
      canvas.height = 1024;
      canvasRef.current = canvas;
    }

    // Create texture if it doesn't exist
    if (!textureRef.current && canvasRef.current) {
      const texture = new THREE.CanvasTexture(canvasRef.current);
      texture.flipY = false;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      // Use sRGBEncoding for correct color output if needed, but defaults usually fine
      texture.colorSpace = THREE.SRGBColorSpace;
      textureRef.current = texture;
    }
  }, []);

  // Use a map to cache loaded images so we don't reload/decode them on every frame
  const imageCache = useRef<Map<string, HTMLImageElement>>(new Map());

  // Update canvas content when elements change
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const texture = textureRef.current;
    if (!canvas || !texture) return;

    // Use an offscreen canvas for double buffering
    // This prevents showing a cleared/empty canvas while images are loading
    const offscreenCanvas = document.createElement("canvas");
    offscreenCanvas.width = 2048;
    offscreenCanvas.height = 1024;
    const offCtx = offscreenCanvas.getContext("2d");
    if (!offCtx) return;

    const draw = async () => {
      // 1. Ensure all needed images are loaded in cache
      const imagePromises = elements
        .filter((el) => el.type === "image" && el.src)
        .map((el) => {
          const src = el.src!;
          if (imageCache.current.has(src)) {
            const img = imageCache.current.get(src)!;
            if (img.complete) return Promise.resolve();
          }
          return new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
              imageCache.current.set(src, img);
              resolve();
            };
            img.onerror = () => resolve(); // improved error handling could go here
            img.src = src;
            // Also cache immediately so subsequent calls find it
            imageCache.current.set(src, img);
          });
        });

      // Wait for all images to be ready
      await Promise.all(imagePromises);

      // 2. Clear and fill background
      // Use a fixed white background as specified in designer
      offCtx.fillStyle = "#FFFFFF";
      offCtx.fillRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);

      // Draw Grid if enabled
      if (showGrid) {
        offCtx.save();

        // Theme-aware grid colors
        const isDarkTheme = document.documentElement.classList.contains("dark");
        const gridColor = isDarkTheme
          ? "rgba(255, 255, 255, 0.15)"
          : "rgba(0, 0, 0, 0.25)";
        const centerGridColor = isDarkTheme
          ? "rgba(255, 255, 255, 0.35)"
          : "rgba(0, 0, 0, 0.5)";

        offCtx.strokeStyle = gridColor;
        offCtx.lineWidth = 2;

        const cols = 12; // 20mm grid roughly
        const rows = 5; // 20mm grid roughly
        const cellW = offscreenCanvas.width / cols;
        const cellH = offscreenCanvas.height / rows;

        // Vertical lines
        for (let i = 1; i < cols; i++) {
          offCtx.beginPath();
          offCtx.moveTo(i * cellW, 0);
          offCtx.lineTo(i * cellW, offscreenCanvas.height);
          offCtx.stroke();
        }

        // Horizontal lines
        for (let i = 1; i < rows; i++) {
          offCtx.beginPath();
          offCtx.moveTo(0, i * cellH);
          offCtx.lineTo(offscreenCanvas.width, i * cellH);
          offCtx.stroke();
        }

        // Enhanced center lines with better visibility
        offCtx.strokeStyle = centerGridColor;
        offCtx.lineWidth = 4;
        offCtx.setLineDash([]);

        // Vertical center line
        offCtx.beginPath();
        offCtx.moveTo(offscreenCanvas.width / 2, 0);
        offCtx.lineTo(offscreenCanvas.width / 2, offscreenCanvas.height);
        offCtx.stroke();

        // Horizontal center line
        offCtx.beginPath();
        offCtx.moveTo(0, offscreenCanvas.height / 2);
        offCtx.lineTo(offscreenCanvas.width, offscreenCanvas.height / 2);
        offCtx.stroke();

        offCtx.restore();
      }

      if (showPrintBounds) {
        offCtx.save();
        offCtx.strokeStyle = "rgba(0, 0, 0, 0.12)";
        offCtx.lineWidth = 2;
        offCtx.strokeRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
        offCtx.restore();
      }

      // 3. Draw all elements efficiently
      elements.forEach((element) => {
        offCtx.save();

        const scaleX = offscreenCanvas.width / 240;
        const scaleY = offscreenCanvas.height / 100;

        const centerX = (element.x + element.width / 2) * scaleX;
        const centerY = (element.y + element.height / 2) * scaleY;

        offCtx.translate(centerX, centerY);
        offCtx.rotate((element.rotation * Math.PI) / 180);

        if (element.type === "image" && element.src) {
          const img = imageCache.current.get(element.src);
          if (img && img.complete && img.naturalWidth > 0) {
            offCtx.drawImage(
              img,
              (-element.width * scaleX) / 2,
              (-element.height * scaleY) / 2,
              element.width * scaleX,
              element.height * scaleY,
            );
          }
        } else if (element.type === "text" && element.text) {
          offCtx.font = `${element.fontStyle || "normal"} ${element.fontWeight || "normal"} ${
            (element.fontSize || 16) * scaleY
          }px ${element.fontFamily || "Geist, sans-serif"}`;
          offCtx.fillStyle = element.color || "#000000";
          offCtx.textAlign = element.textAlign || "left";
          offCtx.textBaseline = "middle";

          if (element.backgroundColor) {
            const metrics = offCtx.measureText(element.text);
            offCtx.fillStyle = element.backgroundColor;
            offCtx.fillRect(
              -metrics.width / 2 - 10,
              (-element.fontSize! * scaleY) / 2 - 5,
              metrics.width + 20,
              element.fontSize! * scaleY + 10,
            );
            offCtx.fillStyle = element.color || "#000000";
          }

          offCtx.fillText(element.text, 0, 0);
        }
        offCtx.restore();
      });

      // 4. Copy to main canvas and update texture
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(offscreenCanvas, 0, 0);
        texture.needsUpdate = true;
      }
    };

    draw();
  }, [colors.body, elements, showGrid]);

  // 1. Scene and Box are stable
  const scene = useMemo(() => originalScene.clone(), [originalScene]);
  const box = useMemo(() => new THREE.Box3().setFromObject(scene), [scene]);
  const boxSize = useMemo(() => box.getSize(new THREE.Vector3()), [box]);
  const center = useMemo(() => box.getCenter(new THREE.Vector3()), [box]);

  // 2. Calculate model properties stably - zoom does not affect scale
  const scaleFactor = useMemo(() => {
    if (!boxSize.y) return 1;

    const isPortrait = size.width / Math.max(1, size.height) < 1.0;
    const baseDistance = 6;
    const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 75;
    const visibleHeight =
      2 * baseDistance * Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const targetHeight =
      Math.round(visibleHeight * (isPortrait ? 0.4 : 0.45) * 100) / 100;
    return targetHeight / boxSize.y;
  }, [boxSize.y, size.width, size.height, camera]);

  // Position can shift when UI opens, but only Y position changes
  const position = useMemo((): [number, number, number] => {
    const floorY = -0.5;
    const isPortrait = size.width / Math.max(1, size.height) < 1.0;
    // Shift mug up slightly when controls panel is open on mobile
    const yShift = isShifted && isPortrait ? 0.8 : 0;
    const yPos =
      Math.round((floorY - box.min.y * scaleFactor + yShift) * 100) / 100;

    return [-center.x * scaleFactor, yPos, -center.z * scaleFactor];
  }, [box.min.y, center, scaleFactor, size.width, size.height, isShifted]);

  // Apply texture to scene only once or when scene changes
  useLayoutEffect(() => {
    if (!scene || !textureRef.current) return;

    scene.traverse((child: THREE.Object3D) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const m = mesh.material as THREE.MeshStandardMaterial;

          // Ensure base color is white
          if (!m.color.equals(new THREE.Color(0xffffff))) {
            m.color.set(0xffffff);
            m.needsUpdate = true;
          }

          // Strict checking: Only apply texture to the specific draw area mesh
          if (mesh.name === "CupDrawArea") {
            if (m.map !== textureRef.current) {
              m.map = textureRef.current!;
              m.needsUpdate = true;
            }
          } else {
            // For all other parts (Handle, Body, etc.), ensure no texture map is applied
            // causing it to pick up the dynamic canvas
            if (m.map === textureRef.current) {
              m.map = null;
              m.needsUpdate = true;
            }
          }
        }
      }
    });
  }, [scene]);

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
      if (onDragChange) onDragChange(true);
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
    // Capture ref current value to avoid race conditions/null checks mid-execution
    const startPos = dragStartPos.current;
    
    if (
      !isDragging.current ||
      !startPos ||
      !selectedElementId ||
      !e.uv
    )
      return;
    e.stopPropagation();

    const designX = e.uv.x * 240;
    const designY = e.uv.y * 100;

    const deltaX = designX - startPos.x;
    const deltaY = designY - startPos.y;

    if (onUpdateElement) {
      onUpdateElement(selectedElementId, {
        x: startPos.elementX + deltaX,
        y: startPos.elementY + deltaY,
      });
    }
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    if (onDragChange) onDragChange(false);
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
  isShifted,
  isDragging,
}: {
  enabled?: boolean;
  viewAngle: number;
  isShifted?: boolean;
  isDragging?: boolean;
}) {
  const controlsRef = useRef<any>(null);
  const lastAngleRef = useRef(viewAngle);
  const { viewport, camera, gl } = useThree();
  const isPortrait = viewport.aspect < 1.0;

  useLayoutEffect(() => {
    if (controlsRef.current) {
      const targetY = isShifted && isPortrait ? 1.9 : 0.4;
      controlsRef.current.target.set(0, targetY, 0);
      controlsRef.current.update();
    }
  }, [isShifted, isPortrait]);

  useEffect(() => {
    const angleRad = (viewAngle * Math.PI) / 180;
    const distance = 6;
    const x = Math.sin(angleRad) * distance;
    const z = Math.cos(angleRad) * distance;
    const y = 2.2;

    // Only set initial position or if viewAngle was explicitly changed from parent
    if (lastAngleRef.current !== viewAngle) {
      camera.position.set(x, y, z);
      camera.lookAt(0, 0.4, 0);
      lastAngleRef.current = viewAngle;
    }
  }, [viewAngle, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={!isDragging}
      makeDefault
      minPolarAngle={Math.PI / 4}
      maxPolarAngle={Math.PI / 1.8}
      enablePan={true}
      enableZoom={true}
      screenSpacePanning={true}
      minDistance={4.5}
      maxDistance={30}
      enableDamping={true}
      dampingFactor={0.05}
      target={[0, 0.4, 0]}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
    />
  );
}

function TexturedFloor() {
  const texture = useMemo(() => {
    const tex = new THREE.TextureLoader().load("/wood-texture.png");
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(1, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[12, 12]} />
      <meshStandardMaterial map={texture} roughness={0.8} metalness={0.1} />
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
  showGrid,
  showSceneGrid,
  isShifted,
  isElementDragging,
  onDragChange,
  showPrintBounds = true,
}: MugViewerProps) {
  const { resolvedTheme } = useTheme();
  const bgColor = resolvedTheme === "dark" ? "#09090b" : "#fafafa";

  // Theme-aware lighting configuration
  const lightingConfig =
    resolvedTheme === "dark"
      ? {
          ambientIntensity: 0.3,
          directionalIntensity: [0.5, 0.3, 0.2],
          environmentIntensity: 0.3,
          shadowOpacity: 0.4,
        }
      : {
          ambientIntensity: 0.6,
          directionalIntensity: [0.8, 0.5, 0.3],
          environmentIntensity: 0.6,
          shadowOpacity: 0.2,
        };

  return (
    <Canvas
      shadows
      camera={{ position: [0, 1.5, 4.5], fov: 40 }}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      className="touch-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <color attach="background" args={[bgColor]} />

      {/* Theme-aware Lighting Setup */}
      <ambientLight intensity={lightingConfig.ambientIntensity} />

      {/* Three-point soft lighting with theme adaptation */}
      <directionalLight
        position={[5, 10, 5]}
        intensity={lightingConfig.directionalIntensity[0]}
      />
      <directionalLight
        position={[-5, 5, 5]}
        intensity={lightingConfig.directionalIntensity[1]}
      />
      <directionalLight
        position={[0, 5, -5]}
        intensity={lightingConfig.directionalIntensity[2]}
      />

      {/* Theme-adaptive Environment */}
      <Environment
        preset={resolvedTheme === "dark" ? "night" : "city"}
        environmentIntensity={lightingConfig.environmentIntensity}
      />

      {/* Mug */}
      <CeramicMug
        colors={colors}
        elements={elements}
        modelUrl={modelUrl}
        onUpdateElement={onUpdateElement}
        selectedElementId={selectedElementId}
        onSelectElement={onSelectElement}
        showGrid={showGrid}
        isShifted={isShifted}
        isElementDragging={isElementDragging}
        onDragChange={onDragChange}
        showPrintBounds={showPrintBounds}
      />

      {/* Theme-aware Shadow */}
      <ContactShadows
        position={[0, isShifted ? 0.31 : -0.5, 0]}
        opacity={lightingConfig.shadowOpacity}
        scale={8}
        blur={2}
        far={4}
      />

      {/* 3D Floor Grid */}
      {showSceneGrid && <TexturedFloor />}

      {/* Camera Controls - Free Rotation */}
      <CameraController
        viewAngle={viewAngle}
        isDragging={isElementDragging}
        isShifted={isShifted}
      />
    </Canvas>
  );
}
