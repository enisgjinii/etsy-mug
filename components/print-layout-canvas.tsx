'use client';

import type React from 'react';
import {
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
  useEffect,
  useState,
} from 'react';
import {
  Stage,
  Layer,
  Image as KonvaImage,
  Text as KonvaText,
  Transformer,
  Rect,
  Group,
} from 'react-konva';
import useImage from 'use-image';
import type { DesignElement } from '@/lib/types';
import {
  LAYOUT_WIDTH_MM,
  LAYOUT_HEIGHT_MM,
  EXPORT_WIDTH_PX,
  EXPORT_HEIGHT_PX,
  BLEED_MM,
  SAFE_MARGIN_MM,
} from '@/lib/types';
import { useUVMap } from './use-uv-map';
import { useTranslation } from '@/components/language-provider';
import { DielineOverlay } from './dieline-overlay';

interface PrintLayoutCanvasProps {
  elements: DesignElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void;
  fixedScale?: number;
  onDragChange?: (isDragging: boolean) => void;
  showDieline?: boolean;
  onRequestTextEdit?: (id: string) => void;
}

export interface PrintLayoutCanvasRef {
  exportLayout: () => Promise<string | null>;
  exportDielineProof: () => Promise<string | null>;
}

// Separate component for URL images to handle loading
const URLImage = ({ src, ...props }: any) => {
  const [image] = useImage(src, 'anonymous');
  return <KonvaImage image={image} {...props} />;
};

export const PrintLayoutCanvas = forwardRef<
  PrintLayoutCanvasRef,
  PrintLayoutCanvasProps
>(
  (
    {
      elements,
      selectedElementId,
      onSelectElement,
      onUpdateElement,
      fixedScale,
      onDragChange,
      showDieline = false,
      onRequestTextEdit,
    },
    ref
  ) => {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<any>(null);
    const transformerRef = useRef<any>(null);
    const [scale, setScale] = useState(fixedScale || 1);
    const [isExporting, setIsExporting] = useState(false);
    const [isExportingDieline, setIsExportingDieline] = useState(false);

    // UV Map
    const uvCanvas = useUVMap(
      '/Mug 3D Model by Roabon.glb',
      LAYOUT_WIDTH_MM * 10, // Higher resolution for sharpness (10px per mm)
      LAYOUT_HEIGHT_MM * 10
    );

    // Calculate scale to fit container
    useEffect(() => {
      if (fixedScale) {
        setScale(fixedScale);
        return;
      }

      const updateScale = () => {
        if (containerRef.current) {
          const containerWidth = containerRef.current.clientWidth;
          const containerHeight = containerRef.current.clientHeight;
          // Use minimal padding so the preview can occupy as much space as possible
          const padding = 0;
          const widthScale = (containerWidth - padding) / LAYOUT_WIDTH_MM;
          const heightScale = (containerHeight - padding) / LAYOUT_HEIGHT_MM;
          const newScale = Math.min(widthScale, heightScale, 5);
          setScale(newScale);
        }
      };
      updateScale();
      window.addEventListener('resize', updateScale);
      return () => window.removeEventListener('resize', updateScale);
    }, [fixedScale]);

    // Update transformer selection
    useEffect(() => {
      if (selectedElementId && transformerRef.current) {
        const node = stageRef.current.findOne('#' + selectedElementId);
        if (node) {
          transformerRef.current.nodes([node]);
          transformerRef.current.getLayer().batchDraw();
        }
      } else if (transformerRef.current) {
        transformerRef.current.nodes([]);
        transformerRef.current.getLayer().batchDraw();
      }
    }, [selectedElementId, elements]);

    // Configure Transformer based on selected element type
    useEffect(() => {
      if (transformerRef.current && selectedElementId) {
        const element = elements.find(el => el.id === selectedElementId);
        if (element?.type === 'image') {
          transformerRef.current.setAttrs({
            keepRatio: true,
            enabledAnchors: [
              'top-left',
              'top-right',
              'bottom-left',
              'bottom-right',
            ],
          });
        } else {
          transformerRef.current.setAttrs({
            keepRatio: false,
            enabledAnchors: [
              'top-left',
              'top-center',
              'top-right',
              'middle-right',
              'bottom-right',
              'bottom-center',
              'bottom-left',
              'middle-left',
            ],
          });
        }
      }
    }, [selectedElementId, elements]);

    // Export function
    const exportLayout = useCallback(async (): Promise<string | null> => {
      if (!stageRef.current) return null;

      // 1. Enter export mode (hides guides/UV)
      setIsExporting(true);

      // Deselect before export to hide handles
      onSelectElement(null);

      // Wait for state update and re-render
      await new Promise(resolve => setTimeout(resolve, 100));

      try {
        const dataUrl = stageRef.current.toDataURL({
          pixelRatio: EXPORT_WIDTH_PX / (LAYOUT_WIDTH_MM * scale), // Adjust pixel ratio to match target export size based on current stage scale
          mimeType: 'image/png',
        });

        return dataUrl;
      } finally {
        // 2. Exit export mode
        setIsExporting(false);
      }
    }, [scale, onSelectElement]);

    // Export function WITH dieline guides (for proof)
    const exportDielineProof = useCallback(async (): Promise<string | null> => {
      if (!stageRef.current) return null;

      // 1. Enter dieline export mode
      setIsExportingDieline(true);
      onSelectElement(null);

      await new Promise(resolve => setTimeout(resolve, 100));

      try {
        // Adjust for bleed area padding in export
        const stageWidth = LAYOUT_WIDTH_MM + BLEED_MM * 2 + 30; // Extra space for rulers/marks
        const stageHeight = LAYOUT_HEIGHT_MM + BLEED_MM * 2 + 20;
        const pixelRatio = EXPORT_WIDTH_PX / (LAYOUT_WIDTH_MM * scale);

        const dataUrl = stageRef.current.toDataURL({
          pixelRatio,
          mimeType: 'image/png',
        });

        return dataUrl;
      } finally {
        setIsExportingDieline(false);
      }
    }, [scale, onSelectElement]);

    useImperativeHandle(ref, () => ({ exportLayout, exportDielineProof }));

    const handleStageClick = (e: any) => {
      if (e.target === e.target.getStage()) {
        onSelectElement(null);
      }
    };

    return (
      <div className="space-y-3 h-full flex flex-col">
        {!fixedScale && (
          <div className="flex items-center justify-between px-2">
            <div>
              <h3 className="text-sm font-medium">{t('layout.preview')}</h3>
              <p className="text-xs text-muted-foreground">
                240mm × 100mm printable area
              </p>
            </div>
          </div>
        )}

        <div
          ref={containerRef}
          className={
            fixedScale
              ? 'flex-1'
              : 'flex-1 bg-muted overflow-auto rounded border'
          }
        >
          <div
            className={
              fixedScale
                ? 'w-full h-full'
                : 'bg-white shadow-sm w-full h-full flex items-center justify-center'
            }
          >
            <Stage
              ref={stageRef}
              width={LAYOUT_WIDTH_MM * scale}
              height={LAYOUT_HEIGHT_MM * scale}
              scaleX={scale}
              scaleY={scale}
              onMouseDown={handleStageClick}
              onTouchStart={handleStageClick}
            >
              <Layer>
                {/* Background */}
                <Rect
                  width={LAYOUT_WIDTH_MM}
                  height={LAYOUT_HEIGHT_MM}
                  fill="white"
                />

                {/* Safe Area Guides - Show only when NOT exporting and NOT in dieline mode */}
                {!isExporting && !isExportingDieline && !showDieline && (
                  <>
                    {/* Outer print boundary - rectangular printable area */}
                    <Rect
                      x={0}
                      y={0}
                      width={LAYOUT_WIDTH_MM}
                      height={LAYOUT_HEIGHT_MM}
                      stroke="#ef4444"
                      strokeWidth={2}
                      listening={false}
                    />
                    {/* Inner safe zone */}
                    <Rect
                      x={SAFE_MARGIN_MM}
                      y={SAFE_MARGIN_MM}
                      width={LAYOUT_WIDTH_MM - SAFE_MARGIN_MM * 2}
                      height={LAYOUT_HEIGHT_MM - SAFE_MARGIN_MM * 2}
                      stroke="#93c5fd"
                      strokeWidth={1}
                      dash={[5, 5]}
                      listening={false}
                    />
                  </>
                )}

                {/* UV Map Overlay - Show only when NOT in dieline mode and NOT exporting */}
                {!isExporting &&
                  !isExportingDieline &&
                  !showDieline &&
                  uvCanvas && (
                    <KonvaImage
                      image={uvCanvas}
                      width={LAYOUT_WIDTH_MM}
                      height={LAYOUT_HEIGHT_MM}
                      opacity={0.5}
                      listening={false}
                    />
                  )}

                {/* Dieline Overlay - Show in dieline mode OR in dieline export */}
                {(showDieline || isExportingDieline) && !isExporting && (
                  <DielineOverlay scale={scale} />
                )}

                {/* Elements */}
                {elements.map(el => {
                  const commonProps = {
                    id: el.id,
                    x: el.x,
                    y: el.y,
                    width: el.width,
                    height: el.height,
                    rotation: el.rotation,
                    draggable: true,
                    onClick: () => onSelectElement(el.id),
                    onTap: () => onSelectElement(el.id),
                    onDragStart: () => onDragChange?.(true),
                    onDragEnd: (e: any) => {
                      onDragChange?.(false);
                      onUpdateElement(el.id, {
                        x: e.target.x(),
                        y: e.target.y(),
                      });
                    },
                    onTransformStart: () => onDragChange?.(true),
                    onTransformEnd: (e: any) => {
                      onDragChange?.(false);
                      const node = e.target;
                      const scaleX = node.scaleX();
                      const scaleY = node.scaleY();

                      // Reset scale and update width/height instead to keep consistent sizing model
                      node.scaleX(1);
                      node.scaleY(1);

                      let newWidth = Math.max(5, node.width() * scaleX);
                      let newHeight = Math.max(5, node.height() * scaleY);

                      // Force proportional scaling for images
                      if (el.type === 'image' && el.aspectRatio) {
                        const finalScale = Math.max(scaleX, scaleY); // Use maximum scale to avoid shrinking
                        newWidth = Math.max(
                          5,
                          (el.width || node.width()) * scaleX
                        );
                        newHeight = newWidth / el.aspectRatio;
                      }

                      onUpdateElement(el.id, {
                        x: node.x(),
                        y: node.y(),
                        width: newWidth,
                        height: newHeight,
                        rotation: node.rotation(),
                      });
                    },
                  };

                  if (el.type === 'text') {
                    return (
                      <KonvaText
                        key={el.id}
                        {...commonProps}
                        text={el.text}
                        fontSize={el.fontSize}
                        fontFamily={el.fontFamily}
                        fontStyle={el.fontStyle}
                        fill={el.color}
                        align={el.textAlign}
                        verticalAlign="middle"
                        onDblClick={() => {
                          onSelectElement(el.id);
                          onRequestTextEdit?.(el.id);
                        }}
                        onDblTap={() => {
                          onSelectElement(el.id);
                          onRequestTextEdit?.(el.id);
                        }}
                        // For text, width/height might need special handling if we want wrapping
                        // But typically simple text elements maintain their size or flow
                      />
                    );
                  } else if (el.type === 'image') {
                    return (
                      <URLImage key={el.id} {...commonProps} src={el.src} />
                    );
                  }
                  return null;
                })}

                <Transformer ref={transformerRef} />
              </Layer>
            </Stage>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center px-2">
          {t('layout.controls')} • Drag to move • Click to select
        </p>
      </div>
    );
  }
);

PrintLayoutCanvas.displayName = 'PrintLayoutCanvas';
