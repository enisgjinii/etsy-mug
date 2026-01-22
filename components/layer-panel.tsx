'use client';

import { Button } from '@/components/ui/button';
import {
  Type as TypeIcon,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DesignElement } from '@/lib/types';
import { useTranslation } from '@/components/language-provider';

interface LayerPanelProps {
  elements: DesignElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onMoveLayer: (id: string, direction: 'up' | 'down') => void;
  onDuplicateElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
  className?: string;
}

export function LayerPanel({
  elements,
  selectedElementId,
  onSelectElement,
  onMoveLayer,
  onDuplicateElement,
  onDeleteElement,
  className,
}: LayerPanelProps) {
  const { t } = useTranslation();

  if (elements.length === 0) {
    return (
      <div
        className={cn(
          'p-2 text-center text-muted-foreground text-xs',
          className
        )}
      >
        {t('control.noElements')}
      </div>
    );
  }

  return (
    <div className={cn('space-y-0.5', className)}>
      <div className="text-xs text-muted-foreground px-1 py-0.5">
        {elements.length}
      </div>

      {[...elements].reverse().map((element, reverseIndex) => {
        const actualIndex = elements.length - 1 - reverseIndex;
        const isSelected = element.id === selectedElementId;

        return (
          <div
            key={element.id}
            className={cn(
              'flex items-center gap-1.5 p-1.5 rounded cursor-pointer text-xs',
              isSelected
                ? 'bg-primary/10 border border-primary/20'
                : 'hover:bg-muted'
            )}
            onClick={() => onSelectElement(element.id)}
          >
            {element.type === 'text' ? (
              <TypeIcon className="h-3 w-3 text-blue-600 flex-shrink-0" />
            ) : (
              <ImageIcon className="h-3 w-3 text-green-600 flex-shrink-0" />
            )}

            <div className="flex-1 min-w-0 truncate">
              {element.type === 'text'
                ? element.text || t('control.type.text')
                : t('control.type.image')}
            </div>

            {isSelected && (
              <div className="flex gap-0.5">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0"
                  onClick={e => {
                    e.stopPropagation();
                    onMoveLayer(element.id, 'up');
                  }}
                  disabled={actualIndex === elements.length - 1}
                >
                  <ArrowUp className="h-2.5 w-2.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0"
                  onClick={e => {
                    e.stopPropagation();
                    onMoveLayer(element.id, 'down');
                  }}
                  disabled={actualIndex === 0}
                >
                  <ArrowDown className="h-2.5 w-2.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0"
                  onClick={e => {
                    e.stopPropagation();
                    onDuplicateElement(element.id);
                  }}
                >
                  <Copy className="h-2.5 w-2.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 text-destructive"
                  onClick={e => {
                    e.stopPropagation();
                    onDeleteElement(element.id);
                  }}
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
