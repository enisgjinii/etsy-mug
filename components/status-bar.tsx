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
  const selectedElement = elements.find(el => el.id === selectedElementId);

  let message: string;
  let type: "info" | "success" | "warning";

  if (!hasElements) {
    message = "Add element";
    type = "info";
  } else if (selectedElement) {
    message = `${selectedElement.type} selected`;
    type = "success";
  } else {
    message = `${elements.length} element${elements.length === 1 ? '' : 's'}`;
    type = "success";
  }

  const colors = {
    info: "text-blue-700 bg-blue-50 dark:bg-blue-900/30",
    success: "text-green-700 bg-green-50 dark:bg-green-900/30",
    warning: "text-orange-700 bg-orange-50 dark:bg-orange-900/30",
  };

  return (
    <div className={cn(
      "px-2 py-1 rounded text-xs",
      colors[type],
      className
    )}>
      {message}
    </div>
  );
}