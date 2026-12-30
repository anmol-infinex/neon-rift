# Neon Rift

[Play the browser game](https://neon-rift-anmol.vercel.app/) · [Download the generated GLB](https://neon-rift-anmol.vercel.app/vortex.glb)

![Garage](shots/menu.jpg)

Choose a car, start the engine and explore a 4 km × 4 km city. Press T to start a ten-gate time trial. Drive north for the first gate, then turn west toward the harbor. Your best finish time stays in this browser.

| Keys | Action |
|---|---|
| W A S D or arrows | Accelerate, steer, brake and reverse |
| Space / Shift | Handbrake / boost |
| C | Chase, hood, cockpit or wide view |
| T / M | Start or cancel trial / toggle map |
| H / F | Headlight beam / weather and reflection effects |
| R / Esc | Reset to spawn / pause or resume |

## Vortex X1

The Python generator exports 8,760 triangles with separate pivots for four wheels and the steering wheel. Phantom GT, Raijin R7 and Apex V12 are chassis variants with changed dimensions, paint, tuning and optional trim or spoiler.

Front | Rear
---|---
![Front](shots/front.jpg) | ![Rear](shots/rear.jpg)
Side | Driver
![Side](shots/side.jpg) | ![Cockpit](shots/driver.jpg)

## City

The street grid uses 160 m blocks. Nearby blocks regenerate deterministically around the player. Twelve facade patterns share instanced geometry. The harbor has amber windows, water, falls and bridge spans. Downtown uses tall pink and blue towers. Eclipse Heights uses greener lighting, more trees and lower buildings. Streets are flat throughout.

Map | Midnight Harbor
---|---
![Map](shots/map.jpg) | ![Harbor](shots/harbor.jpg)
Neon Downtown | Eclipse Heights
![Downtown](shots/street.jpg) | ![Heights](shots/heights.jpg)

## Graphics comparison

Basic · 60 FPS | Wet · 60 FPS
---|---
![Basic](shots/basic.jpg) | ![Wet](shots/street.jpg)

These are short stationary readings at 1152 × 648 in headless Chrome on an NVIDIA GeForce RTX 3050 A Laptop GPU. Both modes reached the observed 60 FPS ceiling. Frame rates vary with hardware, resolution and movement. Normal play automatically reduces render resolution when frame rates fall. Press F to compare the effects. The wet shader samples a reduced-resolution mirrored scene with noise distortion. Light halos and the soft contact shadow use procedural gradients. High-speed blur is a screen filter.

## Local build

Use Node.js with npm, Python 3 and a POSIX shell such as Git Bash or WSL.

```sh
npm install
npm run build
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080 in a WebGL-capable browser. The build packages Three.js r158 and its license. The scene, textures, sounds and car are generated from code. The driving simulation uses 120 fixed steps per simulated second and simplified tire slip, collisions and lane traffic.

For Blender 4.x, run `blender -b -P model.py` from the project root to generate a separate scene and Blender GLB. The standard Python export is the tested game path. Blender execution has not been verified.

Use `?shot=street` or `?shot=street&basic` for the comparison view and `?shot=front`, `?shot=rear`, `?shot=side` or `?shot=driver` for inspection.
