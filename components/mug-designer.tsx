"use client";

import { useState, useCallback, useRef } from "react";
import { MugViewer } from "./mug-viewer";
import { PrintLayoutCanvas } from "./print-layout-canvas";
import { OrderForm } from "./order-form";
import { ExportModal } from "./export-modal";
import { ColorPickerBar } from "./color-picker-bar";
import { StepNavigation } from "./step-navigation";
import { DesignDrawer } from "./design-drawer";
import type { DesignElement, MugColors, OrderInfo } from "@/lib/types";
import { Share2, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DEFAULT_MUG_COLORS: MugColors = {
  body: "#FFFFFF",
  rim: "#FFFFFF",
  inner: "#FFFFFF",
  handle: "#FFFFFF",
};

const MUG_PARTS = [
  { id: "body", name: "Body" },
  { id: "handle", name: "Handle" },
  { id: "rim", name: "Rim" },
  { id: "inner", name: "Inner" },
];

const COLOR_PALETTE = [
  "#111111",
  "#FFFFFF",
  "#C0C0C0",
  "#FFF8DC",
  "#FF4444",
  "#9B59B6",
  "#3498DB",
  "#1A237E",
  "#FF9800",
  "#F48FB1",
  "#26A69A",
  "#CDDC39",
];

export function MugDesigner() {
  const [elements, setElements] = useState<DesignElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null
  );
  const [mugColors, setMugColors] = useState<MugColors>(DEFAULT_MUG_COLORS);
  const [viewAngle, setViewAngle] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [orderInfo, setOrderInfo] = useState<OrderInfo>({
    customerName: "",
    etsyOrderNumber: "",
  });
  const [currentPartId, setCurrentPartId] = useState("body");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showPrintLayout, setShowPrintLayout] = useState(false);
  const [showOrderInfo, setShowOrderInfo] = useState(false);

  const layoutCanvasRef = useRef<{
    exportLayout: () => Promise<string | null>;
  }>(null);

  const addElement = useCallback((element: DesignElement) => {
    setElements((prev) => [...prev, element]);
    setSelectedElementId(element.id);
  }, []);

  const updateElement = useCallback(
    (id: string, updates: Partial<DesignElement>) => {
      setElements((prev) =>
        prev.map((el) => (el.id === id ? { ...el, ...updates } : el))
      );
    },
    []
  );

  const resetDesign = useCallback(() => {
    setElements([]);
    setSelectedElementId(null);
    setMugColors(DEFAULT_MUG_COLORS);
  }, []);

  const handleExport = useCallback(async () => {
    if (!orderInfo.customerName || !orderInfo.etsyOrderNumber) {
      setShowOrderInfo(true);
      return;
    }
    setShowExportModal(true);
  }, [orderInfo]);

  const handleColorSelect = useCallback(
    (color: string) => {
      setMugColors((prev) => ({
        ...prev,
        [currentPartId]: color,
      }));
    },
    [currentPartId]
  );

  const handleAddText = useCallback(() => {
    const newElement: DesignElement = {
      id: crypto.randomUUID(),
      type: "text",
      x: 60,
      y: 30,
      width: 100,
      height: 30,
      rotation: 0,
      text: "Your Text",
      fontFamily: "Geist, sans-serif",
      fontSize: 24,
      fontWeight: "normal",
      fontStyle: "normal",
      color: "#000000",
      textAlign: "center",
    };
    addElement(newElement);
  }, [addElement]);

  const handleAddImage = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const aspectRatio = img.width / img.height;
            const newElement: DesignElement = {
              id: crypto.randomUUID(),
              type: "image",
              x: 50,
              y: 20,
              width: 80,
              height: 80 / aspectRatio,
              rotation: 0,
              src: event.target?.result as string,
              aspectRatio,
            };
            addElement(newElement);
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }, [addElement]);

  const currentColor =
    mugColors[currentPartId as keyof MugColors] || "#FFFFFF";

  return (
    <div className="h-screen w-screen flex flex-col bg-background">
      {/* Header - Nike Style */}
      <header className="h-16 flex items-center justify-between px-6 bg-background border-b border-border shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-foreground rounded-full flex items-center justify-center">
            <span className="text-background font-bold text-xs">M</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold">Custom Mug Design</h1>
            <p className="text-xs text-muted-foreground">By You</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={resetDesign}
            className="text-muted-foreground"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <Share2 className="w-5 h-5" />
          </Button>
          <Button
            onClick={handleExport}
            className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-6"
          >
            Done
            <Check className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </header>

      {/* Main Content - Full Screen 3D Viewer */}
      <div className="flex-1 relative bg-canvas-bg">
        <MugViewer
          elements={elements}
          colors={mugColors}
          viewAngle={viewAngle}
          setViewAngle={setViewAngle}
          isAnimating={isAnimating}
        />

        {/* Rotation toggle - floating */}
        <div className="absolute bottom-4 left-4">
          <Button
            variant={isAnimating ? "default" : "secondary"}
            size="sm"
            onClick={() => setIsAnimating(!isAnimating)}
            className="rounded-full shadow-lg"
          >
            {isAnimating ? "Stop" : "Rotate"}
          </Button>
        </div>
      </div>

      {/* Bottom Toolbar - Nike Style */}
      <StepNavigation
        parts={MUG_PARTS}
        currentPartId={currentPartId}
        onSelectPart={setCurrentPartId}
        onMenuClick={() => setIsDrawerOpen(true)}
      />

      {/* Color Picker */}
      <div className="border-t border-border bg-background">
        <ColorPickerBar
          colors={COLOR_PALETTE}
          selectedColor={currentColor}
          onSelectColor={handleColorSelect}
        />
      </div>

      {/* Design Drawer */}
      <DesignDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onAddText={handleAddText}
        onAddImage={handleAddImage}
        onViewPrintLayout={() => setShowPrintLayout(true)}
        onViewOrderInfo={() => setShowOrderInfo(true)}
      />

      {/* Print Layout Modal */}
      <Dialog open={showPrintLayout} onOpenChange={setShowPrintLayout}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Print Layout</DialogTitle>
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
            <DialogTitle>Order Information</DialogTitle>
          </DialogHeader>
          <OrderForm orderInfo={orderInfo} onUpdate={setOrderInfo} />
          <Button
            onClick={() => setShowOrderInfo(false)}
            className="w-full mt-4"
          >
            Save
          </Button>
        </DialogContent>
      </Dialog>

      {/* Export Modal */}
      {showExportModal && (
        <ExportModal
          layoutCanvasRef={layoutCanvasRef}
          orderInfo={orderInfo}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
}
