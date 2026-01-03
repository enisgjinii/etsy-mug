"use client"

import type React from "react"

import { useRef, useCallback, forwardRef, useImperativeHandle, useEffect, useState } from "react"
import type { DesignElement } from "@/lib/types"
import { LAYOUT_WIDTH_MM, LAYOUT_HEIGHT_MM, EXPORT_WIDTH_PX, EXPORT_HEIGHT_PX } from "@/lib/types"
import { cn } from "@/lib/utils"

interface PrintLayoutCanvasProps {
  elements: DesignElement[]
  selectedElementId: string | null
  onSelectElement: (id: string | null) => void
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void
}

export interface PrintLayoutCanvasRef {
  exportLayout: () => Promise<string | null>
}

export const PrintLayoutCanvas = forwardRef<PrintLayoutCanvasRef, PrintLayoutCanvasProps>(
  ({ elements, selectedElementId, onSelectElement, onUpdateElement }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [scale, setScale] = useState(2)
    const [dragging, setDragging] = useState<{
      id: string
      startX: number
      startY: number
      elementX: number
      elementY: number
    } | null>(null)
    const [resizing, setResizing] = useState<{
      id: string
      corner: string
      startX: number
      startY: number
      startWidth: number
      startHeight: number
      aspectRatio: number
    } | null>(null)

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

    // Export function
    const exportLayout = useCallback(async (): Promise<string | null> => {
      const canvas = document.createElement("canvas")
      canvas.width = EXPORT_WIDTH_PX
      canvas.height = EXPORT_HEIGHT_PX
      const ctx = canvas.getContext("2d")
      if (!ctx) return null

      // White background
      ctx.fillStyle = "#FFFFFF"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const scaleX = EXPORT_WIDTH_PX / LAYOUT_WIDTH_MM
      const scaleY = EXPORT_HEIGHT_PX / LAYOUT_HEIGHT_MM

      // Draw elements
      for (const element of elements) {
        ctx.save()

        const centerX = (element.x + element.width / 2) * scaleX
        const centerY = (element.y + element.height / 2) * scaleY

        ctx.translate(centerX, centerY)
        ctx.rotate((element.rotation * Math.PI) / 180)

        if (element.type === "image" && element.src) {
          await new Promise<void>((resolve) => {
            const img = new Image()
            img.crossOrigin = "anonymous"
            img.onload = () => {
              ctx.drawImage(
                img,
                (-element.width * scaleX) / 2,
                (-element.height * scaleY) / 2,
                element.width * scaleX,
                element.height * scaleY,
              )
              resolve()
            }
            img.onerror = () => resolve()
            img.src = element.src
          })
        } else if (element.type === "text" && element.text) {
          const fontSize = (element.fontSize || 16) * scaleY
          ctx.font = `${element.fontStyle || "normal"} ${element.fontWeight || "normal"} ${fontSize}px ${element.fontFamily || "Geist, sans-serif"}`
          ctx.fillStyle = element.color || "#000000"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(element.text, 0, 0)
        }

        ctx.restore()
      }

      return canvas.toDataURL("image/png", 1.0)
    }, [elements])

    useImperativeHandle(ref, () => ({ exportLayout }))

    const handleMouseDown = useCallback(
      (e: React.MouseEvent, elementId: string, action: "drag" | "resize", corner?: string) => {
        e.stopPropagation()
        const element = elements.find((el) => el.id === elementId)
        if (!element) return

        onSelectElement(elementId)

        if (action === "drag") {
          setDragging({
            id: elementId,
            startX: e.clientX,
            startY: e.clientY,
            elementX: element.x,
            elementY: element.y,
          })
        } else if (action === "resize" && corner) {
          setResizing({
            id: elementId,
            corner,
            startX: e.clientX,
            startY: e.clientY,
            startWidth: element.width,
            startHeight: element.height,
            aspectRatio: element.aspectRatio || element.width / element.height,
          })
        }
      },
      [elements, onSelectElement],
    )

    const handleMouseMove = useCallback(
      (e: React.MouseEvent) => {
        if (dragging) {
          const dx = (e.clientX - dragging.startX) / scale
          const dy = (e.clientY - dragging.startY) / scale
          onUpdateElement(dragging.id, {
            x: Math.max(0, Math.min(LAYOUT_WIDTH_MM - 10, dragging.elementX + dx)),
            y: Math.max(0, Math.min(LAYOUT_HEIGHT_MM - 10, dragging.elementY + dy)),
          })
        } else if (resizing) {
          const element = elements.find((el) => el.id === resizing.id)
          if (!element) return

          const dx = (e.clientX - resizing.startX) / scale
          const dy = (e.clientY - resizing.startY) / scale

          let newWidth = resizing.startWidth
          let newHeight = resizing.startHeight

          if (resizing.corner.includes("e")) newWidth = Math.max(10, resizing.startWidth + dx)
          if (resizing.corner.includes("w")) newWidth = Math.max(10, resizing.startWidth - dx)
          if (resizing.corner.includes("s")) newHeight = Math.max(10, resizing.startHeight + dy)
          if (resizing.corner.includes("n")) newHeight = Math.max(10, resizing.startHeight - dy)

          // Maintain aspect ratio for images
          if (element.type === "image" && element.aspectRatio) {
            if (resizing.corner.includes("e") || resizing.corner.includes("w")) {
              newHeight = newWidth / resizing.aspectRatio
            } else {
              newWidth = newHeight * resizing.aspectRatio
            }
          }

          onUpdateElement(resizing.id, { width: newWidth, height: newHeight })
        }
      },
      [dragging, resizing, scale, elements, onUpdateElement],
    )

    const handleMouseUp = useCallback(() => {
      setDragging(null)
      setResizing(null)
    }, [])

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
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={() => onSelectElement(null)}
        >
          <div
            className="relative bg-white border border-border shadow-sm mx-auto"
            style={{
              width: LAYOUT_WIDTH_MM * scale,
              height: LAYOUT_HEIGHT_MM * scale,
            }}
          >
            {/* Grid overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: `
                  linear-gradient(to right, #ccc 1px, transparent 1px),
                  linear-gradient(to bottom, #ccc 1px, transparent 1px)
                `,
                backgroundSize: `${10 * scale}px ${10 * scale}px`,
              }}
            />

            {/* Safe area guides */}
            <div
              className="absolute border border-dashed border-blue-300 pointer-events-none"
              style={{
                left: 5 * scale,
                top: 5 * scale,
                right: 5 * scale,
                bottom: 5 * scale,
              }}
            />

            {/* Elements */}
            {elements.map((element) => (
              <div
                key={element.id}
                className={cn(
                  "absolute cursor-move select-none",
                  selectedElementId === element.id && "ring-2 ring-accent",
                )}
                style={{
                  left: element.x * scale,
                  top: element.y * scale,
                  width: element.width * scale,
                  height: element.height * scale,
                  transform: `rotate(${element.rotation}deg)`,
                  transformOrigin: "center center",
                }}
                onMouseDown={(e) => handleMouseDown(e, element.id, "drag")}
              >
                {element.type === "image" && element.src && (
                  <img
                    src={element.src || "/placeholder.svg"}
                    alt=""
                    className="w-full h-full object-contain pointer-events-none"
                    draggable={false}
                  />
                )}
                {element.type === "text" && (
                  <div
                    className="w-full h-full flex items-center justify-center pointer-events-none"
                    style={{
                      fontFamily: element.fontFamily,
                      fontSize: (element.fontSize || 16) * scale,
                      fontWeight: element.fontWeight,
                      fontStyle: element.fontStyle,
                      color: element.color,
                      textAlign: element.textAlign,
                    }}
                  >
                    {element.text}
                  </div>
                )}

                {/* Resize handles */}
                {selectedElementId === element.id && (
                  <>
                    {["nw", "ne", "sw", "se"].map((corner) => (
                      <div
                        key={corner}
                        className={cn(
                          "absolute w-3 h-3 bg-accent rounded-full cursor-pointer",
                          corner === "nw" && "-top-1.5 -left-1.5 cursor-nw-resize",
                          corner === "ne" && "-top-1.5 -right-1.5 cursor-ne-resize",
                          corner === "sw" && "-bottom-1.5 -left-1.5 cursor-sw-resize",
                          corner === "se" && "-bottom-1.5 -right-1.5 cursor-se-resize",
                        )}
                        onMouseDown={(e) => handleMouseDown(e, element.id, "resize", corner)}
                      />
                    ))}
                  </>
                )}
              </div>
            ))}

            {/* Hidden export canvas */}
            <canvas ref={canvasRef} className="hidden" />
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
