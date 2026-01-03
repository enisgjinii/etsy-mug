"use client";

import { useState, useCallback, useRef } from "react";
import { MugViewer } from "./mug-viewer";
import { DesignEditor } from "./design-editor";
import { PrintLayoutCanvas } from "./print-layout-canvas";
import { OrderForm } from "./order-form";
import { ExportModal } from "./export-modal";
import { ToolPanel } from "./tool-panel";
import type { DesignElement, MugColors, OrderInfo } from "@/lib/types";
import { Layers, Eye, Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DEFAULT_MUG_COLORS: MugColors = {
  body: "#FFFFFF",
  rim: "#FFFFFF",
  inner: "#FFFFFF",
  handle: "#FFFFFF",
};

export function MugDesigner() {
  const [elements, setElements] = useState<DesignElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );
  const [mugColors, setMugColors] = useState<MugColors>(DEFAULT_MUG_COLORS);
  const [viewAngle, setViewAngle] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [orderInfo, setOrderInfo] = useState<OrderInfo>({
    customerName: "",
    etsyOrderNumber: "",
  });
  const [activeTab, setActiveTab] = useState("design");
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
          x: element.x + 20,
          y: element.y + 20,
        };
        addElement(newElement);
      }
    },
    [elements, addElement],
  );

  const resetDesign = useCallback(() => {
    setElements([]);
    setSelectedElementId(null);
    setMugColors(DEFAULT_MUG_COLORS);
  }, []);

  const handleExport = useCallback(async () => {
    if (!orderInfo.customerName || !orderInfo.etsyOrderNumber) {
      setActiveTab("order");
      return;
    }
    setShowExportModal(true);
  }, [orderInfo]);

  const selectedElement = elements.find((el) => el.id === selectedElementId);

  return (
    <div className="h-screen w-screen flex flex-col bg-background">
      {/* Header */}
      <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-card shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">M</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground">
              Mug Designer Pro
            </h1>
            <p className="text-xs text-muted-foreground">Print Layout Tool</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={resetDesign}
            className="text-muted-foreground"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset
          </Button>
          <Button
            size="sm"
            onClick={handleExport}
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            <Download className="w-4 h-4 mr-1" />
            Export Layout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Panel - 3D Viewer */}
        <div className="w-full h-[40vh] md:w-1/2 md:h-auto flex flex-col border-b md:border-b-0 md:border-r border-border shrink-0">
          <div className="p-3 border-b border-border bg-card flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">3D Preview</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={isAnimating ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setIsAnimating(!isAnimating)}
                className="text-xs"
              >
                {isAnimating ? "Stop" : "Rotate"}
              </Button>
            </div>
          </div>
          <div className="flex-1 bg-canvas-bg min-h-0 relative">
            <MugViewer
              elements={elements}
              colors={mugColors}
              viewAngle={viewAngle}
              setViewAngle={setViewAngle}
              isAnimating={isAnimating}
            />
          </div>
          <div className="p-3 border-t border-border bg-card overflow-x-auto">
            <div className="flex gap-1 justify-center min-w-max">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                <button
                  key={angle}
                  onClick={() => {
                    setViewAngle(angle);
                    setIsAnimating(false);
                  }}
                  className={`px-2 py-1 text-xs rounded transition-colors ${Math.abs(viewAngle - angle) < 10 && !isAnimating
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-muted"
                    }`}
                >
                  {angle}°
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Editor */}
        <div className="w-full md:w-1/2 flex flex-col h-[60vh] md:h-auto">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 flex flex-col h-full"
          >
            <div className="p-3 border-b border-border bg-card">
              <TabsList className="w-full">
                <TabsTrigger value="design" className="flex-1">
                  <Layers className="w-4 h-4 mr-1" />
                  Design
                </TabsTrigger>
                <TabsTrigger value="layout" className="flex-1">
                  Print Layout
                </TabsTrigger>
                <TabsTrigger value="order" className="flex-1">
                  Order Info
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent
              value="design"
              className="flex-1 flex flex-col m-0 overflow-hidden"
            >
              <div className="flex-1 flex overflow-hidden">
                <DesignEditor
                  elements={elements}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onAddElement={addElement}
                  onUpdateElement={updateElement}
                  onDeleteElement={deleteElement}
                  onDuplicateElement={duplicateElement}
                  mugColors={mugColors}
                  onUpdateMugColors={setMugColors}
                />
                {selectedElement && (
                  <ToolPanel
                    element={selectedElement}
                    onUpdate={(updates) =>
                      updateElement(selectedElement.id, updates)
                    }
                    onDelete={() => deleteElement(selectedElement.id)}
                    onDuplicate={() => duplicateElement(selectedElement.id)}
                  />
                )}
              </div>
            </TabsContent>

            <TabsContent
              value="layout"
              className="flex-1 m-0 overflow-auto p-4"
            >
              <PrintLayoutCanvas
                ref={layoutCanvasRef}
                elements={elements}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                onUpdateElement={updateElement}
              />
            </TabsContent>

            <TabsContent value="order" className="flex-1 m-0 overflow-auto p-4">
              <OrderForm orderInfo={orderInfo} onUpdate={setOrderInfo} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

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
