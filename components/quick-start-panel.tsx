'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Type, ImagePlus, Shapes } from 'lucide-react';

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
  isVisible,
}: QuickStartPanelProps) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 pointer-events-auto"
    >
      <div className="flex items-center gap-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur rounded-full shadow-sm border px-2 py-1">
        <span className="text-[10px] text-muted-foreground px-1">Start:</span>
        <Button
          onClick={onAddText}
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 rounded-full"
        >
          <Type className="h-3.5 w-3.5" />
        </Button>
        <Button
          onClick={onAddImage}
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 rounded-full"
        >
          <ImagePlus className="h-3.5 w-3.5" />
        </Button>
        <Button
          onClick={onOpenShapes}
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 rounded-full"
        >
          <Shapes className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
