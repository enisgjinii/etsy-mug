"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MugViewer } from "./mug-viewer";
import { PrintLayoutCanvas } from "./print-layout-canvas";
import { OrderForm } from "./order-form";
import { ExportModal } from "./export-modal";
import { DesignDrawer } from "./design-drawer";
import type { DesignElement, MugColors, OrderInfo } from "@/lib/types";
import {
  Check,
  Type,
  ImagePlus,
  Menu,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  AlignCenter,
  RotateCcw,
  AlignCenterVertical,
  Bold,
  Italic,
  AlignLeft,
  AlignRight,
  Grid3X3,
  Layers,
  Ruler,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FONT_OPTIONS,
  PRESET_COLORS,
} from "@/lib/types";

import { cn } from "@/lib/utils";
import { ModeToggle } from "./mode-toggle";
import { LanguageToggle } from "./language-toggle";
import { toast } from "sonner";

// Fixed white mug - no color variants
const FIXED_MUG_COLORS: MugColors = {
  body: "#FFFFFF",
  rim: "#FFFFFF",
  inner: "#FFFFFF",
  handle: "#FFFFFF",
};

import { useTranslation } from "@/components/language-provider";

// ...

export function MugDesigner() {
  const { t } = useTranslation();
  const [elements, setElements] = useState<DesignElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );

  const [showExportModal, setShowExportModal] = useState(false);
  const [orderInfo, setOrderInfo] = useState<OrderInfo>({
    customerName: "",
    etsyOrderNumber: "",
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showPrintLayout, setShowPrintLayout] = useState(false);
  const [showOrderInfo, setShowOrderInfo] = useState(false);
  const [gridMode, setGridMode] = useState<"none" | "texture" | "3d">("3d");
  const [showDieline, setShowDieline] = useState(false);
  const [viewAngle, setViewAngle] = useState(45);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isElementDragging, setIsElementDragging] = useState(false);

  const layoutCanvasRef = useRef<{
    exportLayout: () => Promise<string | null>;
    exportDielineProof: () => Promise<string | null>;
  }>(null);

  const exportCanvasRef = useRef<{
    exportLayout: () => Promise<string | null>;
    exportDielineProof: () => Promise<string | null>;
  }>(null);

  const tipShownRef = useRef(false);

  const addElement = useCallback(
    (element: DesignElement) => {
      setElements((prev) => {
        if (prev.length === 0 && !tipShownRef.current) {
          toast.info(t("tip.move3D"), {
            duration: 6000,
          });
          tipShownRef.current = true;
        }
        return [...prev, element];
      });
      setSelectedElementId(element.id);
    },
    [t],
  );

  const updateElement = useCallback(
    (id: string, updates: Partial<DesignElement>) => {
      setElements((prev) =>
        prev.map((el) => (el.id === id ? { ...el, ...updates } : el)),
      );
    },
    [],
  );

  const deleteElement = useCallback((id: string) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
    setSelectedElementId(null);
  }, []);

  const duplicateElement = useCallback(
    (id: string) => {
      const element = elements.find((el) => el.id === id);
      if (element) {
        const newElement: DesignElement = {
          ...element,
          id: crypto.randomUUID(),
          x: element.x + 10,
          y: element.y + 5,
        };
        addElement(newElement);
      }
    },
    [elements, addElement],
  );

  const moveLayer = useCallback((id: string, direction: "up" | "down") => {
    setElements((prev) => {
      const index = prev.findIndex((el) => el.id === id);
      if (index === -1) return prev;

      const newIndex = direction === "up" ? index + 1 : index - 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newElements = [...prev];
      [newElements[index], newElements[newIndex]] = [
        newElements[newIndex],
        newElements[index],
      ];
      return newElements;
    });
  }, []);

  const centerElement = useCallback(
    (id: string, axis: "h" | "v") => {
      const element = elements.find((el) => el.id === id);
      if (!element) return;

      // Canvas is 240mm wide, 100mm tall
      if (axis === "h") {
        updateElement(id, { x: (240 - element.width) / 2 });
      } else {
        updateElement(id, { y: (100 - element.height) / 2 });
      }
    },
    [elements, updateElement],
  );

  const resetDesign = useCallback(() => {
    setElements([]);
    setSelectedElementId(null);
  }, []);

  const cycleGridMode = useCallback(() => {
    const modes: ("none" | "texture" | "3d")[] = ["none", "texture", "3d"];
    const nextIndex = (modes.indexOf(gridMode) + 1) % modes.length;
    const newMode = modes[nextIndex];
    setGridMode(newMode);

    if (newMode === "texture") toast.info(t("layout.gridTexture"));
    else if (newMode === "3d") toast.info(t("layout.grid3D"));
    else toast.info(t("layout.gridOff"));
  }, [gridMode, t]);

  const handleExport = useCallback(async () => {
    // Strict Validation: Customer Name & Order Number are required
    if (!orderInfo.customerName.trim() || !orderInfo.etsyOrderNumber.trim()) {
      toast.error(t("order.required"));
      setShowOrderInfo(true);
      return;
    }
    setShowExportModal(true);
  }, [orderInfo, t]);

  const textInputRef = useRef<HTMLInputElement>(null);

  const handleAddText = useCallback(() => {
    const newElement: DesignElement = {
      id: crypto.randomUUID(),
      type: "text",
      x: 70,
      y: 40,
      width: 100,
      height: 20,
      rotation: 0,
      text: "",  // Empty text so users are prompted to type
      fontFamily: "Geist, sans-serif",
      fontSize: 24,
      fontWeight: "normal",
      fontStyle: "normal",
      color: "#000000",
      textAlign: "center",
    };
    addElement(newElement);
    // Auto-focus text input after a brief delay for the controls panel to appear
    setTimeout(() => textInputRef.current?.focus(), 100);
  }, [addElement]);

  const addGraphic = useCallback(
    (src?: string) => {
      const handleImageLoad = (imageSrc: string) => {
        const img = new Image();
        img.onload = () => {
          const aspectRatio = img.width / img.height;
          const canvasWidth = 240;
          const canvasHeight = 100;

          // "Fill" logic: make it large enough to cover the height or width
          // But for shapes/icons (which likely come in via src), let's make them sensible size
          // If it's a shape (from src), usually smaller is better initially, otherwise fill

          let width, height;
          if (src) {
            // Defaults for shapes - make them visible but contained (e.g. 50% height)
            const targetSize = 40; // 40mm
            if (aspectRatio > 1) {
              width = targetSize;
              height = targetSize / aspectRatio;
            } else {
              height = targetSize;
              width = targetSize * aspectRatio;
            }
          } else {
            // Default fill logic for user uploads
            if (aspectRatio > canvasWidth / canvasHeight) {
              width = canvasWidth;
              height = canvasWidth / aspectRatio;
            } else {
              height = canvasHeight;
              width = canvasHeight * aspectRatio;
            }
          }

          const newElement: DesignElement = {
            id: crypto.randomUUID(),
            type: "image",
            x: (canvasWidth - width) / 2,
            y: (canvasHeight - height) / 2,
            width: width,
            height: height,
            rotation: 0,
            src: imageSrc,
            aspectRatio,
          };
          addElement(newElement);
        };
        img.src = imageSrc;
      };

      if (src) {
        handleImageLoad(src);
      } else {
        // Create file input for mobile and desktop compatibility
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        // Remove capture attribute to allow gallery selection on mobile
        // Users can still use camera via the gallery picker
        input.style.cssText = "position:fixed;top:-100%;left:-100%;opacity:0;pointer-events:none;";
        document.body.appendChild(input);

        const cleanup = () => {
          if (document.body.contains(input)) {
            document.body.removeChild(input);
          }
        };

        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              handleImageLoad(event.target?.result as string);
              cleanup();
            };
            reader.onerror = cleanup;
            reader.readAsDataURL(file);
          } else {
            cleanup();
          }
        };

        // Handle cancel/blur for cleanup
        input.oncancel = cleanup;

        // Trigger click - must be in user gesture context for mobile
        requestAnimationFrame(() => input.click());
      }
    },
    [addElement],
  );

  const selectedElement = elements.find((el) => el.id === selectedElementId);

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-background overflow-hidden">
      {/* Header Removed - UI consolidated to bottom */}

      {/* Main Content - 3D Viewer + Print Layout */}
      <div className="flex-1 relative bg-muted flex flex-col lg:flex-row overflow-hidden">
        {/* 3D Viewer */}
        <div className="flex-1 relative">
          <MugViewer
            elements={elements}
            colors={FIXED_MUG_COLORS}
            viewAngle={viewAngle}
            setViewAngle={setViewAngle}
            isAnimating={isAnimating}
            modelUrl="/Cup (1).glb"
            onUpdateElement={updateElement}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            showGrid={gridMode === 'texture'}
            showSceneGrid={gridMode === '3d'}
            isShifted={!!selectedElementId}
            isElementDragging={isElementDragging}
            onDragChange={setIsElementDragging}
          />

          {/* Brand Logo - Top Left */}
          <div className="absolute top-4 left-4 z-50 pointer-events-none select-none drop-shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/JTL Logo.png"
              alt="JTL Logo"
              className="h-10 md:h-12 w-auto object-contain opacity-90 dark:brightness-0 dark:invert"
            />
          </div>

          {/* Global Controls - Top Right */}
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-50 flex items-center gap-1 sm:gap-2 p-1.5 sm:p-1 bg-background/80 backdrop-blur-md border border-border rounded-full shadow-lg">
            <LanguageToggle />
            <div className="w-px h-5 sm:h-6 bg-border/50 mx-0.5" />

            {/* View Toggles */}
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewAngle(225)}
                className={cn(
                  "h-9 w-9 sm:h-8 sm:w-8 rounded-full transition-all active:scale-95",
                  viewAngle === 225 ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )}
                title={t("nav.viewLeft")}
              >
                <span className="text-xs font-bold font-mono">L</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewAngle(45)}
                className={cn(
                  "h-9 w-9 sm:h-8 sm:w-8 rounded-full transition-all active:scale-95",
                  viewAngle === 45 ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )}
                title={t("nav.viewRight")}
              >
                <span className="text-xs font-bold font-mono">R</span>
              </Button>
            </div>

            <div className="w-px h-5 sm:h-6 bg-border/50 mx-0.5" />
            <Button
              variant="ghost"
              size="icon"
              onClick={cycleGridMode}
              className={cn(
                "h-9 w-9 sm:h-8 sm:w-8 rounded-full transition-all active:scale-95",
                gridMode !== "none" ? "bg-accent text-accent-foreground" : "text-muted-foreground"
              )}
              title={t(gridMode === 'none' ? "layout.grid" : gridMode === 'texture' ? "layout.gridTexture" : "layout.grid3D")}
            >
              <Grid3X3 className="w-5 h-5 sm:w-4 sm:h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowDieline(!showDieline)}
              className={cn(
                "h-9 w-9 sm:h-8 sm:w-8 rounded-full transition-all active:scale-95",
                showDieline ? "bg-pink-500/20 text-pink-500" : "text-muted-foreground"
              )}
              title={t("dieline.toggle") || "Show Dieline"}
            >
              <Ruler className="w-5 h-5 sm:w-4 sm:h-4" />
            </Button>
            <div className="w-px h-5 sm:h-6 bg-border/50 mx-0.5" />
            <ModeToggle />
            <div className="w-px h-5 sm:h-6 bg-border/50 mx-0.5" />
            <Button
              variant="ghost"
              size="icon"
              onClick={resetDesign}
              className="h-9 w-9 sm:h-8 sm:w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full transition-all active:scale-90"
              title={t("nav.reset")}
            >
              <RotateCcw className="w-5 h-5 sm:w-4 sm:h-4" />
            </Button>
          </div>

          {/* Hint for new users */}
          <AnimatePresence>
            {elements.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-none"
              >
                <div className="text-center px-4 py-2 bg-background/40 backdrop-blur-sm rounded-full border border-border/50">
                  <p className="text-[10px] md:text-xs text-muted-foreground font-medium uppercase tracking-wider">{t("control.dragRotate")}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Print Layout Sidebar - Desktop Only */}
        <div className="hidden lg:flex lg:w-[340px] xl:w-[400px] bg-background border-l border-border flex-col">
          <div className="p-3 border-b border-border">
            <h3 className="text-sm font-medium">{t("layout.preview")}</h3>
          </div>
          <div className="flex-1 overflow-auto p-2">
            <PrintLayoutCanvas
              ref={layoutCanvasRef}
              elements={elements}
              selectedElementId={selectedElementId}
              onSelectElement={setSelectedElementId}
              onUpdateElement={updateElement}
              onDragChange={setIsElementDragging}
              showDieline={showDieline}
            />

            {/* Desktop Controls - Below Print Layout */}
            {selectedElement && (
              <div className="mt-3 border-t border-border pt-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium capitalize">
                    {selectedElement.type === "text"
                      ? t("control.type.text")
                      : t("control.type.image")}
                  </span>
                  <button
                    onClick={() => setSelectedElementId(null)}
                    className="text-muted-foreground hover:text-foreground p-1 text-xs"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3">
                  {/* Text Controls */}
                  {selectedElement.type === "text" && (
                    <>
                      {/* Text Content */}
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Text Content
                        </Label>
                        <Input
                          value={selectedElement.text || ""}
                          onChange={(e) =>
                            updateElement(selectedElement.id, { text: e.target.value })
                          }
                          className="h-9 text-base"
                          placeholder="Type your text here..."
                          autoFocus
                        />
                      </div>

                      {/* Font Family */}
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">
                          {t("control.font") || "Font"}
                        </label>
                        <Select
                          value={selectedElement.fontFamily || "Geist, sans-serif"}
                          onValueChange={(value) =>
                            updateElement(selectedElement.id, { fontFamily: value })
                          }
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue placeholder="Select font" />
                          </SelectTrigger>
                          <SelectContent>
                            {FONT_OPTIONS.map((font) => (
                              <SelectItem
                                key={font.value}
                                value={font.value}
                                style={{ fontFamily: font.value }}
                              >
                                {font.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Color */}
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">
                          {t("control.color") || "Color"}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {PRESET_COLORS.map((color) => (
                            <button
                              key={color.value}
                              onClick={() =>
                                updateElement(selectedElement.id, { color: color.value })
                              }
                              className={`w-6 h-6 rounded-full border border-border shadow-sm transition-transform hover:scale-110 ${selectedElement.color === color.value
                                  ? "ring-2 ring-primary ring-offset-1"
                                  : ""
                                }`}
                              style={{ backgroundColor: color.value }}
                              title={color.name}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Alignment & Style */}
                      <div className="flex gap-2">
                        <div className="flex gap-0.5 p-0.5 bg-muted rounded-lg">
                          <Button
                            variant={selectedElement.textAlign === "left" ? "secondary" : "ghost"}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => updateElement(selectedElement.id, { textAlign: "left" })}
                          >
                            <AlignLeft className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant={selectedElement.textAlign === "center" ? "secondary" : "ghost"}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => updateElement(selectedElement.id, { textAlign: "center" })}
                          >
                            <AlignCenter className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant={selectedElement.textAlign === "right" ? "secondary" : "ghost"}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => updateElement(selectedElement.id, { textAlign: "right" })}
                          >
                            <AlignRight className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                        <div className="flex gap-0.5 p-0.5 bg-muted rounded-lg">
                          <Button
                            variant={selectedElement.fontWeight === "bold" ? "secondary" : "ghost"}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateElement(selectedElement.id, {
                                fontWeight: selectedElement.fontWeight === "bold" ? "normal" : "bold",
                              })
                            }
                          >
                            <Bold className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant={selectedElement.fontStyle === "italic" ? "secondary" : "ghost"}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateElement(selectedElement.id, {
                                fontStyle: selectedElement.fontStyle === "italic" ? "normal" : "italic",
                              })
                            }
                          >
                            <Italic className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Size Slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-xs text-muted-foreground">
                        {t("control.size") || "Size"}
                      </label>
                      <span className="text-xs font-mono opacity-70">
                        {selectedElement.type === "text"
                          ? `${selectedElement.fontSize}px`
                          : `${Math.round(selectedElement.width)}mm`}
                      </span>
                    </div>
                    <Slider
                      value={[
                        selectedElement.type === "text"
                          ? selectedElement.fontSize || 24
                          : selectedElement.width,
                      ]}
                      min={selectedElement.type === "text" ? 10 : 10}
                      max={selectedElement.type === "text" ? 100 : 240}
                      step={1}
                      onValueChange={(vals) => {
                        const val = vals[0];
                        if (selectedElement.type === "text") {
                          updateElement(selectedElement.id, { fontSize: val });
                        } else {
                          const newHeight = selectedElement.aspectRatio
                            ? val / selectedElement.aspectRatio
                            : val;
                          updateElement(selectedElement.id, {
                            width: val,
                            height: newHeight,
                          });
                        }
                      }}
                    />
                  </div>

                  {/* Rotation */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-xs text-muted-foreground">
                        {t("control.rotation") || "Rotation"}
                      </label>
                      <span className="text-xs font-mono opacity-70">{selectedElement.rotation}°</span>
                    </div>
                    <Slider
                      value={[selectedElement.rotation]}
                      min={-180}
                      max={180}
                      step={1}
                      onValueChange={([value]) => {
                        updateElement(selectedElement.id, { rotation: value });
                      }}
                    />
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center justify-between pt-1 border-t border-border">
                    <div className="flex gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => centerElement(selectedElement.id, "h")}
                        title={t("control.center")}
                      >
                        <AlignCenter className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => centerElement(selectedElement.id, "v")}
                        title={t("control.centerV")}
                      >
                        <AlignCenterVertical className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => moveLayer(selectedElement.id, "up")}
                        title={t("control.bringForward")}
                      >
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => moveLayer(selectedElement.id, "down")}
                        title={t("control.sendBackward")}
                      >
                        <ArrowDown className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => duplicateElement(selectedElement.id)}
                        title={t("control.duplicate")}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => deleteElement(selectedElement.id)}
                      title={t("control.delete")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Toolbar - Static Row */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 20, stiffness: 200, delay: 0.1 }}
        className="w-full flex items-center justify-center gap-1 sm:gap-2 p-3 pb-8 sm:pb-4 md:p-4 bg-background border-t border-border shadow-[0_-4px_20px_rgb(0,0,0,0.05)] z-40"
      >
        {/* Core Tools */}
        <Button
          variant="ghost"
          onClick={handleAddText}
          className="flex-col h-16 w-16 sm:h-16 sm:w-20 rounded-2xl active:scale-95 transition-all hover:bg-accent hover:text-accent-foreground px-1"
        >
          <Type className="w-6 h-6 sm:w-6 sm:h-6 mb-1" />
          <span className="text-[11px] sm:text-xs font-medium">
            {t("nav.text")}
          </span>
        </Button>
        <Button
          variant="ghost"
          onClick={() => addGraphic()}
          className="flex-col h-16 w-16 sm:h-16 sm:w-20 rounded-2xl active:scale-95 transition-all hover:bg-accent hover:text-accent-foreground px-1"
        >
          <ImagePlus className="w-6 h-6 sm:w-6 sm:h-6 mb-1" />
          <span className="text-[11px] sm:text-xs font-medium">
            {t("nav.image")}
          </span>
        </Button>
        <Button
          variant="ghost"
          onClick={() => setIsDrawerOpen(true)}
          className="flex-col h-16 w-16 sm:h-16 sm:w-20 rounded-2xl active:scale-95 transition-all hover:bg-accent hover:text-accent-foreground"
        >
          <Menu className="w-6 h-6 sm:w-6 sm:h-6 mb-1" />
          <span className="text-[11px] sm:text-xs font-medium">
            {t("nav.more")}
          </span>
        </Button>

        <div className="w-px h-10 sm:h-10 bg-border/50 mx-2 sm:mx-3" />

        {/* Primary Action */}
        <Button
          onClick={handleExport}
          size="icon"
          className="h-14 w-14 sm:h-14 sm:w-14 rounded-full bg-foreground text-background hover:bg-foreground/90 shadow-lg"
          title={t("nav.export")}
        >
          <Check className="w-6 h-6 sm:w-6 sm:h-6" />
        </Button>
      </motion.div>

      {/* Element Controls - Contextual Bottom Sheet (Mobile Only) */}
      <AnimatePresence>
        {selectedElement && (
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 lg:hidden bg-background border-t border-border rounded-t-xl shadow-[0_-4px_10px_rgba(0,0,0,0.1)] max-h-[60vh] overflow-y-auto z-50 pb-safe"
          >
            <div className="sticky top-0 bg-background border-b border-border p-3 flex items-center justify-between z-10">
              <span className="text-sm font-medium capitalize">
                {selectedElement.type === "text"
                  ? t("control.type.text")
                  : t("control.type.image")}
              </span>
              <button
                onClick={() => setSelectedElementId(null)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-3 space-y-3 pb-6 md:pb-3">
              {/* Text Controls */}
              {selectedElement.type === "text" && (
                <>
                  {/* Text Content */}
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      {t("control.text_content") || "Text Content"}
                    </Label>
                    <Input
                      ref={textInputRef}
                      value={selectedElement.text || ""}
                      onChange={(e) =>
                        updateElement(selectedElement.id, { text: e.target.value })
                      }
                      className="h-9 text-base"
                      placeholder={t("control.enterText") || "Type your text here..."}
                      autoFocus
                    />
                  </div>

                  {/* Font Family */}
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">
                      {t("control.font") || "Font"}
                    </label>
                    <Select
                      value={selectedElement.fontFamily || "Geist, sans-serif"}
                      onValueChange={(value) =>
                        updateElement(selectedElement.id, { fontFamily: value })
                      }
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Select font" />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_OPTIONS.map((font) => (
                          <SelectItem
                            key={font.value}
                            value={font.value}
                            style={{ fontFamily: font.value }}
                          >
                            {font.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Color */}
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">
                      {t("control.color")}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_COLORS.map((color) => (
                        <button
                          key={color.value}
                          className={`w-6 h-6 rounded-full border border-border shadow-sm transition-transform hover:scale-110 ${selectedElement.color === color.value
                            ? "ring-2 ring-primary ring-offset-1"
                            : ""
                            }`}
                          style={{ backgroundColor: color.value }}
                          onClick={() =>
                            updateElement(selectedElement.id, {
                              color: color.value,
                            })
                          }
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Alignment & Style - Combined Row */}
                  <div className="flex gap-2">
                    <div className="flex bg-muted rounded-md p-0.5 gap-0.5">
                      <Button
                        variant={selectedElement.textAlign === "left" ? "secondary" : "ghost"}
                        size="icon"
                        className="h-7 w-7 rounded-sm"
                        onClick={() => updateElement(selectedElement.id, { textAlign: "left" })}
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant={selectedElement.textAlign === "center" ? "secondary" : "ghost"}
                        size="icon"
                        className="h-7 w-7 rounded-sm"
                        onClick={() => updateElement(selectedElement.id, { textAlign: "center" })}
                      >
                        <AlignCenter className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant={selectedElement.textAlign === "right" ? "secondary" : "ghost"}
                        size="icon"
                        className="h-7 w-7 rounded-sm"
                        onClick={() => updateElement(selectedElement.id, { textAlign: "right" })}
                      >
                        <AlignRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <div className="flex bg-muted rounded-md p-0.5 gap-0.5">
                      <Button
                        variant={selectedElement.fontWeight === "bold" ? "secondary" : "ghost"}
                        size="icon"
                        className="h-7 w-7 rounded-sm"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontWeight: selectedElement.fontWeight === "bold" ? "normal" : "bold",
                          })
                        }
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant={selectedElement.fontStyle === "italic" ? "secondary" : "ghost"}
                        size="icon"
                        className="h-7 w-7 rounded-sm"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontStyle: selectedElement.fontStyle === "italic" ? "normal" : "italic",
                          })
                        }
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {/* Size Control */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs text-muted-foreground">
                    {t("control.size")}
                  </label>
                  <span className="text-xs font-mono opacity-70">
                    {selectedElement.type === "text"
                      ? `${selectedElement.fontSize}px`
                      : `${Math.round(selectedElement.width)}mm`}
                  </span>
                </div>
                <Slider
                  value={[
                    selectedElement.type === "text"
                      ? selectedElement.fontSize || 24
                      : selectedElement.width,
                  ]}
                  min={selectedElement.type === "text" ? 10 : 10}
                  max={selectedElement.type === "text" ? 100 : 240}
                  step={1}
                  onValueChange={(vals) => {
                    const val = vals[0];
                    if (selectedElement.type === "text") {
                      updateElement(selectedElement.id, { fontSize: val });
                    } else {
                      const newHeight = selectedElement.aspectRatio
                        ? val / selectedElement.aspectRatio
                        : val;
                      updateElement(selectedElement.id, {
                        width: val,
                        height: newHeight,
                      });
                    }
                  }}
                />
              </div>

              {/* Rotation */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs text-muted-foreground">
                    {t("control.rotation")}
                  </label>
                  <span className="text-xs font-mono opacity-70">{selectedElement.rotation}°</span>
                </div>
                <Slider
                  value={[selectedElement.rotation]}
                  min={-180}
                  max={180}
                  step={1}
                  onValueChange={([value]) => {
                    updateElement(selectedElement.id, { rotation: value });
                  }}
                />
              </div>

              {/* Quick Actions */}
              <div className="flex items-center justify-between pt-1 border-t border-border">
                <div className="flex gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => centerElement(selectedElement.id, "h")}
                    title={t("control.center")}
                  >
                    <AlignCenter className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => centerElement(selectedElement.id, "v")}
                    title={t("control.centerV")}
                  >
                    <AlignCenterVertical className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => moveLayer(selectedElement.id, "up")}
                    title={t("control.bringForward")}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => moveLayer(selectedElement.id, "down")}
                    title={t("control.sendBackward")}
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => duplicateElement(selectedElement.id)}
                    title={t("control.duplicate")}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => deleteElement(selectedElement.id)}
                  title={t("control.delete")}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Design Drawer */}
      <DesignDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onAddText={handleAddText}
        onAddImage={addGraphic}
        onViewPrintLayout={() => setShowPrintLayout(true)}
        onViewOrderInfo={() => setShowOrderInfo(true)}
      />

      {/* Print Layout Modal */}
      <Dialog open={showPrintLayout} onOpenChange={setShowPrintLayout}>
        <DialogContent className="max-w-[95vw] md:max-w-6xl max-h-[95vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{t("layout.preview")}</DialogTitle>
          </DialogHeader>
          <PrintLayoutCanvas
            ref={layoutCanvasRef}
            elements={elements}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            onUpdateElement={updateElement}
            onDragChange={setIsElementDragging}
            showDieline={showDieline}
          />
        </DialogContent>
      </Dialog>

      {/* Order Info Modal */}
      <Dialog open={showOrderInfo} onOpenChange={setShowOrderInfo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("order.title")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mb-4">
            {t("order.required")}
          </p>
          <OrderForm orderInfo={orderInfo} onUpdate={setOrderInfo} />
          <Button
            onClick={() => setShowOrderInfo(false)}
            className="w-full mt-4"
          >
            {t("order.save")}
          </Button>
        </DialogContent>
      </Dialog>

      <div className="fixed -left-[9999px] -top-[9999px] opacity-0 pointer-events-none">
        <PrintLayoutCanvas
          ref={exportCanvasRef}
          elements={elements}
          selectedElementId={null}
          onSelectElement={() => { }}
          onUpdateElement={() => { }}
          fixedScale={1}
          showDieline={false}
        />
      </div>

      {/* Export Modal */}
      {
        showExportModal && (
          <ExportModal
            layoutCanvasRef={exportCanvasRef}
            orderInfo={orderInfo}
            onClose={() => setShowExportModal(false)}
          />
        )
      }
    </div >
  );
}
