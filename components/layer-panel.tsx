"use client";

import { Button } from "@/components/ui/button";
import { 
  Type, 
  Image as ImageIcon, 
  ArrowUp, 
  ArrowDown, 
  Trash2,
  Copy
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DesignElement } from "@/lib/types";

interface LayerPanelProps {
  elements: DesignElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onDuplicateElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
  className?: string;
}

export function LayerPanel({
  elements,
  selectedElementId,
  onSelectElement,
  onMoveLayer,
  onDuplicateElement,
  onDeleteElement,
  className,
}: LayerPanelProps) {
  if (elements.length === 0) {
    return (
      <div className={cn("p-3 text-center text-muted-foreground text-sm", className)}>
        No elements
      </div>
    );
  }

  return (
    <div className={cn("space-y-1", className)}>
      <div className="text-xs font-medium text-muted-foreground px-2 py-1">
        {elements.length} element{elements.length === 1 ? '' : 's'}
      </div>
      
      {[...elements].reverse().map((element, reverseIndex) => {
        const actualIndex = elements.length - 1 - reverseIndex;
        const isSelected = element.id === selectedElementId;
        
        return (
          <div
            key={element.id}
            className={cn(
              "flex items-center gap-2 p-2 rounded cursor-pointer text-sm",
              isSelected ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"
            )}
            onClick={() => onSelectElement(element.id)}
          >
            {element.type === "text" ? (
              <Type className="h-3 w-3 text-blue-600 flex-shrink-0" />
            ) : (
              <ImageIcon className="h-3 w-3 text-green-600 flex-shrink-0" />
            )}
            
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate text-xs">
                {element.type === "text" ? element.text || "Text" : "Image"}
              </div>
            </div>

            {isSelected && (
              <div className="flex gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveLayer(element.id, "up");
                  }}
                  disabled={actualIndex === elements.length - 1}
                >
                  <ArrowUp className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveLayer(element.id, "down");
                  }}
                  disabled={actualIndex === 0}
                >
                  <ArrowDown className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicateElement(element.id);
                  }}
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteElement(element.id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}