# Galih Dian — Interactive 3D Portfolio

Interactive personal portfolio website showcasing projects, laboratory leadership, and organizational experiences in **Computer Engineering, Embedded Systems, IoT, AI, and Event Production**.

Live site: **[https://galihdian.pages.dev](https://galihdian.pages.dev)**

## Highlights

- **3D Interactive Showcase:** Physics-driven Orbit and Grid layouts with drag-to-throw, scroll-to-spin, and hover/focus transitions.
- **3D Scroll Ribbon Gallery:** Sticky scroll-animated 3D ribbon that unfolds into custom bento, grid, and row layouts per project.
- **About Me & Physics Lanyard:** Interactive, draggable ID card lanyard with gravity, wind sway, and scroll-linked SVG thread parallax.
- **Per-Page Audio & Video:** Background music and video documentation with smooth fade-out transitions, mute toggle, and volume slider.
- **Instant Search:** Keyboard-accessible search (`/` shortcut) across projects, experiences, organizations, and tags.
- **Lightweight & Optimized:** WebP cover assets, deduplicated variable fonts, and Cloudflare Pages deployment with Web Analytics.

## Project Structure

```text
├── index.html          # Main entry point, About Me overlay, and audio controls
├── css/
│   ├── base.css        # Theme variables, typography, and paper grain
│   ├── components.css  # Hero, search, detail panel, ribbon, and About Me styles
│   ├── fonts.css       # Inlined Inter & Inter Tight variable fonts
│   ├── responsive.css  # Mobile and tablet breakpoints
│   └── stage.css       # 3D book/object stage and shadow styles
├── js/
│   ├── data.js         # Portfolio entries, metadata, media, and copywriting
│   ├── state.js        # Shared state and URL/localStorage persistence
│   ├── books.js        # 3D card DOM builder and category filter chips
│   ├── physics.js      # Orbit/grid targets and spring physics loop
│   ├── shelf.js        # Contact dropdown ("Get in Touch")
│   ├── interactions.js # Detail panel, 3D ribbon, audio fade-out, and lanyard physics
│   ├── search.js       # Live search and keyboard navigation
│   └── main.js         # App initialization
└── image/              # Optimized WebP covers, project photos, videos, and audio
```

## Running Locally

No build step is required. Serve the root directory with any static HTTP server:

```bash
# Using Node.js
npx serve .

# Or using Python
python -m http.server 8080
```

Then open `http://localhost:8080` (or `3000` for `serve`) in your browser.

## Deployment

Hosted on **Cloudflare Pages** with automatic deployments on every push to `main`.

## Contact

- **GitHub:** [@GalihDianPK](https://github.com/GalihDianPK)
- **LinkedIn:** [Galih Dian](https://www.linkedin.com/in/galih-dian/)
