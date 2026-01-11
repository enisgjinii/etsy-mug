"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Type, ImagePlus, Shapes, HelpCircle } from "lucide-react";

interface QuickStartPanelProps {
  onAddText: () => void;
  onAddImage: () => void;
  onOpenShapes: () => void;
  onShowTutorial: () => void;
  isVisible: boolean;
}

export function QuickStartPanel({
  onAddText,
  onAddImage,
  onOpenShapes,
  onShowTutorial,
  isVisible,
}: QuickStartPanelProps) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
    >
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur rounded-lg shadow-lg p-4 max-w-xs mx-4 pointer-events-auto border">
        <div className="text-center mb-3">
          <h2 className="text-lg font-medium mb-1">Start Designing</h2>
          <p className="text-sm text-muted-foreground">Choose how to begin</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button onClick={onAddText} variant="outline" className="h-12 flex-col gap-1">
            <Type className="h-4 w-4" />
            <span className="text-xs">Text</span>
          </Button>
          <Button onClick={onAddImage} variant="outline" className="h-12 flex-col gap-1">
            <ImagePlus className="h-4 w-4" />
            <span className="text-xs">Image</span>
          </Button>
          <Button onClick={onOpenShapes} variant="outline" className="h-12 flex-col gap-1">
            <Shapes className="h-4 w-4" />
            <span className="text-xs">Shapes</span>
          </Button>
          <Button onClick={onShowTutorial} variant="outline" className="h-12 flex-col gap-1">
            <HelpCircle className="h-4 w-4" />
            <span className="text-xs">Help</span>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}