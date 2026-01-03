"use client";

import { X, Type, ImagePlus, Printer, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DesignDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onAddText: () => void;
    onAddImage: () => void;
    onViewPrintLayout: () => void;
    onViewOrderInfo: () => void;
}

export function DesignDrawer({
    isOpen,
    onClose,
    onAddText,
    onAddImage,
    onViewPrintLayout,
    onViewOrderInfo,
}: DesignDrawerProps) {
    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Drawer */}
            <div
                className={cn(
                    "fixed top-0 right-0 h-full w-80 bg-background border-l border-border z-50 transform transition-transform duration-300 ease-in-out",
                    isOpen ? "translate-x-0" : "translate-x-full"
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-border">
                        <h2 className="text-lg font-semibold">Design Tools</h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-muted rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4 space-y-2">
                        <Button
                            variant="ghost"
                            className="w-full justify-start gap-3 h-14 text-left"
                            onClick={() => {
                                onAddText();
                                onClose();
                            }}
                        >
                            <Type className="w-5 h-5" />
                            <div>
                                <div className="font-medium">Add Text</div>
                                <div className="text-xs text-muted-foreground">
                                    Add custom text to your design
                                </div>
                            </div>
                        </Button>

                        <Button
                            variant="ghost"
                            className="w-full justify-start gap-3 h-14 text-left"
                            onClick={() => {
                                onAddImage();
                                onClose();
                            }}
                        >
                            <ImagePlus className="w-5 h-5" />
                            <div>
                                <div className="font-medium">Add Image</div>
                                <div className="text-xs text-muted-foreground">
                                    Upload or select an image
                                </div>
                            </div>
                        </Button>

                        <div className="border-t border-border my-4" />

                        <Button
                            variant="ghost"
                            className="w-full justify-start gap-3 h-14 text-left"
                            onClick={() => {
                                onViewPrintLayout();
                                onClose();
                            }}
                        >
                            <Printer className="w-5 h-5" />
                            <div>
                                <div className="font-medium">Print Layout</div>
                                <div className="text-xs text-muted-foreground">
                                    View and export print layout
                                </div>
                            </div>
                        </Button>

                        <Button
                            variant="ghost"
                            className="w-full justify-start gap-3 h-14 text-left"
                            onClick={() => {
                                onViewOrderInfo();
                                onClose();
                            }}
                        >
                            <FileText className="w-5 h-5" />
                            <div>
                                <div className="font-medium">Order Info</div>
                                <div className="text-xs text-muted-foreground">
                                    Enter customer and order details
                                </div>
                            </div>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
