"use client";

import { Button } from "@/components/ui/button";
import {
  Type,
  ImagePlus,
  Shapes,
  Undo2,
  Redo2,
  Grid3X3,
  Ruler,
  FileText,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface EnhancedToolbarProps {
  onAddText: () => void;
  onAddImage: () => void;
  onOpenShapes: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleGrid: () => void;
  onToggleDieline: () => void;
  onViewPrintLayout: () => void;
  onExport: () => void;
  onShowTutorial: () => void;
  canUndo: boolean;
  canRedo: boolean;
  showGrid: boolean;
  showDieline: boolean;
  className?: string;
}

export function EnhancedToolbar({
  onAddText,
  onAddImage,
  onOpenShapes,
  onUndo,
  onRedo,
  onToggleGrid,
  onToggleDieline,
  onViewPrintLayout,
  onExport,
  onShowTutorial,
  canUndo,
  canRedo,
  showGrid,
  showDieline,
  className,
}: EnhancedToolbarProps) {
  return (
    <div className={cn(
      "flex items-center gap-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur rounded-lg shadow-sm border p-1",
      className
    )}>
      {/* Main Tools */}
      <Button variant="ghost" size="sm" onClick={onAddText} className="h-8 w-8 p-0" id="add-text-btn">
        <Type className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="sm" onClick={onAddImage} className="h-8 w-8 p-0" id="add-image-btn">
        <ImagePlus className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="sm" onClick={onOpenShapes} className="h-8 w-8 p-0">
        <Shapes className="h-4 w-4" />
      </Button>
      
      <div className="w-px h-4 bg-border mx-1" />
      
      {/* History */}
      <Button variant="ghost" size="sm" onClick={onUndo} disabled={!canUndo} className="h-8 w-8 p-0">
        <Undo2 className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="sm" onClick={onRedo} disabled={!canRedo} className="h-8 w-8 p-0">
        <Redo2 className="h-4 w-4" />
      </Button>
      
      <div className="w-px h-4 bg-border mx-1" />
      
      {/* View */}
      <Button 
        variant={showGrid ? "secondary" : "ghost"} 
        size="sm" 
        onClick={onToggleGrid} 
        className="h-8 w-8 p-0"
      >
        <Grid3X3 className="h-4 w-4" />
      </Button>
      <Button 
        variant={showDieline ? "secondary" : "ghost"} 
        size="sm" 
        onClick={onToggleDieline} 
        className="h-8 w-8 p-0"
      >
        <Ruler className="h-4 w-4" />
      </Button>
      
      <div className="w-px h-4 bg-border mx-1" />
      
      {/* Actions */}
      <Button variant="ghost" size="sm" onClick={onViewPrintLayout} className="h-8 w-8 p-0" id="print-layout-btn">
        <FileText className="h-4 w-4" />
      </Button>
      <Button size="sm" onClick={onExport} className="h-8 px-3 bg-green-600 hover:bg-green-700 text-white" id="export-btn">
        <Check className="h-3 w-3 mr-1" />
        Export
      </Button>
    </div>
  );
}