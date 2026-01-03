"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "de";

type Translations = {
  [key in Language]: {
    [key: string]: string;
  };
};

const translations: Translations = {
  en: {
    // Bottom Dock
    "nav.text": "Text",
    "nav.image": "Image",
    "nav.more": "More",
    "nav.reset": "Reset Design",
    "nav.resetConfirm": "Reset Design?",
    "nav.export": "Export Design",
    "nav.toggleLanguage": "Toggle language",
    "nav.toggleTheme": "Toggle theme",

    // Tools
    "tool.addText": "Add Text",
    "tool.addImage": "Add Image",
    "tool.printLayout": "Print Layout",
    "tool.orderInfo": "Order Info",

    // Descriptions
    "desc.addText": "Add custom text to your design",
    "desc.addImage": "Upload or select an image",
    "desc.printLayout": "View and export print layout",
    "desc.orderInfo": "Enter customer and order details",

    // Controls
    "control.center": "Center Horizontally",
    "control.bringForward": "Bring Forward",
    "control.sendBackward": "Send Backward",
    "control.duplicate": "Duplicate",
    "control.delete": "Delete",
    "control.layerColors": "Mug Colors",
    "control.designElements": "Design Elements",
    "control.noElements": "No elements yet",
    "control.addStart": "Add images or text to start designing",
    "control.dragRotate": "Drag to rotate the mug",
    "control.useToolbar": "Use the toolbar below to add your design",
    "control.scale": "Scale",
    "control.rotation": "Rotation",
    "control.type.text": "Text",
    "control.type.image": "Image",

    // Export Modal
    "export.title": "Export Print Layout",
    "export.desc": "Generate a high-resolution PNG",
    "export.customer": "Customer:",
    "export.orderNumber": "Order #:",
    "export.size": "Size:",
    "export.close": "Close",
    "export.download": "Export PNG",
    "export.exporting": "Exporting...",
    "export.downloaded": "Downloaded!",
    "export.failed": "Export Failed",

    // Drawer Title
    "drawer.title": "Design Tools",

    // Color Parts
    "color.body": "Body",
    "color.rim": "Rim",
    "color.inner": "Inner",
    "color.handle": "Handle",

    // Order Form
    "order.title": "Order Information",
    "order.desc":
      "Required fields for export. This data will be included in the filename.",
    "order.customerName": "Customer Name",
    "order.customerPlaceholder": "Enter customer name",
    "order.etsyOrder": "Etsy Order Number",
    "order.etsyPlaceholder": "e.g., 1234567890",
    "order.notes": "Notes (Optional)",
    "order.notesPlaceholder": "Any additional notes for this order...",
    "order.missing": "Required fields missing",
    "order.missingDesc":
      "Please fill in the customer name and Etsy order number before exporting.",
    "order.ready": "Ready to export",
    "order.fileNamed": "File will be named:",
    "order.save": "Save",
    "order.required": "Required before downloading your design",

    // Layout
    "layout.preview": "Print Layout Preview",
    "layout.defaultText": "Your Text",
    "layout.controls":
      "Drag elements to reposition • Use corner handles to resize • Blue dashed line shows safe area (5mm margin)",
    "layout.dimensions":
      "{width} × {height} mm • {pxWidth} × {pxHeight} px @ 300 DPI",

    // Tips
    "tip.move3D": "Tip: You can move text and images directly on the 3D model by dragging them!",
  },
  de: {
    // Bottom Dock
    "nav.text": "Text",
    "nav.image": "Bild",
    "nav.more": "Mehr",
    "nav.reset": "Design zurücksetzen",
    "nav.resetConfirm": "Design zurücksetzen?",
    "nav.export": "Design exportieren",
    "nav.toggleLanguage": "Sprache ändern",
    "nav.toggleTheme": "Farbschema ändern",

    // Tools
    "tool.addText": "Text hinzufügen",
    "tool.addImage": "Bild hinzufügen",
    "tool.printLayout": "Drucklayout",
    "tool.orderInfo": "Bestellinfo",

    // Descriptions
    "desc.addText": "Füge eigenen Text hinzu",
    "desc.addImage": "Bild hochladen oder auswählen",
    "desc.printLayout": "Drucklayout ansehen und exportieren",
    "desc.orderInfo": "Kunden- und Bestelldetails eingeben",

    // Controls
    "control.center": "Horizontal zentrieren",
    "control.bringForward": "Nach vorne",
    "control.sendBackward": "Nach hinten",
    "control.duplicate": "Duplizieren",
    "control.delete": "Löschen",
    "control.layerColors": "Tassenfarben",
    "control.designElements": "Designelemente",
    "control.noElements": "Noch keine Elemente",
    "control.addStart": "Füge Bilder oder Text hinzu",
    "control.dragRotate": "Ziehen zum Drehen der Tasse",
    "control.useToolbar": "Nutze die Leiste unten zum Gestalten",
    "control.scale": "Größe",
    "control.rotation": "Drehung",
    "control.type.text": "Text",
    "control.type.image": "Bild",

    // Export Modal
    "export.title": "Drucklayout exportieren",
    "export.desc": "Hochauflösendes PNG erstellen",
    "export.customer": "Kunde:",
    "export.orderNumber": "Bestell-Nr:",
    "export.size": "Größe:",
    "export.close": "Schließen",
    "export.download": "PNG Exportieren",
    "export.exporting": "Exportiert...",
    "export.downloaded": "Heruntergeladen!",
    "export.failed": "Fehlgeschlagen",

    // Drawer Title
    "drawer.title": "Design-Tools",

    // Color Parts
    "color.body": "Körper",
    "color.rim": "Rand",
    "color.inner": "Innen",
    "color.handle": "Griff",

    // Order Form
    "order.title": "Bestellinformationen",
    "order.desc":
      "Pflichtfelder für Export. Diese Daten werden im Dateinamen enthalten sein.",
    "order.customerName": "Kundenname",
    "order.customerPlaceholder": "Kundenname eingeben",
    "order.etsyOrder": "Etsy Bestellnummer",
    "order.etsyPlaceholder": "z.B. 1234567890",
    "order.notes": "Notizen (Optional)",
    "order.notesPlaceholder": "Zusätzliche Notizen für diese Bestellung...",
    "order.missing": "Pflichtfelder fehlen",
    "order.missingDesc":
      "Bitte füllen Sie Kundenname und Etsy-Bestellnummer vor dem Export aus.",
    "order.ready": "Bereit zum Export",
    "order.fileNamed": "Datei wird benannt:",
    "order.save": "Speichern",
    "order.required": "Erforderlich vor dem Herunterladen",

    // Layout
    "layout.preview": "Drucklayout-Vorschau",
    "layout.defaultText": "Dein Text",
    "layout.controls":
      "Elemente zum Verschieben ziehen • Eckpunkte zum Skalieren nutzen • Die blaue gestrichelte Linie zeigt den Sicherheitsbereich (5mm Rand)",
    "layout.dimensions":
      "{width} × {height} mm • {pxWidth} × {pxHeight} px @ 300 DPI",

    // Tips
    "tip.move3D": "Tipp: Du kannst Text und Bilder direkt auf dem 3D-Modell verschieben!",
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  // Auto-detect location on mount
  useEffect(() => {
    fetch("https://ipapi.co/json/")
      .then((res) => res.json())
      .then((data) => {
        const country = data.country_code; // e.g., "DE", "AT", "CH", "US"
        console.log("🌍 IP Location Detected:", data);
        console.log("🏳️ Country Code:", country);

        if (["DE", "AT", "CH"].includes(country)) {
          console.log("🇩🇪 Switching language to German (DE)");
          setLanguage("de");
        } else {
          console.log("🇬🇧 Keeping default language (EN)");
        }
      })
      .catch((err) => {
        console.error("Failed to detect location:", err);
        // Fallback is already "en"
      });
  }, []);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return context;
}
