# Animated Weather Card

> A polished day/night weather card with animated sky palettes, drifting SVG-filtered clouds, canvas precipitation, and live unit switching.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Canvas 2D](https://img.shields.io/badge/Canvas_2D-1E293B?style=flat-square)

---

## Overview

A modern glassmorphic weather widget showcasing five curated city conditions across both Daytime and Nighttime themes. Smooth CSS `@property` sky gradients pair with fluffy turbulence-filtered clouds and real-time Canvas 2D rain, splashes, mist, snow, and branched lightning for an expressive, tactile forecast experience.

## Features

- **Five Weather Scenes** — Switch smoothly between `Sunny`/`Clear` (Mumbai), `Cloudy` (San Francisco), `Rain` (London), `Snow` (Zurich), and `Storm` (Miami) using the sliding segmented control.
- **Daytime & Nighttime Themes** — Always-visible `Light` / `Dark` mode toggle swaps between rotating sun rays with lens flares and a cratered moon with 70 twinkling stars and periodic shooting stars.
- **Global `°C` / `°F` Unit Conversion** — Updates the hero temperature with an eased count transition alongside high/low range, feels-like temperature, hourly forecast, and wind speed (`km/h` ↔ `mph`).
- **Canvas 2D Weather Effects** — Renders wind-angled rain with glass-panel splashes and ripples, drifting mist wisps, swaying snow particles, and branched lightning bolts with ambient cloud glow and flash overlay.
- **Fluffy Clouds & Glass Forecast Panel** — Uses an SVG `feTurbulence`/`feDisplacementMap` filter for layered drifting clouds above a frosted panel displaying humidity, wind, feels-like, UV index, visibility, pressure, and a 5-slot hourly forecast.
- **Reduced Motion Support** — Respects `prefers-reduced-motion` by pausing continuous animations, lightning, and particle loops.

## Controls & Interactions

| Input / Control | Action |
| :--- | :--- |
| `Light` / `Dark` switcher | Switches between Daytime and Nighttime themes, palettes, and sun/moon scenes |
| `°C` / `°F` switcher | Converts all temperatures and wind speeds globally between metric and imperial |
| `Sunny`/`Clear`, `Cloudy`, `Rain`, `Snow`, `Storm` tabs | Transitions sky colors, clouds, canvas effects, city data, and hourly forecast |

## Project Structure

```text
animated-weather-card/
├── index.html   # Top toolbar, SVG icon sprite & cloud filter, and card <template>
├── style.css    # @property color transitions, sky/cloud layers, glass panel, and themes
├── script.js    # Weather datasets, unit/theme toggles, and Canvas 2D particle engine
└── README.md    # Project documentation
```

## Getting Started

No build step or package installation required.

1. **Open directly**: Open `index.html` in any modern browser.
2. **Local server** (optional, from this folder):
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000`.

## Tech Stack

- **HTML5** — `<template id="card-template">`, inline SVG icon sprite and `feTurbulence` displacement filter, `<canvas class="fx">`, and Google Fonts (`Inter`, `Plus Jakarta Sans`)
- **CSS3** — `@property` animatable color tokens, CSS custom properties, glassmorphism (`backdrop-filter`), `mix-blend-mode`, inline SVG grain texture, keyframes, and `prefers-reduced-motion`
- **JavaScript (ES6+)** — Canvas 2D API (rain, snow, mist, ripples, splashes, lightning), `ResizeObserver`, and delta-timed `requestAnimationFrame` interpolation
