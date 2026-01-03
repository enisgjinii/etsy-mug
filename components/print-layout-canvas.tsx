"use client"

import type React from "react"
import { useRef, useCallback, forwardRef, useImperativeHandle, useEffect, useState } from "react"
import { Stage, Layer, Image as KonvaImage, Text as KonvaText, Transformer, Rect, Group } from "react-konva"
import useImage from "use-image"
import type { DesignElement } from "@/lib/types"
import { LAYOUT_WIDTH_MM, LAYOUT_HEIGHT_MM, EXPORT_WIDTH_PX, EXPORT_HEIGHT_PX } from "@/lib/types"
import { useUVMap } from "./use-uv-map"

interface PrintLayoutCanvasProps {
  elements: DesignElement[]
  selectedElementId: string | null
  onSelectElement: (id: string | null) => void
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void
}

export interface PrintLayoutCanvasRef {
  exportLayout: () => Promise<string | null>
}

// Separate component for URL images to handle loading
const URLImage = ({ src, ...props }: any) => {
  const [image] = useImage(src, "anonymous")
  return <KonvaImage image={image} {...props} />
}

export const PrintLayoutCanvas = forwardRef<PrintLayoutCanvasRef, PrintLayoutCanvasProps>(
  ({ elements, selectedElementId, onSelectElement, onUpdateElement }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<any>(null)
    const transformerRef = useRef<any>(null)
    const [scale, setScale] = useState(1)

    // UV Map
    const uvCanvas = useUVMap(
      "/Mug 3D Model by Roabon.glb",
      LAYOUT_WIDTH_MM * 10, // Higher resolution for sharpness (10px per mm)
      LAYOUT_HEIGHT_MM * 10
    )

    // Calculate scale to fit container
    useEffect(() => {
      const updateScale = () => {
        if (containerRef.current) {
          const containerWidth = containerRef.current.clientWidth - 48
          const newScale = Math.min(containerWidth / LAYOUT_WIDTH_MM, 3)
          setScale(newScale)
        }
      }
      updateScale()
      window.addEventListener("resize", updateScale)
      return () => window.removeEventListener("resize", updateScale)
    }, [])

    // Update transformer selection
    useEffect(() => {
      if (selectedElementId && transformerRef.current) {
        const node = stageRef.current.findOne('#' + selectedElementId);
        if (node) {
          transformerRef.current.nodes([node]);
          transformerRef.current.getLayer().batchDraw();
        }
      } else if (transformerRef.current) {
        transformerRef.current.nodes([]);
        transformerRef.current.getLayer().batchDraw();
      }
    }, [selectedElementId, elements]);


    // Export function
    const exportLayout = useCallback(async (): Promise<string | null> => {
      if (!stageRef.current) return null

      // Deselect before export to hide handles
      onSelectElement(null)

      // Wait for state update
      await new Promise(resolve => setTimeout(resolve, 0));

      const dataUrl = stageRef.current.toDataURL({
        pixelRatio: EXPORT_WIDTH_PX / (LAYOUT_WIDTH_MM * scale), // Adjust pixel ratio to match target export size based on current stage scale
        mimeType: "image/png",
      })

      return dataUrl
    }, [scale, onSelectElement])

    useImperativeHandle(ref, () => ({ exportLayout }))

    const handleStageClick = (e: any) => {
      if (e.target === e.target.getStage()) {
        onSelectElement(null);
      }
    };

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium">Print Layout Preview</h3>
            <p className="text-xs text-muted-foreground">
              {LAYOUT_WIDTH_MM} × {LAYOUT_HEIGHT_MM} mm • {EXPORT_WIDTH_PX} × {EXPORT_HEIGHT_PX} px @ 300 DPI
            </p>
          </div>
        </div>

        <div
          ref={containerRef}
          className="bg-muted rounded-lg p-6 overflow-auto"
        >
          <div className="bg-white shadow-sm mx-auto" style={{ width: 'fit-content', height: 'fit-content' }}>
            <Stage
              ref={stageRef}
              width={LAYOUT_WIDTH_MM * scale}
              height={LAYOUT_HEIGHT_MM * scale}
              scaleX={scale}
              scaleY={scale}
              onMouseDown={handleStageClick}
              onTouchStart={handleStageClick}
            >
              <Layer>
                {/* Background */}
                <Rect width={LAYOUT_WIDTH_MM} height={LAYOUT_HEIGHT_MM} fill="white" />

                {/* Safe Area Guides */}
                <Rect
                  x={5}
                  y={5}
                  width={LAYOUT_WIDTH_MM - 10}
                  height={LAYOUT_HEIGHT_MM - 10}
                  stroke="#93c5fd"
                  strokeWidth={1}
                  dash={[5, 5]}
                  listening={false}
                />

                {/* UV Map Overlay */}
                {uvCanvas && (
                  <KonvaImage
                    image={uvCanvas}
                    width={LAYOUT_WIDTH_MM}
                    height={LAYOUT_HEIGHT_MM}
                    opacity={0.5}
                    listening={false}
                  />
                )}

                {/* Elements */}
                {elements.map((el) => {
                  const commonProps = {
                    key: el.id,
                    id: el.id,
                    x: el.x,
                    y: el.y,
                    width: el.width,
                    height: el.height,
                    rotation: el.rotation,
                    draggable: true,
                    onClick: () => onSelectElement(el.id),
                    onTap: () => onSelectElement(el.id),
                    onDragEnd: (e: any) => {
                      onUpdateElement(el.id, {
                        x: e.target.x(),
                        y: e.target.y(),
                      });
                    },
                    onTransformEnd: (e: any) => {
                      const node = e.target;
                      const scaleX = node.scaleX();
                      const scaleY = node.scaleY();

                      // Reset scale and update width/height instead to keep consistent sizing model
                      node.scaleX(1);
                      node.scaleY(1);

                      onUpdateElement(el.id, {
                        x: node.x(),
                        y: node.y(),
                        width: Math.max(5, node.width() * scaleX),
                        height: Math.max(5, node.height() * scaleY),
                        rotation: node.rotation(),
                      });
                    }
                  };

                  if (el.type === 'text') {
                    return (
                      <KonvaText
                        {...commonProps}
                        text={el.text}
                        fontSize={el.fontSize}
                        fontFamily={el.fontFamily}
                        fontStyle={el.fontStyle}
                        fill={el.color}
                        align={el.textAlign}
                        verticalAlign="middle"
                      // For text, width/height might need special handling if we want wrapping
                      // But typically simple text elements maintain their size or flow
                      />
                    );
                  } else if (el.type === 'image') {
                    return (
                      <URLImage
                        {...commonProps}
                        src={el.src}
                      />
                    );
                  }
                  return null;
                })}

                <Transformer ref={transformerRef} />
              </Layer>
            </Stage>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Drag elements to reposition • Use corner handles to resize • Blue dashed line shows safe area (5mm margin)
        </p>
      </div>
    )
  },
)

PrintLayoutCanvas.displayName = "PrintLayoutCanvas"
