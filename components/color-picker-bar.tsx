"use client";

import { cn } from "@/lib/utils";

interface ColorPickerBarProps {
    colors: string[];
    selectedColor: string;
    onSelectColor: (color: string) => void;
    className?: string;
}

export function ColorPickerBar({
    colors,
    selectedColor,
    onSelectColor,
    className,
}: ColorPickerBarProps) {
    return (
        <div
            className={cn(
                "flex items-center gap-2 overflow-x-auto py-4 px-4 justify-center",
                className
            )}
        >
            {colors.map((color) => (
                <button
                    key={color}
                    onClick={() => onSelectColor(color)}
                    className={cn(
                        "w-8 h-8 rounded-full shrink-0 transition-all duration-200",
                        selectedColor === color
                            ? "ring-2 ring-offset-2 ring-foreground scale-110"
                            : "hover:scale-105"
                    )}
                    style={{ backgroundColor: color }}
                    title={color}
                />
            ))}
        </div>
    );
}
