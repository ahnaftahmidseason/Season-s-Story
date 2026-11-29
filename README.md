# আমার গল্প (Amar Golpo) — Interactive Documentary & Graphic Novel

An interactive, scroll-driven 12-chapter WebGL & GSAP storytelling website featuring:
- **65,000-Dot WebGL Particle Portrait Intro (`ParticleHero`)**
- **12 Hand-Crafted Cinematic Chapters (2020–2026)** with custom Three.js galleries, GLSL shaders, fluid liquid-ink reveals, horizontal velocity-skew reels, and per-chapter morphing cursors
- **Scroll-to-Expand IMAX Finale Short-Film Theater** with `22.0s` sky-tilt title sync
- **360° Draggable & Zoomable Spatial Archive Museum Canvas** (37 artworks + 2 films + live mini-map radar)
- **Full-Bleed Rooftop Final Closing Sanctuary** with magnetic `↑ REPLAY`

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Publish to GitHub

1. Install **Git** (if not installed): https://git-scm.com/downloads
2. Create a new empty repository on GitHub (for example: `amar-golpo`, or `<your-username>.github.io` if you want direct GitHub Pages hosting).
3. Run these commands inside `f:\My Story`:

```bash
git init
git add .
git commit -m "Initial release: Amar Golpo interactive storytelling website"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
git push -u origin main
```

---

## Deploy Live (Free)

### Option A — Vercel (Recommended · 1-Click from GitHub)
1. Go to https://vercel.com and sign in with GitHub.
2. Click **Add New → Project** and select your GitHub repository.
3. Keep the default Next.js settings and click **Deploy** — your live URL works immediately with zero path issues!

### Option B — GitHub Pages (Included Workflow)
> Note: Because artworks use root paths (`/story/...`, `/videos/...`), name your repository **`<your-username>.github.io`** (or attach a custom domain) for direct GitHub Pages hosting.
1. Push your code to the `main` branch.
2. In your GitHub repo, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included `.github/workflows/deploy-pages.yml` workflow will automatically build `./out` and publish your site on every push.

---

## Adding Future Chapters (Chapter 13, 14, ...)
Edit [`src/data/futureChapters.ts`](src/data/futureChapters.ts) to add new chapters or milestones anytime without modifying layout code.
