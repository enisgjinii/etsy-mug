'use client';

import * as React from 'react';
import { X, Type, ImagePlus, Printer, FileText, Shapes } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface DesignDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddText: () => void;
  onAddImage: (src?: string) => void;
  onViewPrintLayout: () => void;
  onViewOrderInfo: () => void;
  defaultTab?: 'tools' | 'shapes';
}

import { useTranslation } from '@/components/language-provider';

// Pre-defined SVG shapes as Data URIs for print safety
const SHAPE_ASSETS = [
  {
    name: 'Heart',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>')}`,
  },
  {
    name: 'Star',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>')}`,
  },
  {
    name: 'Circle',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"/></svg>')}`,
  },
  {
    name: 'Triangle',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 22h20L12 2z"/></svg>')}`,
  },
  {
    name: 'Square',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18"/></svg>')}`,
  },
  {
    name: 'Smile',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>')}`,
  },
  {
    name: 'Paw',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 19c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM22 9c0-1.63-1.07-3.21-2.9-3.21-1.37 0-2.34.62-2.94 1.25l-.16.17-.16-.17c-.59-.62-1.56-1.25-2.93-1.25C11.07 5.79 10 7.37 10 9c0 4.09 5.8 7 6 7.09.2-.09 6-3 6-7.09zM8 10h-.01C7.99 10 3 12.3 3 15.5c0 1.96 1.59 3.5 3.54 3.5C8.42 19 10 17.54 10 15.65c0-.94-.38-1.85-1.07-2.52L8 12.18l.89-2.18zM5 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/></svg>')}`,
  },
  {
    name: 'Music',
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg viewBox="0 0 24 24" fill="black" xmlns="http://www.w3.org/2000/svg"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>')}`,
  },
];

export function DesignDrawer({
  isOpen,
  onClose,
  onAddText,
  onAddImage,
  onViewPrintLayout,
  onViewOrderInfo,
  defaultTab = 'tools',
}: DesignDrawerProps) {
  const { t } = useTranslation();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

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
          'fixed top-0 right-0 h-full w-[90vw] max-w-80 bg-background border-l border-border z-50 transform transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-lg font-semibold">{t('drawer.title')}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <Tabs defaultValue={defaultTab} className="flex-1 flex flex-col">
            <div className="px-4 pt-2">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="tools">{t('layout.graphics')}</TabsTrigger>
                <TabsTrigger value="shapes">{t('layout.shapes')}</TabsTrigger>
              </TabsList>
            </div>

            {/* Tools Tab */}
            <TabsContent value="tools" className="flex-1 p-4 space-y-2 mt-0">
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
                  <div className="font-medium">{t('tool.addText')}</div>
                  <div className="text-xs text-muted-foreground">
                    {t('desc.addText')}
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
                  <div className="font-medium">{t('tool.addImage')}</div>
                  <div className="text-xs text-muted-foreground">
                    {t('desc.addImage')}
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
                  <div className="font-medium">{t('tool.printLayout')}</div>
                  <div className="text-xs text-muted-foreground">
                    {t('desc.printLayout')}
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
                  <div className="font-medium">{t('tool.orderInfo')}</div>
                  <div className="text-xs text-muted-foreground">
                    {t('desc.orderInfo')}
                  </div>
                </div>
              </Button>
            </TabsContent>

            {/* Shapes Tab */}
            <TabsContent
              value="shapes"
              className="flex-1 p-4 mt-0 overflow-y-auto"
            >
              <div className="grid grid-cols-3 gap-3">
                {SHAPE_ASSETS.map(shape => (
                  <button
                    key={shape.name}
                    onClick={() => {
                      onAddImage(shape.src);
                      onClose();
                    }}
                    className="aspect-square flex flex-col items-center justify-center p-2 rounded-lg border border-border hover:bg-muted hover:border-primary/50 transition-all group"
                  >
                    <img
                      src={shape.src}
                      alt={shape.name}
                      className="w-8 h-8 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all dark:invert"
                    />
                    <span className="text-[10px] text-muted-foreground mt-2 font-medium">
                      {shape.name}
                    </span>
                  </button>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
