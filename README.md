# Gridify — CSS Grid Visualizer

An interactive, open-source web tool for designing and previewing CSS Grid layouts.

## Features
- Visual grid editor (rows, columns, gap, custom track sizes)
- Add/edit/remove grid items with live placement controls
- Real-time live preview
- Export standard CSS, HTML, and Tailwind CSS code
- 5 preset templates (Holy Grail, Card Grid, Magazine, Dashboard, Blank)
- Light / dark mode

## Tech Stack
- React 18 + Vite
- Plain inline styles (no Tailwind required at runtime)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build & Deploy

```bash
npm run build       # outputs to /dist
npm run preview     # preview production build
```

### Deploy to Netlify (one command)
```bash
npx netlify-cli deploy --prod --dir=dist
```

### Deploy to Vercel (one command)
```bash
npx vercel --prod
```

### Deploy to GitHub Pages
```bash
# Add to vite.config.js: base: '/gridify/'
npm run build
npx gh-pages -d dist
```

## License
MIT
