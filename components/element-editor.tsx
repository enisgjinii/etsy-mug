"use client";

import React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Type as TypeIcon,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DesignElement } from "@/lib/types";
import { FONT_OPTIONS, PRESET_COLORS } from "@/lib/types";
import { useTranslation } from "@/components/language-provider";

interface ElementEditorProps {
  element: DesignElement;
  onUpdate: (id: string, updates: Partial<DesignElement>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onCenter: (id: string, axis: "h" | "v") => void;
  onClose: () => void;
  className?: string;
  textInputRef?: React.RefObject<HTMLInputElement | null>;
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
  textInputRef,
}: ElementEditorProps) {
  const { t } = useTranslation();
  const isText = element.type === "text";
  const localInputRef = React.useRef<HTMLInputElement>(null);

  const inputRef = textInputRef || localInputRef;

  React.useEffect(() => {
    if (isText && inputRef.current) {
      inputRef.current.focus();
    }
  }, [element.id, isText, inputRef]);

  return (
    <div
      className={cn(
        "space-y-2 p-2 bg-background border-t border-border",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {isText ? (
            <TypeIcon className="h-2.5 w-2.5 text-blue-600" />
          ) : (
            <ImageIcon className="h-2.5 w-2.5 text-green-600" />
          )}
          <span className="text-[10px] font-medium">
            {isText ? t("control.type.text") : t("control.type.image")}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCenter(element.id, "h")}
            className="h-5 w-5 p-0"
          >
            <AlignCenter className="h-2.5 w-2.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCenter(element.id, "v")}
            className="h-5 w-5 p-0"
          >
            <AlignCenterVertical className="h-2.5 w-2.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDuplicate(element.id)}
            className="h-5 w-5 p-0"
          >
            <Copy className="h-2.5 w-2.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onMoveLayer(element.id, "up")}
            className="h-5 w-5 p-0"
          >
            <ArrowUp className="h-2.5 w-2.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onMoveLayer(element.id, "down")}
            className="h-5 w-5 p-0"
          >
            <ArrowDown className="h-2.5 w-2.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(element.id)}
            className="h-5 w-5 p-0 text-destructive"
          >
            <Trash2 className="h-2.5 w-2.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-5 w-5 p-0"
          >
            <X className="h-2.5 w-2.5" />
          </Button>
        </div>
      </div>

      {/* Text Content */}
      {isText && (
        <Input
          ref={inputRef}
          value={element.text || ""}
          onChange={(e) => onUpdate(element.id, { text: e.target.value })}
          placeholder={t("control.enterText")}
          className="h-6 text-xs bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800"
        />
      )}

      {/* Font & Color (Text Only) */}
      {isText && (
        <div className="flex gap-1">
          <Select
            value={element.fontFamily || "Geist, sans-serif"}
            onValueChange={(value) =>
              onUpdate(element.id, { fontFamily: value })
            }
          >
            <SelectTrigger className="h-5 text-[10px] flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FONT_OPTIONS.map((font) => (
                <SelectItem
                  key={font.value}
                  value={font.value}
                  className="text-[10px]"
                >
                  {font.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex bg-muted rounded p-0.5">
            <Button
              variant={element.textAlign === "left" ? "secondary" : "ghost"}
              size="sm"
              className="h-5 w-5 p-0"
              onClick={() => onUpdate(element.id, { textAlign: "left" })}
            >
              <AlignLeft className="h-2.5 w-2.5" />
            </Button>
            <Button
              variant={element.textAlign === "center" ? "secondary" : "ghost"}
              size="sm"
              className="h-5 w-5 p-0"
              onClick={() => onUpdate(element.id, { textAlign: "center" })}
            >
              <AlignCenter className="h-2.5 w-2.5" />
            </Button>
            <Button
              variant={element.textAlign === "right" ? "secondary" : "ghost"}
              size="sm"
              className="h-5 w-5 p-0"
              onClick={() => onUpdate(element.id, { textAlign: "right" })}
            >
              <AlignRight className="h-2.5 w-2.5" />
            </Button>
          </div>
          <div className="flex bg-muted rounded p-0.5">
            <Button
              variant={element.fontWeight === "bold" ? "secondary" : "ghost"}
              size="sm"
              className="h-5 w-5 p-0"
              onClick={() =>
                onUpdate(element.id, {
                  fontWeight: element.fontWeight === "bold" ? "normal" : "bold",
                })
              }
            >
              <Bold className="h-2.5 w-2.5" />
            </Button>
            <Button
              variant={element.fontStyle === "italic" ? "secondary" : "ghost"}
              size="sm"
              className="h-5 w-5 p-0"
              onClick={() =>
                onUpdate(element.id, {
                  fontStyle:
                    element.fontStyle === "italic" ? "normal" : "italic",
                })
              }
            >
              <Italic className="h-2.5 w-2.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Color Grid (Text Only) */}
      {isText && (
        <div className="flex gap-0.5 flex-wrap">
          {PRESET_COLORS.slice(0, 12).map((color) => (
            <button
              key={color.value}
              onClick={() => onUpdate(element.id, { color: color.value })}
              className={cn(
                "w-5 h-5 rounded border transition-all hover:scale-105",
                element.color === color.value
                  ? "border-primary ring-1 ring-primary/30"
                  : "border-border",
              )}
              style={{ backgroundColor: color.value }}
            />
          ))}
        </div>
      )}

      {/* Size & Position in one row */}
      <div className="flex gap-2 items-center">
        <div className="flex items-center gap-1 flex-1">
          <span className="text-[9px] text-muted-foreground w-6">
            {t("control.size")}
          </span>
          <Slider
            value={[isText ? element.fontSize || 24 : element.width]}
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
                onUpdate(element.id, { width: val, height: newHeight });
              }
            }}
            className="flex-1"
          />
          <span className="text-[9px] font-mono w-8 text-right">
            {isText
              ? `${element.fontSize || 24}`
              : `${Math.round(element.width)}`}
          </span>
        </div>
        <div className="flex gap-1">
          <Input
            type="number"
            value={Math.round(element.x)}
            onChange={(e) =>
              onUpdate(element.id, { x: Number(e.target.value) })
            }
            className="h-5 w-10 text-[9px] px-1"
            title="X"
          />
          <Input
            type="number"
            value={Math.round(element.y)}
            onChange={(e) =>
              onUpdate(element.id, { y: Number(e.target.value) })
            }
            className="h-5 w-10 text-[9px] px-1"
            title="Y"
          />
          <Input
            type="number"
            value={element.rotation}
            onChange={(e) =>
              onUpdate(element.id, { rotation: Number(e.target.value) })
            }
            className="h-5 w-10 text-[9px] px-1"
            title={t("control.rotation")}
          />
        </div>
      </div>
    </div>
  );
}
