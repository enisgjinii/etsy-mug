# 3D Mug Configurator

A powerful, interactive web application that allows users to design custom mugs in 3D and export print-ready files.

![3D Configurator Preview](./public/preview.png)

> **[📖 Read the Complete User & Code Guide (GUIDE.md)](./GUIDE.md)**

## Features

- **Interactive 3D Preview**: Rotate, zoom, and inspect the mug from any angle.
- **Real-time 2D Editing**: Design on a flat canvas and see changes instantly mapped to the 3D model.
- **Rich Customization**:
  - Add and style text (fonts, colors, curvature).
  - Upload custom images and logos.
  - Add preset shapes.
- **Mobile Friendly**: optimized layout for both desktop and mobile devices.
- **Print-Ready Export**: Generates high-resolution output files for production.

## Tech Stack

This project is built with modern web technologies:

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **3D Engine**: [Three.js](https://threejs.org/) & [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- **2D Canvas**: [Konva](https://konvajs.org/) & [React Konva](https://konvajs.org/docs/react/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) & [Lucide Icons](https://lucide.dev/)

## Getting Started

### Prerequisites

- Node.js 18+ installed on your machine.

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd etsy-mug-1
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- `app/`: Next.js app router pages.
- `components/`: React components (UI, 3D viewer, 2D canvas).
- `public/`: Static assets (images, 3D models).
- `lib/`: Utility functions and types.

## Learn More

For a deep dive into how to use the app and how the code works, check out the **[GUIDE.md](./GUIDE.md)**.

---

## Author & maintainer

**Enis Gjini** — Full-Stack Engineer & founder of [ANEN Builds](https://anenbuilds.com)  
Kosovo · Available worldwide

I build software for products that don't fit into templates — real-time 3D configurators, custom commerce platforms, business software and AI-powered tools — from the first interface to the infrastructure behind it.

**3D Mug Configurator** is part of my project portfolio. It is built with Next.js, React, Three.js, Tailwind, TypeScript. See [AUTHOR.md](AUTHOR.md) for my full profile.

[GitHub](https://github.com/enisgjinii) · [Portfolio](https://enis-gjini.framer.website/) · [ANEN Builds](https://anenbuilds.com) · [LinkedIn](https://linkedin.com/in/enisgjinii) · [hello@enis.dev](mailto:hello@enis.dev)
