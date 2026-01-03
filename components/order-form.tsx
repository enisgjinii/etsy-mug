"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { User, Package, FileText, AlertCircle } from "lucide-react";
import type { OrderInfo } from "@/lib/types";

interface OrderFormProps {
  orderInfo: OrderInfo;
  onUpdate: (info: OrderInfo) => void;
}

import { useTranslation } from "@/components/language-provider";

export function OrderForm({ orderInfo, onUpdate }: OrderFormProps) {
  const { t } = useTranslation();
  const isComplete =
    orderInfo.customerName.trim() && orderInfo.etsyOrderNumber.trim();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="w-4 h-4" />
            {t("order.title")}
          </CardTitle>
          <CardDescription>
            {t("order.desc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName" className="flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-muted-foreground" />
              {t("order.customerName")}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="customerName"
              value={orderInfo.customerName}
              onChange={(e) =>
                onUpdate({ ...orderInfo, customerName: e.target.value })
              }
              placeholder={t("order.customerPlaceholder")}
              className={
                !orderInfo.customerName.trim() ? "border-destructive/50" : ""
              }
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="etsyOrderNumber"
              className="flex items-center gap-2"
            >
              <Package className="w-3.5 h-3.5 text-muted-foreground" />
              {t("order.etsyOrder")}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="etsyOrderNumber"
              value={orderInfo.etsyOrderNumber}
              onChange={(e) =>
                onUpdate({ ...orderInfo, etsyOrderNumber: e.target.value })
              }
              placeholder={t("order.etsyPlaceholder")}
              className={
                !orderInfo.etsyOrderNumber.trim() ? "border-destructive/50" : ""
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-muted-foreground" />
              {t("order.notes")}
            </Label>
            <Textarea
              id="notes"
              value={orderInfo.notes || ""}
              onChange={(e) =>
                onUpdate({ ...orderInfo, notes: e.target.value })
              }
              placeholder={t("order.notesPlaceholder")}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {!isComplete && (
        <div className="flex items-start gap-2 p-3 bg-destructive/10 text-destructive rounded-lg">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium">{t("order.missing")}</p>
            <p className="text-xs opacity-80">
              {t("order.missingDesc")}
            </p>
          </div>
        </div>
      )}

      {isComplete && (
        <div className="p-3 bg-accent/10 text-accent-foreground rounded-lg">
          <p className="text-sm font-medium">{t("order.ready")}</p>
          <p className="text-xs opacity-80 mt-1">
            {t("order.fileNamed")}{" "}
            <span className="font-mono">
              {orderInfo.etsyOrderNumber}_
              {orderInfo.customerName.replace(/\s+/g, "_")}_240x100mm.png
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
