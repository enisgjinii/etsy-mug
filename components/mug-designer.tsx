"use client";

import { useState, useCallback, useRef } from "react";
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
  const [gridMode, setGridMode] = useState<"none" | "texture" | "canvas">("none");
  const [viewAngle, setViewAngle] = useState(45);
  const [isAnimating, setIsAnimating] = useState(false);

  const layoutCanvasRef = useRef<{
    exportLayout: () => Promise<string | null>;
  }>(null);

  const exportCanvasRef = useRef<{
    exportLayout: () => Promise<string | null>;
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
    const modes: ("none" | "texture" | "canvas")[] = ["none", "texture", "canvas"];
    const nextIndex = (modes.indexOf(gridMode) + 1) % modes.length;
    const newMode = modes[nextIndex];
    setGridMode(newMode);

    if (newMode === "texture") toast.info(t("layout.gridTexture"));
    else if (newMode === "canvas") toast.info(t("layout.gridCanvas"));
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

  const handleAddText = useCallback(() => {
    const newElement: DesignElement = {
      id: crypto.randomUUID(),
      type: "text",
      x: 70,
      y: 40,
      width: 100,
      height: 20,
      rotation: 0,
      text: t("layout.defaultText"),
      fontFamily: "Geist, sans-serif",
      fontSize: 24,
      fontWeight: "normal",
      fontStyle: "normal",
      color: "#000000",
      textAlign: "center",
    };
    addElement(newElement);
  }, [addElement, t]);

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
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/png,image/jpeg";
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              handleImageLoad(event.target?.result as string);
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
      }
    },
    [addElement],
  );

  const selectedElement = elements.find((el) => el.id === selectedElementId);

  return (
    <div className="h-screen w-screen flex flex-col bg-background">
      {/* Header Removed - UI consolidated to bottom */}

      {/* Main Content - 3D Viewer */}
      <div className="flex-1 relative bg-muted">
        {gridMode === 'canvas' && (
          <div className="absolute inset-0 z-10 pointer-events-none"
            style={{
              backgroundImage: `
                  linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)
                `,
              backgroundSize: '40px 40px',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary/20" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-primary/20" />
          </div>
        )}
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
        />

        {/* Global Controls - Top Right */}
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2 p-1 bg-background/80 backdrop-blur-md border border-border rounded-full shadow-lg">
          <LanguageToggle />
          <div className="w-px h-6 bg-border/50 mx-0.5" />

          {/* View Toggles */}
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewAngle(225)}
              className={cn(
                "h-8 w-8 rounded-full transition-all active:scale-95",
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
                "h-8 w-8 rounded-full transition-all active:scale-95",
                viewAngle === 45 ? "bg-accent text-accent-foreground" : "text-muted-foreground"
              )}
              title={t("nav.viewRight")}
            >
              <span className="text-xs font-bold font-mono">R</span>
            </Button>
          </div>

          <div className="w-px h-6 bg-border/50 mx-0.5" />
          <Button
            variant="ghost"
            size="icon"
            onClick={cycleGridMode}
            className={cn(
              "h-8 w-8 rounded-full transition-all active:scale-95",
              gridMode !== "none" ? "bg-accent text-accent-foreground" : "text-muted-foreground"
            )}
            title={t(gridMode === 'none' ? "layout.grid" : gridMode === 'texture' ? "layout.gridTexture" : "layout.gridCanvas")}
          >
            <Grid3X3 className="w-4 h-4 md:w-5 md:h-5" />
          </Button>
          <div className="w-px h-6 bg-border/50 mx-0.5" />
          <ModeToggle />
          <div className="w-px h-6 bg-border/50 mx-0.5" />
          <Button
            variant="ghost"
            size="icon"
            onClick={resetDesign}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full transition-all active:scale-90"
            title={t("nav.reset")}
          >
            <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
          </Button>
        </div>

        {/* Element Controls - Floating Panel */}
        {selectedElement && (
          <div className="absolute bottom-28 left-4 right-4 md:bottom-auto md:left-auto md:top-20 md:right-4 md:w-72 bg-background border border-border rounded-lg shadow-lg p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium capitalize">
                {selectedElement.type === "text"
                  ? t("control.type.text")
                  : t("control.type.image")}
              </span>
              <button
                onClick={() => setSelectedElementId(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>

            {/* Text Controls */}
            {selectedElement.type === "text" && (
              <>
                {/* Font Family */}
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">
                    {t("control.font")}
                  </label>
                  <Select
                    value={selectedElement.fontFamily || "Geist"}
                    onValueChange={(value) =>
                      updateElement(selectedElement.id, { fontFamily: value })
                    }
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FONT_OPTIONS.map((font) => (
                        <SelectItem
                          key={font.value}
                          value={font.name}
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
                  <div className="flex flex-wrap gap-1">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color.value}
                        className={`w-6 h-6 rounded-full border border-border shadow-sm transition-transform hover:scale-110 ${selectedElement.color === color.value
                          ? "ring-2 ring-primary ring-offset-2"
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

                {/* Alignment & Style */}
                <div className="flex gap-2">
                  <div className="space-y-1 flex-1">
                    <label className="text-xs text-muted-foreground">
                      {t("control.align")}
                    </label>
                    <div className="flex bg-muted rounded-md p-0.5 gap-0.5">
                      <Button
                        variant={
                          selectedElement.textAlign === "left"
                            ? "secondary"
                            : "ghost"
                        }
                        size="icon"
                        className="h-7 flex-1 rounded-sm"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            textAlign: "left",
                          })
                        }
                        title={t("control.left")}
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant={
                          selectedElement.textAlign === "center"
                            ? "secondary"
                            : "ghost"
                        }
                        size="icon"
                        className="h-7 flex-1 rounded-sm"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            textAlign: "center",
                          })
                        }
                        title={t("control.centerText")}
                      >
                        <AlignCenter className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant={
                          selectedElement.textAlign === "right"
                            ? "secondary"
                            : "ghost"
                        }
                        size="icon"
                        className="h-7 flex-1 rounded-sm"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            textAlign: "right",
                          })
                        }
                        title={t("control.right")}
                      >
                        <AlignRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1 flex-1">
                    <label className="text-xs text-muted-foreground">
                      {t("control.style")}
                    </label>
                    <div className="flex bg-muted rounded-md p-0.5 gap-0.5">
                      <Button
                        variant={
                          selectedElement.fontWeight === "bold"
                            ? "secondary"
                            : "ghost"
                        }
                        size="icon"
                        className="h-7 flex-1 rounded-sm"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontWeight:
                              selectedElement.fontWeight === "bold"
                                ? "normal"
                                : "bold",
                          })
                        }
                        title={t("control.bold")}
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant={
                          selectedElement.fontStyle === "italic"
                            ? "secondary"
                            : "ghost"
                        }
                        size="icon"
                        className="h-7 flex-1 rounded-sm"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontStyle:
                              selectedElement.fontStyle === "italic"
                                ? "normal"
                                : "italic",
                          })
                        }
                        title={t("control.italic")}
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Size Control (Common for Text & Image) */}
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
                max={selectedElement.type === "text" ? 100 : 200}
                step={1}
                onValueChange={(vals) => {
                  const val = vals[0];
                  if (selectedElement.type === "text") {
                    updateElement(selectedElement.id, { fontSize: val });
                  } else {
                    // Maintain aspect ratio for images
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

            {/* Layer Controls */}
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">{t("control.layers")}</label>
              <div className="flex bg-muted rounded-md p-0.5 gap-0.5">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 h-7 text-xs gap-1"
                  onClick={() => {
                    // Move to front: filter out, append to end
                    const others = elements.filter(el => el.id !== selectedElement.id);
                    setElements([...others, selectedElement]);
                  }}
                  title={t("control.bringFront")}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span className="sr-only">{t("control.bringFront")}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 h-7 text-xs gap-1"
                  onClick={() => {
                    // Move to back: filter out, prepend to start
                    const others = elements.filter(el => el.id !== selectedElement.id);
                    setElements([selectedElement, ...others]);
                  }}
                  title={t("control.sendBack")}
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span className="sr-only">{t("control.sendBack")}</span>
                </Button>
              </div>
            </div>

            {/* Scale */}
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                {t("control.scale")}
              </label>
              <Slider
                value={[selectedElement.width]}
                min={10}
                max={200}
                step={1}
                onValueChange={([value]) => {
                  if (selectedElement.aspectRatio) {
                    updateElement(selectedElement.id, {
                      width: value,
                      height: value / selectedElement.aspectRatio,
                    });
                  } else {
                    updateElement(selectedElement.id, { width: value });
                  }
                }}
              />
            </div>

            {/* Rotation */}
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                {t("control.rotation")}
              </label>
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

            {/* Actions */}
            <div className="flex gap-1 flex-wrap">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => centerElement(selectedElement.id, "h")}
                title={t("control.center")}
              >
                <AlignCenter className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => centerElement(selectedElement.id, "v")}
                title={t("control.centerV")}
              >
                <AlignCenterVertical className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => moveLayer(selectedElement.id, "up")}
                title={t("control.bringForward")}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => moveLayer(selectedElement.id, "down")}
                title={t("control.sendBackward")}
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => duplicateElement(selectedElement.id)}
                title={t("control.duplicate")}
              >
                <Copy className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteElement(selectedElement.id)}
                className="text-destructive hover:text-destructive"
                title={t("control.delete")}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Hint for new users */}
        {elements.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-muted-foreground">
              <p className="text-sm">{t("control.dragRotate")}</p>
              <p className="text-xs mt-1">{t("control.useToolbar")}</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Toolbar - Static Row */}
      <div className="w-full flex items-center justify-center gap-1 md:gap-2 p-3 pb-6 md:pb-4 md:p-4 bg-background border-t border-border shadow-[0_-4px_20px_rgb(0,0,0,0.05)] z-40">
        {/* Core Tools */}
        <Button
          variant="ghost"
          onClick={handleAddText}
          className="flex-col h-14 w-14 md:h-16 md:w-20 rounded-2xl active:scale-95 transition-all hover:bg-accent hover:text-accent-foreground"
        >
          <Type className="w-5 h-5 md:w-6 md:h-6 mb-1 md:mb-1.5" />
          <span className="text-[10px] md:text-xs font-medium">
            {t("nav.text")}
          </span>
        </Button>
        <Button
          variant="ghost"
          onClick={() => addGraphic()}
          className="flex-col h-14 w-14 md:h-16 md:w-20 rounded-2xl active:scale-95 transition-all hover:bg-accent hover:text-accent-foreground"
        >
          <ImagePlus className="w-5 h-5 md:w-6 md:h-6 mb-1 md:mb-1.5" />
          <span className="text-[10px] md:text-xs font-medium">
            {t("nav.image")}
          </span>
        </Button>
        <Button
          variant="ghost"
          onClick={() => setIsDrawerOpen(true)}
          className="flex-col h-14 w-14 md:h-16 md:w-20 rounded-2xl active:scale-95 transition-all hover:bg-accent hover:text-accent-foreground"
        >
          <Menu className="w-5 h-5 md:w-6 md:h-6 mb-1 md:mb-1.5" />
          <span className="text-[10px] md:text-xs font-medium">
            {t("nav.more")}
          </span>
        </Button>

        <div className="w-px h-8 md:h-10 bg-border/50 mx-1 md:mx-2" />

        {/* Primary Action */}
        <Button
          onClick={handleExport}
          size="icon"
          className="h-12 w-12 md:h-14 md:w-14 rounded-full bg-foreground text-background hover:bg-foreground/90 shadow-lg"
          title={t("nav.export")}
        >
          <Check className="w-5 h-5 md:w-6 md:h-6" />
        </Button>
      </div>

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
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{t("layout.preview")}</DialogTitle>
          </DialogHeader>
          <PrintLayoutCanvas
            ref={layoutCanvasRef}
            elements={elements}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            onUpdateElement={updateElement}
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

      {/* Hidden Export Canvas - Always rendered for export availability */}
      <div className="fixed -left-[9999px] -top-[9999px] invisible">
        <PrintLayoutCanvas
          ref={exportCanvasRef}
          elements={elements}
          selectedElementId={null}
          onSelectElement={() => { }}
          onUpdateElement={() => { }}
          fixedScale={1}
        />
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <ExportModal
          layoutCanvasRef={exportCanvasRef}
          orderInfo={orderInfo}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
}
