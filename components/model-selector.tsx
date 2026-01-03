"use client";

import * as React from "react";
import { Box } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const MUG_MODELS = [
    { name: "Default Roabon", url: "/Mug 3D Model by Roabon.glb" },
    { name: "Plain Mug 1", url: "/Plain Mug.glb" },
    { name: "Plain Mug 2", url: "/Plain Mug 2.glb" },
    { name: "Cup Style", url: "/Cup (1).glb" },
];

interface ModelSelectorProps {
    currentModel: string;
    onSelectModel: (url: string) => void;
}

export function ModelSelector({ currentModel, onSelectModel }: ModelSelectorProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" title="Select 3D Model">
                    <Box className="h-[1.2rem] w-[1.2rem]" />
                    <span className="sr-only">Select Model</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {MUG_MODELS.map((model) => (
                    <DropdownMenuItem
                        key={model.url}
                        onClick={() => onSelectModel(model.url)}
                        className={currentModel === model.url ? "bg-accent" : ""}
                    >
                        {model.name}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
