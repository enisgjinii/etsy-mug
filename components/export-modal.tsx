'use client';

import { useState, useCallback, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Download, Check, Loader2, X, FileText, Printer } from 'lucide-react';
import type { OrderInfo } from '@/lib/types';
import {
  LAYOUT_WIDTH_MM,
  LAYOUT_HEIGHT_MM,
  EXPORT_WIDTH_PX,
  EXPORT_HEIGHT_PX,
} from '@/lib/types';
import { useTranslation } from '@/components/language-provider';

interface ExportModalProps {
  layoutCanvasRef: RefObject<{
    exportLayout: () => Promise<string | null>;
    exportDielineProof: () => Promise<string | null>;
  } | null>;
  orderInfo: OrderInfo;
  onClose: () => void;
}

type ExportStatus = 'idle' | 'exporting' | 'success' | 'error';
type ExportType = 'production' | 'proof';

export function ExportModal({
  layoutCanvasRef,
  orderInfo,
  onClose,
}: ExportModalProps) {
  const { t } = useTranslation();

  const [productionStatus, setProductionStatus] =
    useState<ExportStatus>('idle');
  const [proofStatus, setProofStatus] = useState<ExportStatus>('idle');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [activePreview, setActivePreview] = useState<ExportType>('production');

  const handleExport = useCallback(
    async (type: ExportType) => {
      const setStatus =
        type === 'production' ? setProductionStatus : setProofStatus;
      setStatus('exporting');

      try {
        const exportFn =
          type === 'production'
            ? layoutCanvasRef.current?.exportLayout
            : layoutCanvasRef.current?.exportDielineProof;

        const dataUrl = await exportFn?.();
        if (!dataUrl) {
          setStatus('error');
          return;
        }

        setPreviewUrl(dataUrl);
        setActivePreview(type);

        // Generate filename
        const sanitizedName = orderInfo.customerName.replace(
          /[^a-zA-Z0-9]/g,
          '_'
        );
        const suffix = type === 'production' ? 'PRODUCTION' : 'PROOF';
        const filename = `${orderInfo.etsyOrderNumber}_${sanitizedName}_${suffix}_${LAYOUT_WIDTH_MM}x${LAYOUT_HEIGHT_MM}mm.png`;

        // Download
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setStatus('success');
      } catch (error) {
        console.error('Export failed:', error);
        setStatus('error');
      }
    },
    [layoutCanvasRef, orderInfo]
  );

  const getButtonContent = (status: ExportStatus, type: ExportType) => {
    const icon = type === 'production' ? Printer : FileText;
    const Icon = icon;
    const label =
      type === 'production'
        ? t('export.production') || 'Production'
        : t('export.proof') || 'Proof with Dieline';

    switch (status) {
      case 'idle':
        return (
          <>
            <Icon className="w-4 h-4 mr-1.5" />
            {label}
          </>
        );
      case 'exporting':
        return (
          <>
            <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            {t('export.exporting')}
          </>
        );
      case 'success':
        return (
          <>
            <Check className="w-4 h-4 mr-1.5" />
            {t('export.downloaded')}
          </>
        );
      case 'error':
        return t('export.failed');
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('export.title')}</DialogTitle>
          <DialogDescription>
            {t('export.desc')} ({EXPORT_WIDTH_PX} × {EXPORT_HEIGHT_PX} px @ 300
            DPI)
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order summary */}
          <div className="p-3 bg-muted rounded-lg text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t('export.customer')}
              </span>
              <span className="font-medium">{orderInfo.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t('export.orderNumber')}
              </span>
              <span className="font-mono">{orderInfo.etsyOrderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('export.size')}</span>
              <span>
                {LAYOUT_WIDTH_MM} × {LAYOUT_HEIGHT_MM} mm
              </span>
            </div>
          </div>

          {/* Preview */}
          {previewUrl && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">
                  {activePreview === 'production'
                    ? 'Production Preview'
                    : 'Proof with Dieline'}
                </span>
              </div>
              <div className="border border-border rounded-lg overflow-hidden bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Export preview"
                  className="w-full h-auto"
                />
              </div>
            </div>
          )}

          {/* Export Options */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">
              {t('export.options') || 'Export Options'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {/* Production Export */}
              <Button
                variant="outline"
                className="flex-1 h-auto py-3 flex-col items-center gap-1"
                onClick={() => handleExport('production')}
                disabled={
                  productionStatus === 'exporting' ||
                  proofStatus === 'exporting'
                }
              >
                <div className="flex items-center">
                  {getButtonContent(productionStatus, 'production')}
                </div>
                <span className="text-[10px] text-muted-foreground">
                  Clean, no guides
                </span>
              </Button>

              {/* Proof Export with Dieline */}
              <Button
                variant="outline"
                className="flex-1 h-auto py-3 flex-col items-center gap-1 border-dashed"
                onClick={() => handleExport('proof')}
                disabled={
                  productionStatus === 'exporting' ||
                  proofStatus === 'exporting'
                }
              >
                <div className="flex items-center">
                  {getButtonContent(proofStatus, 'proof')}
                </div>
                <span className="text-[10px] text-muted-foreground">
                  With dieline guides
                </span>
              </Button>
            </div>
          </div>

          {/* Close */}
          <Button variant="ghost" className="w-full" onClick={onClose}>
            <X className="w-4 h-4 mr-1" />
            {t('export.close')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
