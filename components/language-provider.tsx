'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'de';

type Translations = {
  [key in Language]: {
    [key: string]: string;
  };
};

const translations: Translations = {
  en: {
    // Bottom Dock
    'nav.text': 'Text',
    'nav.image': 'Image',
    'nav.more': 'More',
    'nav.reset': 'Reset Design',
    'nav.resetConfirm': 'Reset Design?',
    'nav.export': 'Export Design',
    'nav.viewLeft': 'View Left',
    'nav.viewRight': 'View Right',
    'nav.toggleLanguage': 'Toggle language',
    'nav.toggleTheme': 'Toggle theme',
    'nav.tools': 'Tools',
    'nav.3d': '3D View',
    'nav.layout': 'Layout',
    'nav.shapes': 'Shapes',
    'nav.grid': 'Grid',
    'nav.dieline': 'Dieline',
    'nav.view': 'View',
    'nav.viewAngle': 'View Angle',
    'nav.add': 'Add',
    'nav.settings': 'Settings',
    'nav.edit': 'Edit', // For the edit button

    // Tools
    'tool.addText': 'Add Text',
    'tool.addImage': 'Add Image',
    'tool.printLayout': 'Print Layout',
    'tool.orderInfo': 'Order Info',

    // Descriptions
    'desc.addText': 'Add custom text to your design',
    'desc.addImage': 'Upload or select an image',
    'desc.printLayout': 'View and export print layout',
    'desc.orderInfo': 'Enter customer and order details',

    // Controls
    'control.center': 'Center Horizontally',
    'control.centerV': 'Center Vertically',
    'control.font': 'Font',
    'control.color': 'Color',
    'control.align': 'Alignment',
    'control.style': 'Style',
    'control.size': 'Size',
    'control.layers': 'Layers',
    'control.bold': 'Bold',
    'control.italic': 'Italic',
    'control.left': 'Left',
    'control.centerText': 'Center',
    'control.right': 'Right',
    'control.bringForward': 'Bring Forward',
    'control.sendBackward': 'Send Backward',
    'control.duplicate': 'Duplicate',
    'control.delete': 'Delete',
    'control.layerColors': 'Mug Colors',
    'control.designElements': 'Design Elements',
    'control.noElements': 'No elements yet',
    'control.addStart': 'Add images or text to start designing',
    'control.dragRotate': 'Drag to rotate the mug',
    'control.useToolbar': 'Use the toolbar below to add your design',
    'control.scale': 'Scale',
    'control.rotation': 'Rotation',
    'control.type.text': 'Text',
    'control.type.image': 'Image',
    'control.text_content': 'Text Content',
    'control.enterText': 'Type your text here...',

    // Export Modal
    'export.title': 'Export Print Layout',
    'export.desc': 'Generate a high-resolution PNG',
    'export.customer': 'Customer:',
    'export.orderNumber': 'Order #:',
    'export.size': 'Size:',
    'export.close': 'Close',
    'export.download': 'Export PNG',
    'export.exporting': 'Exporting...',
    'export.downloaded': 'Downloaded!',
    'export.failed': 'Export Failed',

    // Drawer Title
    'drawer.title': 'Design Tools',

    // Color Parts
    'color.body': 'Body',
    'color.rim': 'Rim',
    'color.inner': 'Inner',
    'color.handle': 'Handle',

    // Order Form
    'order.title': 'Order Details',
    'order.required':
      'This information is optional and helps us match your design to your order.',
    'order.desc': 'Enter your details for easier order matching (Optional).',
    'order.customerName': 'Customer Name',
    'order.customerPlaceholder': 'e.g. John Doe',
    'order.etsyOrder': 'Etsy Order Number',
    'order.etsyPlaceholder': 'e.g. 123456789',
    'order.notes': 'Additional Notes',
    'order.notesPlaceholder': 'Any special instructions...',
    'order.save': 'Continue',
    'order.missing': 'Information Incomplete',
    'order.missingDesc':
      'You can still proceed, but providing these details helps us a lot!',
    'order.ready': 'Ready for Export',
    'order.fileNamed': 'Your file will be named:',

    // Layout
    'layout.preview': 'Print Layout Preview',
    'layout.grid': 'Show Grid',
    'layout.gridTexture': 'Show Grid on Mug',
    'layout.grid3D': 'Show 3D Floor Grid',
    'layout.gridOff': 'Grid Off',
    'layout.defaultText': 'Your Text',
    'layout.graphics': 'Graphics',
    'layout.shapes': 'Shapes',
    'layout.upload': 'Upload Image',
    'layout.controls':
      'Drag elements to reposition • Use corner handles to resize • Blue dashed line shows safe area (5mm margin)',
    'layout.dimensions':
      '{width} × {height} mm • {pxWidth} × {pxHeight} px @ 300 DPI',

    // Tips
    'tip.move3D':
      'Tip: You can move text and images directly on the 3D model by dragging them!',

    // Dieline
    'dieline.toggle': 'Toggle Dieline',
    'dieline.cutLine': 'Cut Line',
    'dieline.safeZone': 'Safe Zone',
    'dieline.bleedArea': 'Bleed Area',
    'dieline.handleZone': 'Handle Zone',

    // Export Options
    'export.options': 'Export Options',
    'export.production': 'Production',
    'export.proof': 'Proof with Dieline',
  },
  de: {
    // Bottom Dock
    'nav.text': 'Text',
    'nav.image': 'Bild',
    'nav.more': 'Mehr',
    'nav.reset': 'Design zurücksetzen',
    'nav.resetConfirm': 'Design zurücksetzen?',
    'nav.export': 'Design exportieren',
    'nav.viewLeft': 'Griff links',
    'nav.viewRight': 'Griff rechts',
    'nav.toggleLanguage': 'Sprache ändern',
    'nav.toggleTheme': 'Farbschema ändern',
    'nav.tools': 'Werkzeuge',
    'nav.3d': '3D Ansicht',
    'nav.layout': 'Layout',
    'nav.shapes': 'Formen',
    'nav.grid': 'Raster',
    'nav.dieline': 'Stanzlinie',
    'nav.view': 'Ansicht',
    'nav.viewAngle': 'Ansichtswinkel',
    'nav.add': 'Hinzufügen',
    'nav.settings': 'Einstellungen',
    'nav.edit': 'Bearbeiten',

    // Tools
    'tool.addText': 'Text hinzufügen',
    'tool.addImage': 'Bild hinzufügen',
    'tool.printLayout': 'Drucklayout',
    'tool.orderInfo': 'Bestellinfo',

    // Descriptions
    'desc.addText': 'Füge eigenen Text hinzu',
    'desc.addImage': 'Bild hochladen oder auswählen',
    'desc.printLayout': 'Drucklayout ansehen und exportieren',
    'desc.orderInfo': 'Kunden- und Bestelldetails eingeben',

    // Controls
    'control.center': 'Horizontal zentrieren',
    'control.centerV': 'Vertikal zentrieren',
    'control.font': 'Schriftart',
    'control.color': 'Farbe',
    'control.align': 'Ausrichtung',
    'control.style': 'Stil',
    'control.size': 'Größe',
    'control.layers': 'Ebenen',
    'control.bold': 'Fett',
    'control.italic': 'Kursiv',
    'control.left': 'Linksbündig',
    'control.centerText': 'Zentriert',
    'control.right': 'Rechts',
    'control.bringForward': 'Nach vorne',
    'control.sendBackward': 'Nach hinten',
    'control.duplicate': 'Duplizieren',
    'control.delete': 'Löschen',
    'control.layerColors': 'Tassenfarben',
    'control.designElements': 'Designelemente',
    'control.noElements': 'Noch keine Elemente',
    'control.addStart': 'Füge Bilder oder Text hinzu',
    'control.dragRotate': 'Ziehen zum Drehen der Tasse',
    'control.useToolbar': 'Nutze die Leiste unten zum Gestalten',
    'control.scale': 'Größe',
    'control.rotation': 'Drehung',
    'control.type.text': 'Text',
    'control.type.image': 'Bild',
    'control.text_content': 'Textinhalt',
    'control.enterText': 'Gib deinen Text hier ein...',

    // Export Modal
    'export.title': 'Drucklayout exportieren',
    'export.desc': 'Hochauflösendes PNG erstellen',
    'export.customer': 'Kunde:',
    'export.orderNumber': 'Bestell-Nr:',
    'export.size': 'Größe:',
    'export.close': 'Schließen',
    'export.download': 'PNG Exportieren',
    'export.exporting': 'Exportiert...',
    'export.downloaded': 'Heruntergeladen!',
    'export.failed': 'Fehlgeschlagen',

    // Drawer Title
    'drawer.title': 'Design-Tools',

    // Color Parts
    'color.body': 'Körper',
    'color.rim': 'Rand',
    'color.inner': 'Innen',
    'color.handle': 'Griff',

    // Order Form
    'order.title': 'Bestelldetails',
    'order.required':
      'Diese Angaben sind optional und helfen uns, dein Design deiner Bestellung zuzuordnen.',
    'order.desc': 'Gib deine Details zur einfacheren Zuordnung an (Optional).',
    'order.customerName': 'Kundenname',
    'order.customerPlaceholder': 'z.B. Max Mustermann',
    'order.etsyOrder': 'Etsy Bestellnummer',
    'order.etsyPlaceholder': 'z.B. 123456789',
    'order.notes': 'Zusätzliche Notizen',
    'order.notesPlaceholder': 'Spezielle Anweisungen...',
    'order.save': 'Weiter',
    'order.missing': 'Angaben unvollständig',
    'order.missingDesc':
      'Du kannst trotzdem fortfahren, aber diese Details helfen uns sehr!',
    'order.ready': 'Bereit zum Export',
    'order.fileNamed': 'Deine Datei wird benannt:',

    // Layout
    'layout.preview': 'Drucklayout-Vorschau',
    'layout.grid': 'Raster anzeigen',
    'layout.gridTexture': 'Raster auf Tasse',
    'layout.grid3D': '3D-Bodenraster anzeigen',
    'layout.gridOff': 'Raster aus',
    'layout.defaultText': 'Dein Text',
    'layout.graphics': 'Grafiken',
    'layout.shapes': 'Formen',
    'layout.upload': 'Bild hochladen',
    'layout.controls':
      'Elemente zum Verschieben ziehen • Eckpunkte zum Skalieren nutzen • Die blaue gestrichelte Linie zeigt den Sicherheitsbereich (5mm Rand)',
    'layout.dimensions':
      '{width} × {height} mm • {pxWidth} × {pxHeight} px @ 300 DPI',

    // Tips
    'tip.move3D':
      'Tipp: Du kannst Text und Bilder direkt auf dem 3D-Modell verschieben!',

    // Dieline
    'dieline.toggle': 'Stanzkontur anzeigen',
    'dieline.cutLine': 'Schnittlinie',
    'dieline.safeZone': 'Sicherheitszone',
    'dieline.bleedArea': 'Beschnittbereich',
    'dieline.handleZone': 'Griffbereich',

    // Export Options
    'export.options': 'Exportoptionen',
    'export.production': 'Produktion',
    'export.proof': 'Korrekturabzug',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  // Auto-detect location on mount
  useEffect(() => {
    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        const country = data.country_code; // e.g., "DE", "AT", "CH", "US"
        console.log('🌍 IP Location Detected:', data);
        console.log('🏳️ Country Code:', country);

        if (['DE', 'AT', 'CH'].includes(country)) {
          console.log('🇩🇪 Switching language to German (DE)');
          setLanguage('de');
        } else {
          console.log('🇬🇧 Keeping default language (EN)');
        }
      })
      .catch(err => {
        console.error('Failed to detect location:', err);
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
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}
