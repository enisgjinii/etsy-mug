"use client";

import { cn } from "@/lib/utils";
import type { DesignElement, OrderInfo } from "@/lib/types";

interface StatusBarProps {
  elements: DesignElement[];
  orderInfo: OrderInfo;
  selectedElementId: string | null;
  className?: string;
}

export function StatusBar({
  elements,
  orderInfo,
  selectedElementId,
  className,
}: StatusBarProps) {
  const hasElements = elements.length > 0;
  const hasOrderInfo = orderInfo.customerName.trim() && orderInfo.etsyOrderNumber.trim();
  const selectedElement = elements.find(el => el.id === selectedElementId);

  let message: string;
  let type: "info" | "success" | "warning";

  if (!hasElements) {
    message = "Add text or image to start";
    type = "info";
  } else if (selectedElement) {
    message = `Editing ${selectedElement.type} • Ctrl+Z undo, Ctrl+D duplicate`;
    type = "success";
  } else if (!hasOrderInfo) {
    message = "Add order info for faster export";
    type = "warning";
  } else {
    message = `${elements.length} element${elements.length === 1 ? '' : 's'} ready`;
    type = "success";
  }

  const colors = {
    info: "text-blue-700 bg-blue-50 dark:bg-blue-900/30",
    success: "text-green-700 bg-green-50 dark:bg-green-900/30",
    warning: "text-orange-700 bg-orange-50 dark:bg-orange-900/30",
  };

  return (
    <div className={cn(
      "px-3 py-1.5 rounded text-xs font-medium",
      colors[type],
      className
    )}>
      {message}
    </div>
  );
}