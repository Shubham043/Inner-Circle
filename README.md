# 3D Kinetic Odyssey — Scroll-Driven Storytelling

An interactive, premium scroll-driven 3D storytelling web application. It integrates a fixed React Three Fiber (R3F) canvas context with a rich, interactive HTML overlay layout, creating a seamless narrative experience.

## 🚀 Tech Stack

* **Frontend Framework**: React 19 + TypeScript + Vite (for lightning-fast HMR and building)
* **3D Rendering Layer**: Three.js & `@react-three/fiber` (R3F)
* **3D Utility Suite**: `@react-three/drei`
* **Styling**: Vanilla CSS Modules (to maintain complete control over custom scroll properties and layouts)

---

## 💻 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   git clone https://github.com/Shubham043/Inner-Circle.git
   cd Inner-Circle
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running Locally

To run the development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser.

### Building for Production

To create a production-optimized build:
```bash
npm run build
```
The output will be generated inside the `dist/` directory.

---

## 🛠️ Architecture & Scroll Animations

* **Fixed Background Canvas**: The main character scene (Page 1) is rendered inside a globally fixed Canvas. Its horizontal position, scale, and skeletal walking animation are bound directly to the window's global scroll progress.
* **Inline Manifesto Canvas**: The bicycle scene (Page 2) uses a localized inline canvas. Scroll inputs inside the text container are mapped to the rotational velocities of the wheels and pedals.
* **Performance Optimization**: A custom scroll listener throttles scroll state updates using `requestAnimationFrame`, avoiding main-thread lagging and ensuring stable 60 FPS transitions.
* **Procedural 3D Fallbacks**: Both scenes feature beautiful procedural 3D models (using standard Three.js meshes and materials) that act as instant fallbacks if external `.fbx`/`.glb` assets fail to load.

---

## ⚖️ Design Tradeoffs & Technical Decisions

1. **Lightweight Custom Scroll vs. Animation Library (GSAP/ScrollTrigger)**:
   Instead of importing heavy animation libraries (like GSAP ScrollTrigger or Framer Motion), scroll progress mapping was built using a native, performant scroll listener with `requestAnimationFrame`. This minimized package bundle sizes while delivering responsive visual feedback.
2. **Procedural Geometry vs. Custom 3D Models**:
   To prevent blank scenes during asset-loading delays or load errors, complex models (like the cyberpunk robot and the bicycle structure) were built procedurally using basic meshes, cylinders, and toruses. This ensures the app is highly functional and looks premium instantly, even on slower network connections.
3. **Pure CSS Modules vs. Utility Frameworks (Tailwind)**:
   Vanilla CSS modules were used to achieve the exact layouts required for desktop and mobile (especially locking `100vh` heights and adjusting flex order/heights to prevent canvas clipping) without dealing with Tailwind's class verbosity or configurations.
