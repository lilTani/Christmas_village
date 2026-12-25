# ✦ 🎄 Starlight Alpine Christmas Village ✨

![Three.js](https://img.shields.io/badge/Three.js-0.170.0-000000?style=flat-square&logo=threedotjs)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=000)
![Node.js](https://img.shields.io/badge/Dev%20Server-Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=fff)
![Vercel](https://img.shields.io/badge/Hosted%20on-Vercel-000000?style=flat-square&logo=vercel)

An interactive 3D Christmas village wonderland built with **Three.js** and vanilla ES modules. Explore a snowy alpine village complete with an animated opening build sequence, clickable carnival rides, 10 curated camera viewpoints, customizable winter atmospheres, dynamic lighting patterns, and a built-in holiday soundtrack. ❄️🎅

**🌐 Live Demo:** [https://christmasvillage-christmasvillage.vercel.app/](https://christmasvillage-christmasvillage.vercel.app/)

---

## 📑 Table of Contents

- [✨ Features](#-features)
- [🎡 Interactive Attractions](#-interactive-attractions)
- [🎥 Camera Viewpoints](#-camera-viewpoints)
- [🎛️ Village Controls](#️-village-controls)
- [🛠️ Tech Stack](#️-tech-stack)
- [📁 Project Structure](#-project-structure)
- [🚀 Getting Started](#-getting-started)
- [☁️ Deployment](#️-deployment)
- [🌐 Browser Requirements](#-browser-requirements)

---

## ✨ Features

- 🎬 **Animated Opening Build Sequence:** Watch the alpine village assemble stage by stage with a live status label and progress bar. Start the Christmas music right from the intro overlay, skip directly to the finished scene, or replay the build animation anytime via the **Replay Build** button.
- 🖱️ **Direct 3D Interaction:** Click on rides and landmarks directly in the 3D viewport to open a contextual **Ride Card** with custom controls for each attraction.
- 🌌 **Real-Time Atmosphere & Lighting:** Switch between four sky/lighting moods and four animated light patterns without reloading the scene.
- 🎵 **Built-In Holiday Soundtrack:** Play, pause, skip tracks, and adjust volume from the controls drawer, or toggle music quickly from the top bar with an animated equalizer indicator.
- ⚡ **Zero-Build Architecture:** Three.js (`v0.170.0`) is loaded via a native browser `importmap` from jsDelivr—no bundler, transpiler, or `npm install` required.
- 🪟 **Responsive Glassmorphic UI:** Dark winter glass overlays styled with `Cinzel` and `Plus Jakarta Sans`, adapting cleanly across desktop and mobile viewports.

---

## 🎡 Interactive Attractions

Click directly on any of these attractions in the 3D scene to inspect and operate them through the contextual **Ride Card**:

- 🎠 **Grand Carousel**
- 🎡 **Ferris Wheel**
- 🎢 **Swing Ride**
- ☕ **Teacups**
- 🎄 **Christmas Tree**
- 🚂 **Train**
- 🎅 **Santa**

---

## 🎥 Camera Viewpoints

Use the bottom **Camera Dock** to smoothly transition between 10 viewpoints across the village:

| Viewpoint | Focus |
| :--- | :--- |
| 🏔️ **Overview** | Full panoramic view of the Starlight Alpine Village |
| 🎄 **Tree** | Close-up of the centerpiece Christmas tree |
| 🛍️ **Market** | Festive holiday market stalls |
| 🎠 **Carousel** | Grand Carousel ride |
| 🎡 **Ferris Wheel** | Illuminated Ferris Wheel |
| 🎢 **Swing Ride** | Alpine Swing Ride |
| ☕ **Teacups** | Spinning Teacups attraction |
| 🚂 **Train** | Village holiday train |
| 🎅 **Santa** | Santa's sleigh and appearance |
| ⛸️ **Skating** | Frozen skating pond |

---

## 🎛️ Village Controls

Open the collapsible **Controls** panel (`⚙`) in the top-right corner to customize the scene in real time:

| Control | Options / Range | Default |
| :--- | :--- | :--- |
| 🌌 **Atmosphere** | Twilight, Midnight, Aurora, Golden | `Twilight` |
| 💡 **Light Pattern** | Twinkle, Wave, Chase, Steady | `Twinkle` |
| ❄️ **Snowfall** | `0%` – `100%` | `65%` |
| ⏩ **Global Ride Speed** | `0×` – `2.5×` | `1.0×` |
| 🎵 **Christmas Soundtrack** | Previous, Play/Pause, Next + Volume (`0%` – `100%`) | `55%` (Jingle Bells) |
| ✨ **Glow & Bloom** | Toggle On / Off | `On` |
| 🪐 **Gentle Orbit** | Toggle Auto-Orbit On / Off | `Off` |

---

## 🛠️ Tech Stack

- 🧊 **3D Rendering:** [Three.js v0.170.0](https://threejs.org/) (`three` & `three/addons/` via jsDelivr CDN import map)
- 🎨 **Frontend:** HTML5, CSS3 (custom properties, backdrop blur, responsive media queries), Vanilla JavaScript (ES Modules)
- 🔤 **Typography:** Google Fonts (`Cinzel` & `Plus Jakarta Sans`)
- 🟢 **Local Development Server:** Zero-dependency Node.js HTTP server (`server.mjs`)
- ▲ **Deployment:** [Vercel](https://vercel.com/)

---

## 📁 Project Structure

```text
├── index.html      # Entry point, Three.js import map, HUD, camera dock, and controls drawer
├── styles.css      # Glassmorphic theme, intro overlay, ride card, equalizer animation, responsive styles
├── server.mjs      # Zero-dependency Node.js static file server (MIME handling & path traversal guard)
└── src/
    └── main.js     # Three.js scene graph, opening assembly, ride interactions, lighting, and audio
