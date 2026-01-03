"use client";

import { ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MugPart {
    id: string;
    name: string;
}

interface StepNavigationProps {
    parts: MugPart[];
    currentPartId: string;
    onSelectPart: (partId: string) => void;
    onMenuClick: () => void;
    className?: string;
}

export function StepNavigation({
    parts,
    currentPartId,
    onSelectPart,
    onMenuClick,
    className,
}: StepNavigationProps) {
    const currentIndex = parts.findIndex((p) => p.id === currentPartId);
    const currentPart = parts[currentIndex];

    const goToPrevious = () => {
        if (currentIndex > 0) {
            onSelectPart(parts[currentIndex - 1].id);
        }
    };

    const goToNext = () => {
        if (currentIndex < parts.length - 1) {
            onSelectPart(parts[currentIndex + 1].id);
        }
    };

    return (
        <div
            className={cn(
                "flex items-center justify-between px-4 py-3 border-t border-border bg-background",
                className
            )}
        >
            {/* Left: Navigation arrows and step indicator */}
            <div className="flex items-center gap-4">
                <button
                    onClick={goToPrevious}
                    disabled={currentIndex === 0}
                    className="p-2 hover:bg-muted rounded-full transition-colors disabled:opacity-30"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{currentPart?.name}</span>
                    <span className="text-sm text-muted-foreground">
                        {currentIndex + 1}/{parts.length}
                    </span>
                </div>

                <button
                    onClick={goToNext}
                    disabled={currentIndex === parts.length - 1}
                    className="p-2 hover:bg-muted rounded-full transition-colors disabled:opacity-30"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {/* Center: Part tabs */}
            <div className="flex items-center gap-1 bg-muted rounded-full p-1">
                {parts.map((part) => (
                    <button
                        key={part.id}
                        onClick={() => onSelectPart(part.id)}
                        className={cn(
                            "px-4 py-1.5 text-sm font-medium rounded-full transition-colors",
                            currentPartId === part.id
                                ? "bg-background text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {part.name}
                    </button>
                ))}
            </div>

            {/* Right: Menu button */}
            <Button variant="ghost" size="sm" onClick={onMenuClick}>
                <Menu className="w-5 h-5 mr-2" />
                Menu
            </Button>
        </div>
    );
}
