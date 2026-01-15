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
  Plus,
  Settings,
  X,
  Palette,
  Shapes,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FONT_OPTIONS, PRESET_COLORS } from "@/lib/types";

import { cn } from "@/lib/utils";
import { ModeToggle } from "./mode-toggle";
import { LanguageToggle } from "./language-toggle";
import { QuickStartPanel } from "./quick-start-panel";
import { EnhancedToolbar } from "./enhanced-toolbar";
import { LayerPanel } from "./layer-panel";
import { ElementEditor } from "./element-editor";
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
    null
  );
  const [history, setHistory] = useState<DesignElement[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [showExportModal, setShowExportModal] = useState(false);
  const [orderInfo, setOrderInfo] = useState<OrderInfo>({
    customerName: "",
    etsyOrderNumber: "",
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showOrderInfo, setShowOrderInfo] = useState(false);
  const [gridMode, setGridMode] = useState<"none" | "texture" | "3d">("3d");
  const [showDieline, setShowDieline] = useState(false);
  const [viewAngle, setViewAngle] = useState(45);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isElementDragging, setIsElementDragging] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [mobileTab, setMobileTab] = useState<"3d" | "layout">("3d");
  const [isMobileEditorOpen, setIsMobileEditorOpen] = useState(false);

  const exportCanvasRef = useRef<{
    exportLayout: () => Promise<string | null>;
    exportDielineProof: () => Promise<string | null>;
  }>(null);

  // Check if this is the user's first visit and show order prompt
  useEffect(() => {
    const hasVisited = localStorage.getItem("mug-designer-visited");
    if (!hasVisited) {
      localStorage.setItem("mug-designer-visited", "true");
    }

    // Track screen size for responsive layout
    const updateScreenSize = () => {
      setIsMobileView(window.innerWidth < 1024);
    };
    
    updateScreenSize();
    window.addEventListener("resize", updateScreenSize);
    return () => window.removeEventListener("resize", updateScreenSize);
  }, []);

  // Save to history when elements change
  const saveToHistory = useCallback(
    (newElements: DesignElement[]) => {
      setHistory((prev) => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push([...newElements]);
        return newHistory.slice(-50); // Keep last 50 states
      });
      setHistoryIndex((prev) => Math.min(prev + 1, 49));
    },
    [historyIndex]
  );

  // Undo function
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setElements([...history[newIndex]]);
      setSelectedElementId(null);
    }
  }, [history, historyIndex]);

  // Redo function
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setElements([...history[newIndex]]);
      setSelectedElementId(null);
    }
  }, [history, historyIndex]);

  // Enhanced element management with history
  const updateElements = useCallback(
    (newElements: DesignElement[]) => {
      setElements(newElements);
      saveToHistory(newElements);
    },
    [saveToHistory]
  );

  const tipShownRef = useRef(false);

  const addElement = useCallback(
    (element: DesignElement) => {
      const newElements = [...elements, element];
      updateElements(newElements);

      if (elements.length === 0 && !tipShownRef.current) {
        tipShownRef.current = true;
      }

      setSelectedElementId(element.id);
    },
    [elements, updateElements, t, orderInfo]
  );

  const updateElement = useCallback(
    (id: string, updates: Partial<DesignElement>) => {
      const newElements = elements.map((el) =>
        el.id === id ? { ...el, ...updates } : el
      );
      updateElements(newElements);
    },
    [elements, updateElements]
  );

  const deleteElement = useCallback(
    (id: string) => {
      const newElements = elements.filter((el) => el.id !== id);
      updateElements(newElements);
      setSelectedElementId(null);
    },
    [elements, updateElements]
  );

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
    [elements, addElement]
  );

  const moveLayer = useCallback(
    (id: string, direction: "up" | "down") => {
      const index = elements.findIndex((el) => el.id === id);
      if (index === -1) return;

      const newIndex = direction === "up" ? index + 1 : index - 1;
      if (newIndex < 0 || newIndex >= elements.length) return;

      const newElements = [...elements];
      [newElements[index], newElements[newIndex]] = [
        newElements[newIndex],
        newElements[index],
      ];
      updateElements(newElements);
    },
    [elements, updateElements]
  );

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
    [elements, updateElement]
  );

  const resetDesign = useCallback(() => {
    updateElements([]);
    setSelectedElementId(null);
  }, [updateElements]);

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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "z":
            e.preventDefault();
            if (e.shiftKey) {
              redo();
            } else {
              undo();
            }
            break;
          case "y":
            e.preventDefault();
            redo();
            break;
          case "d":
            e.preventDefault();
            if (selectedElementId) {
              duplicateElement(selectedElementId);
            }
            break;
          case "e":
            e.preventDefault();
            handleExport();
            break;
        }
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedElementId && document.activeElement?.tagName !== "INPUT") {
          e.preventDefault();
          deleteElement(selectedElementId);
        }
      } else if (e.key === "g" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        cycleGridMode();
      } else if (e.key === "d" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setShowDieline(!showDieline);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    selectedElementId,
    undo,
    redo,
    duplicateElement,
    deleteElement,
    handleExport,
    cycleGridMode,
    showDieline,
  ]);

  const textInputRef = useRef<HTMLInputElement>(null);

  const handleRequestTextEdit = useCallback(
    (id: string) => {
      const element = elements.find((el) => el.id === id);
      if (!element || element.type !== "text") return;
      setSelectedElementId(id);
      setTimeout(() => textInputRef.current?.focus(), 50);
    },
    [elements]
  );

  const handleAddText = useCallback(() => {
    const newElement: DesignElement = {
      id: crypto.randomUUID(),
      type: "text",
      x: 70,
      y: 40,
      width: 100,
      height: 20,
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
    // Auto-focus text input after a brief delay for the controls panel to appear
    if (!isMobileView) {
      setTimeout(() => textInputRef.current?.focus(), 100);
    }
  }, [addElement, isMobileView]);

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
        input.style.cssText =
          "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;";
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

        // Trigger click in the same gesture for mobile reliability
        input.value = "";
        input.click();
      }
    },
    [addElement]
  );

  const selectedElement = elements.find((el) => el.id === selectedElementId);

  useEffect(() => {
    if (!selectedElementId) {
      setIsMobileEditorOpen(false);
    }
  }, [selectedElementId]);

  const handleShowTutorial = useCallback(() => {
    // Simple alert for now instead of complex onboarding
    alert(
      "Keyboard shortcuts:\n• Ctrl+Z: Undo\n• Ctrl+Y: Redo\n• Ctrl+D: Duplicate\n• Delete: Remove\n• G: Toggle grid\n• D: Toggle dieline"
    );
  }, []);

  const handleOpenShapes = useCallback(() => {
    setIsDrawerOpen(true);
    setDrawerDefaultTab("shapes");
  }, []);

  const handleViewPrintLayout = useCallback(() => {
    if (isMobileView) {
      setMobileTab("layout");
    }
  }, [isMobileView]);

  const [drawerDefaultTab, setDrawerDefaultTab] = useState<"tools" | "shapes">(
    "tools"
  );

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-background overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-50 bg-background/90 backdrop-blur border-b border-border">
        <div className="flex items-center justify-center py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/JTL Logo.png"
            alt="JTL Logo"
            className="h-6 w-auto object-contain opacity-90 dark:brightness-0 dark:invert"
          />
        </div>
      </div>

      {/* Main Content - 3D Viewer + Print Layout Side by Side on Desktop */}
      <div className="flex-1 relative bg-muted flex flex-col lg:flex-row overflow-hidden">
        {/* 3D Viewer - Full on mobile, left side on desktop */}
        <div className="flex-1 relative lg:flex-[2]">
          {(!isMobileView || mobileTab === "3d") && (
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
              showGrid={gridMode === "texture"}
              showSceneGrid={gridMode === "3d"}
              isShifted={!!selectedElementId}
              isElementDragging={isElementDragging}
              onDragChange={setIsElementDragging}
              showPrintBounds
            />
          )}

          {isMobileView && mobileTab === "layout" && (
            <div className="h-full w-full p-3">
              <div className="h-full bg-background border border-border rounded-lg overflow-hidden">
                <PrintLayoutCanvas
                  elements={elements}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onUpdateElement={updateElement}
                  onDragChange={setIsElementDragging}
                  showDieline={showDieline}
                  onRequestTextEdit={handleRequestTextEdit}
                />
              </div>
            </div>
          )}

          {/* Quick Start Panel - Desktop Only */}
          {!isMobileView && (!isMobileView || mobileTab === "3d") ? (
            <QuickStartPanel
              onAddText={handleAddText}
              onAddImage={() => addGraphic()}
              onOpenShapes={handleOpenShapes}
              onShowTutorial={handleShowTutorial}
              isVisible={elements.length === 0}
            />
          ) : null}

          {/* Brand Logo - Top Left */}
          <div className="hidden lg:block absolute top-4 left-4 z-50 pointer-events-none select-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/JTL Logo.png"
              alt="JTL Logo"
              className="h-8 w-auto object-contain opacity-90 dark:brightness-0 dark:invert"
            />
          </div>

          {/* Global Controls - Top Right */}
          <div className="hidden lg:flex absolute top-3 right-3 z-50 items-center gap-1 p-1 bg-background/80 backdrop-blur border rounded-full shadow-sm">
            <LanguageToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewAngle(225)}
              className={cn(
                "h-7 w-7 rounded-full",
                viewAngle === 225 ? "bg-accent" : ""
              )}
            >
              <span className="text-xs font-mono">L</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewAngle(45)}
              className={cn(
                "h-7 w-7 rounded-full",
                viewAngle === 45 ? "bg-accent" : ""
              )}
            >
              <span className="text-xs font-mono">R</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={cycleGridMode}
              className={cn(
                "h-7 w-7 rounded-full",
                gridMode !== "none" ? "bg-accent" : ""
              )}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowDieline(!showDieline)}
              className={cn(
                "h-7 w-7 rounded-full",
                showDieline ? "bg-pink-500/20 text-pink-500" : ""
              )}
            >
              <Ruler className="w-4 h-4" />
            </Button>
            <ModeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={resetDesign}
              className="h-7 w-7 text-muted-foreground hover:text-destructive rounded-full"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Print Layout Sidebar - Desktop Only */}
        <div className="hidden lg:flex lg:w-72 bg-background border-l border-border flex-col">
          <div className="p-1.5 border-b border-border">
            <h3 className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
              Layout
            </h3>
          </div>
          <div className="flex-1 overflow-auto">
            {/* Print Layout Canvas */}
            <div className="p-1 border-b border-border">
              <PrintLayoutCanvas
                elements={elements}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                onUpdateElement={updateElement}
                onDragChange={setIsElementDragging}
                showDieline={showDieline}
                onRequestTextEdit={handleRequestTextEdit}
              />
            </div>

            {/* Layer Panel */}
            <LayerPanel
              elements={elements}
              selectedElementId={selectedElementId}
              onSelectElement={setSelectedElementId}
              onMoveLayer={moveLayer}
              onDuplicateElement={duplicateElement}
              onDeleteElement={deleteElement}
              className="p-1 border-b border-border"
            />

            {/* Element Editor */}
            {selectedElement && (
              <ElementEditor
                element={selectedElement}
                onUpdate={updateElement}
                onDuplicate={duplicateElement}
                onDelete={deleteElement}
                onMoveLayer={moveLayer}
                onCenter={centerElement}
                onClose={() => setSelectedElementId(null)}
                textInputRef={textInputRef}
              />
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Bottom Toolbar */}
      <div className="w-full flex items-center justify-center bg-background border-t border-border z-40 pb-safe">
        {isMobileView ? (
          <div className="w-full overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2 px-4 py-2 min-w-max">
              <Button
                variant={mobileTab === "3d" ? "secondary" : "ghost"}
                className="flex flex-col gap-1 h-14 min-w-[60px] rounded-xl hover:bg-muted"
                onClick={() => setMobileTab("3d")}
              >
                <RotateCcw className="h-5 w-5" />
                <span className="text-[10px] font-medium">{t("nav.3d")}</span>
              </Button>

              <Button
                variant={mobileTab === "layout" ? "secondary" : "ghost"}
                className="flex flex-col gap-1 h-14 min-w-[60px] rounded-xl hover:bg-muted"
                onClick={() => setMobileTab("layout")}
              >
                <Layers className="h-5 w-5" />
                <span className="text-[10px] font-medium">{t("nav.layout")}</span>
              </Button>

              <div className="w-px h-8 bg-border mx-1" />

              <Button
                variant="ghost"
                className="flex flex-col gap-1 h-14 min-w-[60px] rounded-xl hover:bg-muted"
                onClick={handleAddText}
              >
                <Type className="h-5 w-5" />
                <span className="text-[10px] font-medium">{t("tool.addText")}</span>
              </Button>

              <Button
                variant="ghost"
                className="flex flex-col gap-1 h-14 min-w-[60px] rounded-xl hover:bg-muted"
                onClick={() => addGraphic()}
              >
                <ImagePlus className="h-5 w-5" />
                <span className="text-[10px] font-medium">{t("tool.addImage")}</span>
              </Button>

              <Button
                variant="ghost"
                className="flex flex-col gap-1 h-14 min-w-[60px] rounded-xl hover:bg-muted"
                onClick={handleOpenShapes}
              >
                <Shapes className="h-5 w-5" />
                <span className="text-[10px] font-medium">{t("nav.shapes")}</span>
              </Button>

              <div className="w-px h-8 bg-border mx-1" />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex flex-col gap-1 h-14 min-w-[60px] rounded-xl hover:bg-muted">
                    <Settings className="h-5 w-5" />
                    <span className="text-[10px] font-medium">{t("nav.settings")}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" className="w-64 p-2 mb-2">
                  <div className="flex flex-col gap-1">
                    <Button variant="ghost" className="justify-between h-10 w-full" onClick={cycleGridMode}>
                      <span className="flex items-center gap-2">
                        <Grid3X3 className="h-4 w-4" /> {t("nav.grid")}
                      </span>
                      <span className="text-xs text-muted-foreground capitalize">{gridMode}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-between h-10 w-full"
                      onClick={() => setShowDieline(!showDieline)}
                    >
                      <span className="flex items-center gap-2">
                        <Ruler className="h-4 w-4" /> {t("nav.dieline")}
                      </span>
                      {showDieline && <Check className="h-3 w-3" />}
                    </Button>
                    <div className="h-px bg-border my-1" />
                    <div className="flex items-center justify-between px-2 h-10">
                      <span className="text-sm">{t("nav.toggleLanguage")}</span>
                      <LanguageToggle />
                    </div>
                    <div className="flex items-center justify-between px-2 h-10">
                      <span className="text-sm">{t("nav.toggleTheme")}</span>
                      <ModeToggle />
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                className="flex flex-col gap-1 h-14 min-w-[60px] rounded-xl hover:bg-muted text-green-600"
                onClick={handleExport}
              >
                <Check className="h-5 w-5" />
                <span className="text-[10px] font-medium">{t("nav.export")}</span>
              </Button>
            </div>
          </div>
        ) : (
          <EnhancedToolbar
            onAddText={handleAddText}
            onAddImage={() => addGraphic()}
            onOpenShapes={handleOpenShapes}
            onUndo={undo}
            onRedo={redo}
            onToggleGrid={cycleGridMode}
            onToggleDieline={() => setShowDieline(!showDieline)}
            onViewPrintLayout={handleViewPrintLayout}
            onExport={handleExport}
            onShowTutorial={handleShowTutorial}
            canUndo={historyIndex > 0}
            canRedo={historyIndex < history.length - 1}
            showGrid={gridMode !== "none"}
            showDieline={showDieline}
          />
        )}
      </div>

      {/* Element Controls - Mobile Compact Bar */}
      {isMobileView && selectedElement && (
        <div className="fixed bottom-[72px] left-0 right-0 px-3 z-50">
          <div className="bg-background/95 backdrop-blur border border-border rounded-full shadow-lg px-3 py-2 flex items-center gap-2">
            <div className="flex-1 min-w-0 text-xs font-medium truncate">
              {selectedElement.type === "text" ? selectedElement.text || t("nav.text") : t("nav.image")}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-[10px]"
              onClick={() => setIsMobileEditorOpen(true)}
            >
              {t("nav.edit")}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => duplicateElement(selectedElement.id)}
            >
              <Copy className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
              onClick={() => deleteElement(selectedElement.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setSelectedElementId(null)}
            >
              <Menu className="h-3 w-3 rotate-90" />
            </Button>
          </div>
        </div>
      )}

      {/* Element Controls - Mobile Edit Dialog */}
      <Dialog open={isMobileEditorOpen && isMobileView} onOpenChange={setIsMobileEditorOpen}>
        <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{t("nav.edit")}</DialogTitle>
          </DialogHeader>
          {selectedElement && (
            <ElementEditor
              element={selectedElement}
              onUpdate={updateElement}
              onDuplicate={duplicateElement}
              onDelete={deleteElement}
              onMoveLayer={moveLayer}
              onCenter={centerElement}
              onClose={() => setIsMobileEditorOpen(false)}
              className="border-t-0"
              textInputRef={textInputRef}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Design Drawer */}
      <DesignDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setDrawerDefaultTab("tools");
        }}
        onAddText={handleAddText}
        onAddImage={addGraphic}
        onViewPrintLayout={handleViewPrintLayout}
        onViewOrderInfo={() => setShowOrderInfo(true)}
        defaultTab={drawerDefaultTab}
      />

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
          onSelectElement={() => {}}
          onUpdateElement={() => {}}
          fixedScale={1}
          showDieline={false}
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

      {/* Order Info Prompt - Removed, user fills in when exporting */}
      {/*
       */}
    </div>
  );
}
