"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  AlignCenterVertical,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  RotateCcw,
  Move,
  Palette,
  Type as TypeIcon,
  Image as ImageIcon,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DesignElement } from "@/lib/types";
import { FONT_OPTIONS, PRESET_COLORS } from "@/lib/types";

interface ElementEditorProps {
  element: DesignElement;
  onUpdate: (id: string, updates: Partial<DesignElement>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onCenter: (id: string, axis: "h" | "v") => void;
  onClose: () => void;
  className?: string;
}

export function ElementEditor({
  element,
  onUpdate,
  onDuplicate,
  onDelete,
  onMoveLayer,
  onCenter,
  onClose,
  className,
}: ElementEditorProps) {
  const isText = element.type === "text";

  return (
    <div className={cn("space-y-4 p-4 bg-background border-t border-border", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isText ? (
            <TypeIcon className="h-4 w-4 text-blue-600" />
          ) : (
            <ImageIcon className="h-4 w-4 text-green-600" />
          )}
          <h3 className="font-medium text-sm">
            {isText ? "Text Element" : "Image Element"}
          </h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
          <X className="h-3 w-3" />
        </Button>
      </div>

      {/* Text Content */}
      {isText && (
        <div className="space-y-2">
          <Label className="text-xs font-medium">Content</Label>
          <Textarea
            value={element.text || ""}
            onChange={(e) => onUpdate(element.id, { text: e.target.value })}
            placeholder="Enter your text..."
            className="min-h-[60px] resize-none text-sm"
            rows={3}
          />
        </div>
      )}

      {/* Font Settings (Text Only) */}
      {isText && (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label className="text-xs font-medium">Font</Label>
            <Select
              value={element.fontFamily || "Geist, sans-serif"}
              onValueChange={(value) => onUpdate(element.id, { fontFamily: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((font) => (
                  <SelectItem
                    key={font.value}
                    value={font.value}
                    style={{ fontFamily: font.value }}
                    className="text-sm"
                  >
                    {font.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Text Color */}
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1">
              <Palette className="h-3 w-3" />
              Color
            </Label>
            <div className="grid grid-cols-6 gap-1.5">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => onUpdate(element.id, { color: color.value })}
                  className={cn(
                    "w-8 h-8 rounded-md border-2 transition-all hover:scale-105",
                    element.color === color.value
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:border-primary/50"
                  )}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
            {/* Custom color input */}
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={element.color || "#000000"}
                onChange={(e) => onUpdate(element.id, { color: e.target.value })}
                className="w-8 h-8 rounded border border-border cursor-pointer"
              />
              <Input
                value={element.color || "#000000"}
                onChange={(e) => onUpdate(element.id, { color: e.target.value })}
                className="h-8 text-xs font-mono"
                placeholder="#000000"
              />
            </div>
          </div>

          {/* Text Alignment & Style */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">Alignment & Style</Label>
            <div className="flex gap-2">
              {/* Alignment */}
              <div className="flex bg-muted rounded-md p-0.5">
                <Button
                  variant={element.textAlign === "left" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() => onUpdate(element.id, { textAlign: "left" })}
                >
                  <AlignLeft className="h-3 w-3" />
                </Button>
                <Button
                  variant={element.textAlign === "center" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() => onUpdate(element.id, { textAlign: "center" })}
                >
                  <AlignCenter className="h-3 w-3" />
                </Button>
                <Button
                  variant={element.textAlign === "right" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() => onUpdate(element.id, { textAlign: "right" })}
                >
                  <AlignRight className="h-3 w-3" />
                </Button>
              </div>

              {/* Style */}
              <div className="flex bg-muted rounded-md p-0.5">
                <Button
                  variant={element.fontWeight === "bold" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() =>
                    onUpdate(element.id, {
                      fontWeight: element.fontWeight === "bold" ? "normal" : "bold",
                    })
                  }
                >
                  <Bold className="h-3 w-3" />
                </Button>
                <Button
                  variant={element.fontStyle === "italic" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() =>
                    onUpdate(element.id, {
                      fontStyle: element.fontStyle === "italic" ? "normal" : "italic",
                    })
                  }
                >
                  <Italic className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Size Control */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label className="text-xs font-medium">
            {isText ? "Font Size" : "Size"}
          </Label>
          <span className="text-xs font-mono text-muted-foreground">
            {isText
              ? `${element.fontSize || 24}px`
              : `${Math.round(element.width)} × ${Math.round(element.height)}mm`}
          </span>
        </div>
        <Slider
          value={[
            isText ? element.fontSize || 24 : element.width,
          ]}
          min={isText ? 8 : 5}
          max={isText ? 120 : 240}
          step={1}
          onValueChange={(vals) => {
            const val = vals[0];
            if (isText) {
              onUpdate(element.id, { fontSize: val });
            } else {
              const newHeight = element.aspectRatio
                ? val / element.aspectRatio
                : element.height;
              onUpdate(element.id, {
                width: val,
                height: newHeight,
              });
            }
          }}
          className="w-full"
        />
      </div>

      {/* Position */}
      <div className="space-y-2">
        <Label className="text-xs font-medium flex items-center gap-1">
          <Move className="h-3 w-3" />
          Position
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-muted-foreground">X</Label>
            <Input
              type="number"
              value={Math.round(element.x)}
              onChange={(e) => onUpdate(element.id, { x: Number(e.target.value) })}
              className="h-8 text-xs"
              min={0}
              max={240}
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Y</Label>
            <Input
              type="number"
              value={Math.round(element.y)}
              onChange={(e) => onUpdate(element.id, { y: Number(e.target.value) })}
              className="h-8 text-xs"
              min={0}
              max={100}
            />
          </div>
        </div>
      </div>

      {/* Rotation */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label className="text-xs font-medium flex items-center gap-1">
            <RotateCcw className="h-3 w-3" />
            Rotation
          </Label>
          <span className="text-xs font-mono text-muted-foreground">
            {element.rotation}°
          </span>
        </div>
        <Slider
          value={[element.rotation]}
          min={-180}
          max={180}
          step={1}
          onValueChange={([value]) => onUpdate(element.id, { rotation: value })}
          className="w-full"
        />
      </div>

      {/* Quick Actions */}
      <div className="space-y-2">
        <Label className="text-xs font-medium">Quick Actions</Label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCenter(element.id, "h")}
            className="h-8 text-xs"
          >
            <AlignCenter className="h-3 w-3 mr-1" />
            Center H
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCenter(element.id, "v")}
            className="h-8 text-xs"
          >
            <AlignCenterVertical className="h-3 w-3 mr-1" />
            Center V
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onMoveLayer(element.id, "up")}
            className="h-8 text-xs"
          >
            <ArrowUp className="h-3 w-3 mr-1" />
            Forward
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onMoveLayer(element.id, "down")}
            className="h-8 text-xs"
          >
            <ArrowDown className="h-3 w-3 mr-1" />
            Backward
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDuplicate(element.id)}
            className="h-8 text-xs"
          >
            <Copy className="h-3 w-3 mr-1" />
            Duplicate
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(element.id)}
            className="h-8 text-xs text-destructive hover:text-destructive"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}