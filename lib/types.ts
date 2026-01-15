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

// Google Fonts List (100+ popular fonts)
export const FONT_OPTIONS = [
  // Sans Serif
  { name: "Geist", value: "Geist, sans-serif" }, // Default
  { name: "Roboto", value: "'Roboto', sans-serif" },
  { name: "Open Sans", value: "'Open Sans', sans-serif" },
  { name: "Montserrat", value: "'Montserrat', sans-serif" },
  { name: "Lato", value: "'Lato', sans-serif" },
  { name: "Poppins", value: "'Poppins', sans-serif" },
  { name: "Source Sans 3", value: "'Source Sans 3', sans-serif" },
  { name: "Inter", value: "'Inter', sans-serif" },
  { name: "Oswald", value: "'Oswald', sans-serif" },
  { name: "Roboto Condensed", value: "'Roboto Condensed', sans-serif" },
  { name: "Raleway", value: "'Raleway', sans-serif" },
  { name: "Nunito", value: "'Nunito', sans-serif" },
  { name: "Rubik", value: "'Rubik', sans-serif" },
  { name: "Work Sans", value: "'Work Sans', sans-serif" },
  { name: "Kanit", value: "'Kanit', sans-serif" },
  { name: "Fira Sans", value: "'Fira Sans', sans-serif" },
  { name: "Quicksand", value: "'Quicksand', sans-serif" },
  { name: "Barlow", value: "'Barlow', sans-serif" },
  { name: "Titillium Web", value: "'Titillium Web', sans-serif" },
  { name: "Mulish", value: "'Mulish', sans-serif" },
  { name: "PT Sans", value: "'PT Sans', sans-serif" },
  { name: "Ubuntu", value: "'Ubuntu', sans-serif" },
  { name: "Noto Sans", value: "'Noto Sans', sans-serif" },
  { name: "Prompt", value: "'Prompt', sans-serif" },
  { name: "Teko", value: "'Teko', sans-serif" },
  { name: "Hind", value: "'Hind', sans-serif" },
  { name: "Exo 2", value: "'Exo 2', sans-serif" },
  { name: "Heebo", value: "'Heebo', sans-serif" },
  { name: "Asap", value: "'Asap', sans-serif" },
  { name: "Oxygen", value: "'Oxygen', sans-serif" },
  { name: "Mukta", value: "'Mukta', sans-serif" },
  { name: "Cabin", value: "'Cabin', sans-serif" },
  { name: "Dosis", value: "'Dosis', sans-serif" },
  { name: "Anton", value: "'Anton', sans-serif" },
  { name: "Bitter", value: "'Bitter', sans-serif" },
  { name: "Libre Franklin", value: "'Libre Franklin', sans-serif" },
  { name: "Arimo", value: "'Arimo', sans-serif" },
  { name: "Josefin Sans", value: "'Josefin Sans', sans-serif" },
  { name: "Inconsolata", value: "'Inconsolata', monospace" },
  { name: "Maven Pro", value: "'Maven Pro', sans-serif" },
  { name: "Catamaran", value: "'Catamaran', sans-serif" },
  { name: "Cairo", value: "'Cairo', sans-serif" },
  { name: "Bebas Neue", value: "'Bebas Neue', sans-serif" },
  { name: "Signika", value: "'Signika', sans-serif" },
  { name: "Pathway Gothic One", value: "'Pathway Gothic One', sans-serif" },

  // Serif
  { name: "Roboto Slab", value: "'Roboto Slab', serif" },
  { name: "Merriweather", value: "'Merriweather', serif" },
  { name: "Playfair Display", value: "'Playfair Display', serif" },
  { name: "Lora", value: "'Lora', serif" },
  { name: "PT Serif", value: "'PT Serif', serif" },
  { name: "Noto Serif", value: "'Noto Serif', serif" },
  { name: "Libre Baskerville", value: "'Libre Baskerville', serif" },
  { name: "Arvo", value: "'Arvo', serif" },
  { name: "Slabo 27px", value: "'Slabo 27px', serif" },
  { name: "Josefin Slab", value: "'Josefin Slab', serif" },
  { name: "Crimson Text", value: "'Crimson Text', serif" },
  { name: "Abril Fatface", value: "'Abril Fatface', cursive" },
  { name: "Cinzel", value: "'Cinzel', serif" },
  { name: "Inria Serif", value: "'Inria Serif', serif" },
  { name: "Old Standard TT", value: "'Old Standard TT', serif" },
  { name: "DM Serif Display", value: "'DM Serif Display', serif" },
  { name: "Prata", value: "'Prata', serif" },
  { name: "Vollkorn", value: "'Vollkorn', serif" },
  { name: "Cormorant Garamond", value: "'Cormorant Garamond', serif" },
  { name: "Zilla Slab", value: "'Zilla Slab', serif" },
  { name: "Alfa Slab One", value: "'Alfa Slab One', cursive" },
  { name: "Bree Serif", value: "'Bree Serif', serif" },

  // Handwriting / Script
  { name: "Pacifico", value: "'Pacifico', cursive" },
  { name: "Dancing Script", value: "'Dancing Script', cursive" },
  { name: "Shadows Into Light", value: "'Shadows Into Light', cursive" },
  { name: "Indie Flower", value: "'Indie Flower', cursive" },
  { name: "Amatic SC", value: "'Amatic SC', cursive" },
  { name: "Caveat", value: "'Caveat', cursive" },
  { name: "Satisfy", value: "'Satisfy', cursive" },
  { name: "Great Vibes", value: "'Great Vibes', cursive" },
  { name: "Sacramento", value: "'Sacramento', cursive" },
  { name: "Permanent Marker", value: "'Permanent Marker', cursive" },
  { name: "Cookie", value: "'Cookie', cursive" },
  { name: "Gloria Hallelujah", value: "'Gloria Hallelujah', cursive" },
  { name: "Covered By Your Grace", value: "'Covered By Your Grace', cursive" },
  { name: "Kaushan Script", value: "'Kaushan Script', cursive" },
  { name: "Courgette", value: "'Courgette', cursive" },
  { name: "Damion", value: "'Damion', cursive" },
  { name: "Handlee", value: "'Handlee', cursive" },
  { name: "Patrick Hand", value: "'Patrick Hand', cursive" },
  { name: "Architects Daughter", value: "'Architects Daughter', cursive" },
  { name: "Yellowtail", value: "'Yellowtail', cursive" },
  { name: "Kalam", value: "'Kalam', cursive" },
  { name: "Marck Script", value: "'Marck Script', cursive" },
  { name: "Nothing You Could Do", value: "'Nothing You Could Do', cursive" },
  { name: "Mr Dafoe", value: "'Mr Dafoe', cursive" },
  { name: "Parisienne", value: "'Parisienne', cursive" },
  { name: "Pinyon Script", value: "'Pinyon Script', cursive" },
  { name: "Homemade Apple", value: "'Homemade Apple', cursive" },
  { name: "Cedarville Cursive", value: "'Cedarville Cursive', cursive" },
  { name: "Allura", value: "'Allura', cursive" },
  { name: "Alex Brush", value: "'Alex Brush', cursive" },
  { name: "Zeyada", value: "'Zeyada', cursive" },
  { name: "Kristi", value: "'Kristi', cursive" },
  { name: "Bad Script", value: "'Bad Script', cursive" },
  { name: "Reenie Beanie", value: "'Reenie Beanie', cursive" },
  { name: "Walter Turncoat", value: "'Walter Turncoat', cursive" },

  // Display / Other
  { name: "Lobster", value: "'Lobster', cursive" },
  { name: "Acme", value: "'Acme', sans-serif" },
  { name: "Fredoka One", value: "'Fredoka One', cursive" },
  { name: "Righteous", value: "'Righteous', cursive" },
  { name: "Comfortaa", value: "'Comfortaa', cursive" },
  { name: "Bangers", value: "'Bangers', cursive" },
  { name: "Luckiest Guy", value: "'Luckiest Guy', cursive" },
  { name: "Russo One", value: "'Russo One', sans-serif" },
  { name: "Press Start 2P", value: "'Press Start 2P', cursive" },
  { name: "Audiowide", value: "'Audiowide', cursive" },
  { name: "Monoton", value: "'Monoton', cursive" },
  { name: "Special Elite", value: "'Special Elite', cursive" },
  { name: "Tangerine", value: "'Tangerine', cursive" },
  { name: "Creepster", value: "'Creepster', cursive" },
  { name: "Carter One", value: "'Carter One', cursive" },
  { name: "Gruppo", value: "'Gruppo', cursive" },
  { name: "Unica One", value: "'Unica One', cursive" },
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

// Dieline measurements (in mm)
export const BLEED_MM = 3; // Standard 3mm bleed extension beyond cut line
export const SAFE_MARGIN_MM = 3; // Reduced safe zone margin to use more printable area (was 5mm)
export const HANDLE_ZONE_START_MM = 100; // Horizontal start of handle obstruction zone
export const HANDLE_ZONE_END_MM = 140; // Horizontal end of handle obstruction zone

// Dieline colors (enhanced for better visibility)
export const DIELINE_COLORS = {
  cutLine: "#FF1493", // Deep Pink - more visible cut/trim line
  safeZone: "#00C853", // Dark Green - better contrast safe area
  bleedArea: "#00ACC1", // Dark Cyan - more visible bleed extension
  handleZone: "rgba(244, 67, 54, 0.15)", // Enhanced red tint - handle obstruction
  registrationMark: "#212121", // Dark Gray - better visibility alignment marks
  ruler: "#424242", // Medium Gray - clearer dimension annotations
};
