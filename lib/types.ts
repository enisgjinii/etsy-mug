export interface DesignElement {
  id: string;
  type: "image" | "text";
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  // Image specific
  src?: string;
  aspectRatio?: number;
  // Text specific
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: "left" | "center" | "right";
  color?: string;
  backgroundColor?: string;
  lineHeight?: number;
  letterSpacing?: number;
}

export interface MugColors {
  body: string;
  rim: string;
  inner: string;
  handle: string;
}

export interface OrderInfo {
  customerName: string;
  etsyOrderNumber: string;
  notes?: string;
}

export const PRESET_COLORS = [
  { name: "White", value: "#FFFFFF" },
  { name: "Black", value: "#1a1a1a" },
  { name: "Navy", value: "#1e3a5f" },
  { name: "Red", value: "#c41e3a" },
  { name: "Green", value: "#228b22" },
  { name: "Yellow", value: "#ffd700" },
  { name: "Orange", value: "#ff6b35" },
  { name: "Pink", value: "#ff69b4" },
  { name: "Purple", value: "#663399" },
  { name: "Teal", value: "#008b8b" },
  { name: "Brown", value: "#8b4513" },
  { name: "Gray", value: "#808080" },
];

export const FONT_OPTIONS = [
  { name: "Geist", value: "Geist, sans-serif" },
  { name: "Geist Mono", value: "Geist Mono, monospace" },
  { name: "Arial", value: "Arial, sans-serif" },
  { name: "Georgia", value: "Georgia, serif" },
  { name: "Times New Roman", value: "Times New Roman, serif" },
  { name: "Courier New", value: "Courier New, monospace" },
  { name: "Comic Sans MS", value: "Comic Sans MS, cursive" },
  { name: "Impact", value: "Impact, sans-serif" },
];

// Layout dimensions in mm (240x100mm)
export const LAYOUT_WIDTH_MM = 240;
export const LAYOUT_HEIGHT_MM = 100;

// Export resolution (300 DPI)
export const EXPORT_DPI = 300;
export const MM_TO_INCHES = 0.0393701;

export const EXPORT_WIDTH_PX = Math.round(
  LAYOUT_WIDTH_MM * MM_TO_INCHES * EXPORT_DPI,
);
export const EXPORT_HEIGHT_PX = Math.round(
  LAYOUT_HEIGHT_MM * MM_TO_INCHES * EXPORT_DPI,
);
