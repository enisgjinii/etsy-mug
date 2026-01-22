# The Etsy Mug Configurator: A Complete Guide

Welcome! This guide is designed for two types of readers:

1.  **The User**: Someone who wants to design a mug.
2.  **The Curious Learner**: Someone who wants to understand *how* this app works without needing a degree in computer science.

---

## Part 1: User Manual (How to Design a Mug)

This configurator allows you to design a custom mug in 3D and export the print file.

### Getting Around

- **3D View (Left)**: This shows you what the final mug will look like.
    - **Rotate**: Click and drag on the mug.
    - **Zoom**: Scroll in and out.
- **2D Layout (Right)**: This is your workspace. Imagine unrolling the surface of the mug onto a flat table. What you place here appears on the 3D mug.

### Tools & Features

1.  **Add Text** 📝
    - Click the **"T"** button.
    - Type your text in the blue box.
    - Change fonts, colors, and curvature using the panel at the bottom.
2.  **Add Images** 🖼️
    - Click the **Image** icon.
    - Upload a logo or photo from your computer/phone.
    - **Tip**: You can upload multiple images!
3.  **Add Shapes** 🔷
    - Click the **Shapes** icon to add basic decorations like circles, stars, or hearts.

### Finishing Up

- **Exporting**: When you are happy with your design, click the **Export** button (usually top right or bottom bar). This saves a high-quality image that can be sent to a printer.

---

## Part 2: Under the Hood (For Non-Coders)

Ever wondered how a website allows you to "paint" on a 3D object? Here is the secret sauce expressed in plain English.

### The Technology Stack (The Building Blocks)

Think of building this app like building a house. You need different materials for different parts:

- **Next.js & React**: The *Frame and Structure*. This handles the "pages," the buttons you click, and the logic (like "if user clicks button, show this menu").
- **Three.js (@react-three/fiber)**: The *Hologram*. This is a special library that allows web browsers to draw 3D shapes (like our mug) and "texture" them (wrap images around them).
- **Tailwind CSS**: The *Paint*. This handles the colors, spacing, and styling of the website itself (the dark mode, the rounded corners, etc.).

### Key Files Explained

If you opened the code folder, here are the most important files that make the magic happen:

#### 1. `components/mug-designer.tsx` (The Brain)

This is the main controller. It acts like a traffic officer. It coordinates everything:

- It remembers every text and image you add.
- It tells the **2D Layout** to show your items.
- It takes a snapshot of the **2D Layout** and sends it to the **3D Viewer**.

#### 2. `components/print-layout-canvas.tsx` (The Artist)

This file controls the 2D workspace. It uses a tool called `Konva` (think of it as "Photoshop in the browser").

- When you drag an image, this file calculates the new X and Y coordinates.
- It draws the "Safe Zone" (the blue dashed line) to make sure your design doesn't get cut off.

#### 3. `components/mug-viewer.tsx` (The 3D Projector)

This file doesn't know about text or fonts; it only knows about 3D models.

- It loads a 3D model file (the mug shape).
- It takes the flat image from the **Artist** (above) and wraps it around the 3D cylinder.
- It handles the lighting and shadows to make it look realistic.

### How the "Magic" Works

1.  **You add text** in the 2D view.
2.  The code draws that text onto an invisible "canvas" in the browser's memory.
3.  Every time you change something, the code takes a **snapshot** of that canvas.
4.  This snapshot is instantly sent to the 3D mug model as a **Texture**.
5.  The 3D model updates its "skin" with the new image, creating the illusion that you are drawing directly on the mug!

---

## Glossary

- **Asset**: A file like an image, font, or icon.
- **Component**: A reusable building block of code (e.g., the "Button" code is written once and used everywhere).
- **Render**: The computer process of calculating and drawing the final image on the screen.
- **Repository (Repo)**: The folder where all the code lives (like this one!).
