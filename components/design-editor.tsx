"use client";

import type React from "react";

import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ImagePlus, Type, Palette, Trash2, Copy, Layers } from "lucide-react";
import type { DesignElement, MugColors } from "@/lib/types";
import { PRESET_COLORS } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/components/language-provider";

interface DesignEditorProps {
  elements: DesignElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onAddElement: (element: DesignElement) => void;
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void;
  onDeleteElement: (id: string) => void;
  onDuplicateElement: (id: string) => void;
  mugColors: MugColors;
  onUpdateMugColors: (colors: MugColors) => void;
}

export function DesignEditor({
  elements,
  selectedElementId,
  onSelectElement,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  mugColors,
  onUpdateMugColors,
}: DesignEditorProps) {
  const { t } = useTranslation();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showColorPicker, setShowColorPicker] = useState<
    keyof MugColors | null
  >(null);

  const handleImageUpload = useCallback(
    (e: React.ChangeChange<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Check file size (max 10MB)
      const maxSizeMB = 10;
      if (file.size > maxSizeMB * 1024 * 1024) {
        console.error(`File too large: ${file.size} bytes`);
        alert(`File is too large. Maximum size is ${maxSizeMB}MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const src = event.target?.result as string;
          const img = new Image();
          img.crossOrigin = "anonymous";
          
          img.onload = () => {
            const aspectRatio = img.width / img.height;
            const width = 60;
            const height = width / aspectRatio;

            const element: DesignElement = {
              id: crypto.randomUUID(),
              type: "image",
              x: 90,
              y: 30,
              width,
              height,
              rotation: 0,
              src,
              aspectRatio,
          };
          onAddElement(element);
            };
          
          img.onerror = () => {
            console.error("Failed to load image");
            alert("Failed to load image. Please try another file.");
          };
          
          img.src = src;
        } catch (error) {
          console.error("Image upload error:", error);
          alert("Error uploading image. Please try again.");
        }
      };
      
      reader.onerror = () => {
        console.error("FileReader error:", reader.error);
        alert("Error reading file. Please try again.");
      };
      
      reader.readAsDataURL(file);
      e.target.value = "";
    },
    [onAddElement],
  );

  const handleAddText = useCallback(() => {
    const element: DesignElement = {
      id: crypto.randomUUID(),
      type: "text",
      x: 90,
      y: 45,
      width: 60,
      height: 20,
      rotation: 0,
      text: "Your Text",
      fontFamily: "Geist, sans-serif",
      fontSize: 16,
      fontWeight: "normal",
      fontStyle: "normal",
      textAlign: "center",
      color: "#000000",
      lineHeight: 1.2,
      letterSpacing: 0,
    };
    onAddElement(element);
  }, [onAddElement]);

  const colorParts: { key: keyof MugColors; label: string }[] = [
    { key: "body", label: t("color.body") },
    { key: "rim", label: t("color.rim") },
    { key: "inner", label: t("color.inner") },
    { key: "handle", label: t("color.handle") },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Tool buttons */}
      <div className="p-3 border-b border-border bg-card flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1"
        >
          <ImagePlus className="w-4 h-4 mr-1" />
          {t("tool.addImage")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddText}
          className="flex-1 bg-transparent"
        >
          <Type className="w-4 h-4 mr-1" />
          {t("tool.addText")}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Mug Colors */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Palette className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {t("control.layerColors")}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {colorParts.map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    {label}
                  </Label>
                  <button
                    onClick={() =>
                      setShowColorPicker(showColorPicker === key ? null : key)
                    }
                    className="w-full h-8 rounded border border-border relative overflow-hidden"
                    style={{ backgroundColor: mugColors[key] }}
                  >
                    {mugColors[key] === "#FFFFFF" && (
                      <div className="absolute inset-0 bg-[linear-gradient(45deg,#ccc_25%,transparent_25%,transparent_75%,#ccc_75%)] bg-[length:8px_8px]" />
                    )}
                  </button>
                </div>
              ))}
            </div>

            {showColorPicker && (
              <div className="mt-2 p-2 bg-secondary rounded-lg">
                <div className="grid grid-cols-6 gap-1">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => {
                        onUpdateMugColors({
                          ...mugColors,
                          [showColorPicker]: color.value,
                        });
                        setShowColorPicker(null);
                      }}
                      className={cn(
                        "w-8 h-8 rounded border-2 transition-all",
                        mugColors[showColorPicker] === color.value
                          ? "border-accent scale-110"
                          : "border-transparent hover:border-muted-foreground/30",
                      )}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <Input
                    type="color"
                    value={mugColors[showColorPicker]}
                    onChange={(e) =>
                      onUpdateMugColors({
                        ...mugColors,
                        [showColorPicker]: e.target.value,
                      })
                    }
                    className="w-10 h-8 p-0 border-0"
                  />
                  <Input
                    type="text"
                    value={mugColors[showColorPicker]}
                    onChange={(e) =>
                      onUpdateMugColors({
                        ...mugColors,
                        [showColorPicker]: e.target.value,
                      })
                    }
                    className="flex-1 h-8 text-xs font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Elements List */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {t("control.designElements")}
              </span>
              <span className="text-xs text-muted-foreground ml-auto">
                {elements.length} items
              </span>
            </div>

            {elements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm border border-dashed rounded-lg bg-muted/30">
                <p>{t("control.noElements")}</p>
                <p className="text-xs mt-1">{t("control.addStart")}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {elements.map((element, index) => (
                  <div
                    key={element.id}
                    onClick={() => onSelectElement(element.id)}
                    className={cn(
                      "p-2 rounded-lg border transition-all cursor-pointer",
                      selectedElementId === element.id
                        ? "border-accent bg-accent/10"
                        : "border-border hover:border-muted-foreground/30 bg-card",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {element.type === "image" ? (
                          <div className="w-8 h-8 rounded bg-muted overflow-hidden">
                            {element.src && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={element.src || "/placeholder.svg"}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                            <Type className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-medium">
                            {element.type === "image"
                              ? `Image ${index + 1}`
                              : element.text || "Text"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {Math.round(element.width)} ×{" "}
                            {Math.round(element.height)} mm
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateElement(element.id);
                          }}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteElement(element.id);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
