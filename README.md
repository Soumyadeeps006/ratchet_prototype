# Ratchet & Clank - 3D Web Prototype

![Ratchet Prototype](https://upload.wikimedia.org/wikipedia/en/3/36/Ratchet_%26_Clank_logo.png)

This is a web-based 3D prototype inspired by the classic **Ratchet & Clank** games. Built entirely with [Three.js](https://threejs.org/), this prototype runs directly in your browser without requiring any plugins. It is highly optimized for both desktop and mobile platforms with adaptive touch controls.

## ✨ Features

* **3D Environment & Procedural Models:** Custom-built procedural 3D models for the character, OmniWrench, and environmental props (crates, platforms) using Three.js built-in primitives.
* **Third-Person Camera System:** A smooth follow-camera that smoothly trails the player character.
* **Responsive Controls:** 
  * **Desktop:** Keyboard controls (W, A, S, D, Space, F)
  * **Mobile:** Virtual joystick movement (via [Nipple.js](https://yoannmoinet.github.io/nipplejs/)) and on-screen multi-touch buttons.
* **Game Physics:** Custom-written delta-time based physics for jumping, gravity, platform collisions, and ground detection.
* **Interactive Combat:** Smash destructible crates using the signature wrench attack with hit-detection algorithms.
* **Dynamic Lighting:** Real-time shadows and Hemisphere lighting simulating natural outdoor environments.

## 🚀 Quick Start

### Play on Desktop
1. Clone or download the repository.
2. Open the `index.html` file in any modern web browser.
3. Use your keyboard:
   * **Movement:** `W`, `A`, `S`, `D`
   * **Jump:** `Spacebar`
   * **Attack:** `F`

### Play on Mobile (Touch Controls)
To test the virtual joystick and touch buttons, host the files on a local web server:

1. Ensure you have Node.js installed.
2. Run the following command in the project directory:
   ```bash
   npx serve .
   ```
3. Open the displayed local network IP address (e.g., `http://192.168.1.x:3000`) on your smartphone's browser.

## 🏗 Architecture & Codebase

* `index.html` - The main entry point loading the canvas, UI overlays, and scripts.
* `style.css` - Styles for the mobile touch UI buttons and joystick zone.
* `main.js` - Bootstraps the Three.js scene, renderer, lighting, environment, and animation loop.
* `player.js` - Contains the `Player` class logic: physics, movement, attacks, procedural 3D model construction, and hit-detection.
* `controls.js` - Manages the unified input system, interpreting both keyboard and touch joystick/button events into movement vectors.
* `camera.js` - Handles the logic for the third-person follow camera.

## 🛠 Planned Roadmap
* Load external `.glb` models instead of procedural shapes.
* Add enemy AI and projectiles.
* Add collectible "bolts" that spawn when crates are destroyed.
* Implement camera rotation via touch swipe/mouse drag.

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
