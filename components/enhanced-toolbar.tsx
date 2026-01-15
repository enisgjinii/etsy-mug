"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
    <TooltipProvider>
      <div
        className={cn(
          "flex items-center gap-0.5 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-lg shadow-lg border p-0.5 transition-all duration-300",
          "shadow-black/10 dark:shadow-black/30",
          className,
        )}
      >
        {/* Main Tools */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onAddText}
              className="h-7 w-7 p-0"
            >
              <Type className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Add Text
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onAddImage}
              className="h-7 w-7 p-0"
            >
              <ImagePlus className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Add Image
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenShapes}
              className="h-7 w-7 p-0"
            >
              <Shapes className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Add Shapes
          </TooltipContent>
        </Tooltip>

        <div className="w-px h-3 bg-border mx-0.5" />

        {/* History */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onUndo}
              disabled={!canUndo}
              className="h-7 w-7 p-0"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Undo (Ctrl+Z)
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRedo}
              disabled={!canRedo}
              className="h-7 w-7 p-0"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Redo (Ctrl+Y)
          </TooltipContent>
        </Tooltip>

        <div className="w-px h-3 bg-border mx-0.5" />

        {/* View */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={showGrid ? "secondary" : "ghost"}
              size="sm"
              onClick={onToggleGrid}
              className={cn(
                "h-7 w-7 p-0",
                showGrid ? "ring-2 ring-primary/20 ring-offset-1" : "",
              )}
            >
              <Grid3X3
                className={cn("h-3.5 w-3.5", showGrid ? "text-primary" : "")}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Toggle Grid (G)
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={showDieline ? "secondary" : "ghost"}
              size="sm"
              onClick={onToggleDieline}
              className={cn(
                "h-7 w-7 p-0",
                showDieline ? "ring-2 ring-primary/20 ring-offset-1" : "",
              )}
            >
              <Ruler
                className={cn("h-3.5 w-3.5", showDieline ? "text-primary" : "")}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Toggle Dieline (D)
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewPrintLayout}
              className="h-7 w-7 p-0"
            >
              <FileText className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            View Layout
          </TooltipContent>
        </Tooltip>

        <div className="w-px h-3 bg-border mx-0.5" />

        {/* Actions */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              onClick={onExport}
              className="h-7 px-2 bg-green-600 text-white text-[10px]"
            >
              <Check className="h-3 w-3 mr-1" />
              Export
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Export Design (Ctrl+E)
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
