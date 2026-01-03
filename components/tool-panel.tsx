"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import {
  Trash2,
  Copy,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  RotateCw,
} from "lucide-react";
import type { DesignElement } from "@/lib/types";
import { FONT_OPTIONS, PRESET_COLORS } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ToolPanelProps {
  element: DesignElement;
  onUpdate: (updates: Partial<DesignElement>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export function ToolPanel({
  element,
  onUpdate,
  onDelete,
  onDuplicate,
}: ToolPanelProps) {
  const handleDimensionChange = (key: "width" | "height", value: number) => {
    if (element.type === "image" && element.aspectRatio) {
      // Maintain aspect ratio for images
      if (key === "width") {
        onUpdate({ width: value, height: value / element.aspectRatio });
      } else {
        onUpdate({ height: value, width: value * element.aspectRatio });
      }
    } else {
      onUpdate({ [key]: value });
    }
  };

  return (
    <div className="w-64 border-l border-border bg-card flex flex-col">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <span className="text-sm font-medium">
          {element.type === "image" ? "Image Settings" : "Text Settings"}
        </span>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onDuplicate}
          >
            <Copy className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Position */}
          <div>
            <Label className="text-xs text-muted-foreground mb-2 block">
              Position (mm)
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">X</Label>
                <Input
                  type="number"
                  value={Math.round(element.x)}
                  onChange={(e) =>
                    onUpdate({ x: Number.parseFloat(e.target.value) || 0 })
                  }
                  className="h-8 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Y</Label>
                <Input
                  type="number"
                  value={Math.round(element.y)}
                  onChange={(e) =>
                    onUpdate({ y: Number.parseFloat(e.target.value) || 0 })
                  }
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Size */}
          <div>
            <Label className="text-xs text-muted-foreground mb-2 block">
              Size (mm)
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Width</Label>
                <Input
                  type="number"
                  value={Math.round(element.width)}
                  onChange={(e) =>
                    handleDimensionChange(
                      "width",
                      Number.parseFloat(e.target.value) || 1,
                    )
                  }
                  className="h-8 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Height</Label>
                <Input
                  type="number"
                  value={Math.round(element.height)}
                  onChange={(e) =>
                    handleDimensionChange(
                      "height",
                      Number.parseFloat(e.target.value) || 1,
                    )
                  }
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Rotation */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs text-muted-foreground">Rotation</Label>
              <span className="text-xs text-muted-foreground">
                {element.rotation}°
              </span>
            </div>
            <div className="flex gap-2">
              <Slider
                value={[element.rotation]}
                min={-180}
                max={180}
                step={1}
                onValueChange={([value]) => onUpdate({ rotation: value })}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => onUpdate({ rotation: 0 })}
              >
                <RotateCw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {element.type === "text" && (
            <>
              <Separator />

              {/* Text Content */}
              <div>
                <Label className="text-xs text-muted-foreground mb-2 block">
                  Text Content
                </Label>
                <Input
                  value={element.text || ""}
                  onChange={(e) => onUpdate({ text: e.target.value })}
                  className="h-8 text-xs"
                  placeholder="Enter text..."
                />
              </div>

              {/* Font Family */}
              <div>
                <Label className="text-xs text-muted-foreground mb-2 block">
                  Font
                </Label>
                <Select
                  value={element.fontFamily}
                  onValueChange={(value) => onUpdate({ fontFamily: value })}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_OPTIONS.map((font) => (
                      <SelectItem
                        key={font.value}
                        value={font.value}
                        className="text-xs"
                      >
                        <span style={{ fontFamily: font.value }}>
                          {font.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Font Size */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs text-muted-foreground">
                    Font Size
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {element.fontSize}px
                  </span>
                </div>
                <Slider
                  value={[element.fontSize || 16]}
                  min={8}
                  max={72}
                  step={1}
                  onValueChange={([value]) => onUpdate({ fontSize: value })}
                />
              </div>

              {/* Font Style */}
              <div>
                <Label className="text-xs text-muted-foreground mb-2 block">
                  Style
                </Label>
                <div className="flex gap-1">
                  <Button
                    variant={
                      element.fontWeight === "bold" ? "secondary" : "ghost"
                    }
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      onUpdate({
                        fontWeight:
                          element.fontWeight === "bold" ? "normal" : "bold",
                      })
                    }
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant={
                      element.fontStyle === "italic" ? "secondary" : "ghost"
                    }
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      onUpdate({
                        fontStyle:
                          element.fontStyle === "italic" ? "normal" : "italic",
                      })
                    }
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </Button>
                  <Separator orientation="vertical" className="h-8" />
                  <Button
                    variant={
                      element.textAlign === "left" ? "secondary" : "ghost"
                    }
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onUpdate({ textAlign: "left" })}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant={
                      element.textAlign === "center" ? "secondary" : "ghost"
                    }
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onUpdate({ textAlign: "center" })}
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant={
                      element.textAlign === "right" ? "secondary" : "ghost"
                    }
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onUpdate({ textAlign: "right" })}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Text Color */}
              <div>
                <Label className="text-xs text-muted-foreground mb-2 block">
                  Color
                </Label>
                <div className="flex gap-1 flex-wrap">
                  {PRESET_COLORS.slice(0, 6).map((color) => (
                    <button
                      key={color.value}
                      onClick={() => onUpdate({ color: color.value })}
                      className={cn(
                        "w-6 h-6 rounded border transition-all",
                        element.color === color.value
                          ? "border-accent scale-110"
                          : "border-border hover:border-muted-foreground/30",
                      )}
                      style={{ backgroundColor: color.value }}
                    />
                  ))}
                  <Input
                    type="color"
                    value={element.color || "#000000"}
                    onChange={(e) => onUpdate({ color: e.target.value })}
                    className="w-6 h-6 p-0 border rounded cursor-pointer"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
