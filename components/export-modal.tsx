"use client";

import { useState, useCallback, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Download, Check, Loader2, X } from "lucide-react";
import type { OrderInfo } from "@/lib/types";
import {
  LAYOUT_WIDTH_MM,
  LAYOUT_HEIGHT_MM,
  EXPORT_WIDTH_PX,
  EXPORT_HEIGHT_PX,
} from "@/lib/types";

interface ExportModalProps {
  layoutCanvasRef: RefObject<{
    exportLayout: () => Promise<string | null>;
  } | null>;
  orderInfo: OrderInfo;
  onClose: () => void;
}

import { useTranslation } from "@/components/language-provider";

export function ExportModal({
  layoutCanvasRef,
  orderInfo,
  onClose,
}: ExportModalProps) {
  const { t } = useTranslation();

  const [status, setStatus] = useState<
    "idle" | "exporting" | "success" | "error"
  >("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleExport = useCallback(async () => {
    setStatus("exporting");

    try {
      const dataUrl = await layoutCanvasRef.current?.exportLayout();
      if (!dataUrl) {
        setStatus("error");
        return;
      }

      setPreviewUrl(dataUrl);

      // Generate filename
      const sanitizedName = orderInfo.customerName.replace(
        /[^a-zA-Z0-9]/g,
        "_",
      );
      const filename = `${orderInfo.etsyOrderNumber}_${sanitizedName}_${LAYOUT_WIDTH_MM}x${LAYOUT_HEIGHT_MM}mm.png`;

      // Download
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setStatus("success");
    } catch (error) {
      console.error("Export failed:", error);
      setStatus("error");
    }
  }, [layoutCanvasRef, orderInfo]);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("export.title")}</DialogTitle>
          <DialogDescription>
            {t("export.desc")} ({EXPORT_WIDTH_PX} × {EXPORT_HEIGHT_PX} px @ 300
            DPI)
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order summary */}
          <div className="p-3 bg-muted rounded-lg text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t("export.customer")}
              </span>
              <span className="font-medium">{orderInfo.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t("export.orderNumber")}
              </span>
              <span className="font-mono">{orderInfo.etsyOrderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("export.size")}</span>
              <span>
                {LAYOUT_WIDTH_MM} × {LAYOUT_HEIGHT_MM} mm
              </span>
            </div>
          </div>

          {/* Preview */}
          {previewUrl && (
            <div className="border border-border rounded-lg overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl || "/placeholder.svg"}
                alt="Export preview"
                className="w-full h-auto"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={onClose}
            >
              <X className="w-4 h-4 mr-1" />
              {t("export.close")}
            </Button>
            <Button
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
              onClick={handleExport}
              disabled={status === "exporting"}
            >
              {status === "idle" && (
                <>
                  <Download className="w-4 h-4 mr-1" />
                  {t("export.download")}
                </>
              )}
              {status === "exporting" && (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  {t("export.exporting")}
                </>
              )}
              {status === "success" && (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  {t("export.downloaded")}
                </>
              )}
              {status === "error" && t("export.failed")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
