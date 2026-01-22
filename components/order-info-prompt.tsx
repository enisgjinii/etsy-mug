'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';
import type { OrderInfo } from '@/lib/types';

interface OrderInfoPromptProps {
  orderInfo: OrderInfo;
  onUpdate: (info: OrderInfo) => void;
  onDismiss: () => void;
}

export function OrderInfoPrompt({
  orderInfo,
  onUpdate,
  onDismiss,
}: OrderInfoPromptProps) {
  const [localInfo, setLocalInfo] = useState(orderInfo);

  const handleSave = () => {
    onUpdate(localInfo);
    onDismiss();
  };

  const isComplete =
    localInfo.customerName.trim() && localInfo.etsyOrderNumber.trim();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed bottom-20 right-4 bg-white dark:bg-gray-900 rounded-lg shadow-lg border p-3 max-w-xs w-full mx-4 z-40"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-xs">Order Info</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          className="h-4 w-4 p-0"
        >
          <X className="h-3 w-3" />
        </Button>
      </div>

      <div className="space-y-2">
        <Input
          value={localInfo.customerName}
          onChange={e =>
            setLocalInfo({ ...localInfo, customerName: e.target.value })
          }
          placeholder="Customer"
          className="h-6 text-xs"
        />
        <Input
          value={localInfo.etsyOrderNumber}
          onChange={e =>
            setLocalInfo({ ...localInfo, etsyOrderNumber: e.target.value })
          }
          placeholder="Order #"
          className="h-6 text-xs"
        />
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={onDismiss}
            className="flex-1 h-6 text-xs"
          >
            Skip
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!isComplete}
            className="flex-1 h-6 text-xs"
          >
            Save
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
