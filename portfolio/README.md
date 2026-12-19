# Sainath Reddy — 3D Portfolio
React + Vite, React Three Fiber, drei, postprocessing, Framer Motion, Lenis, Tailwind.

## Run locally
    npm install
    npm run dev        # http://localhost:5173
    npm run build && npm run preview

## Before deploying
- Put your resume at `public/resume.pdf`.
- Optional contact backend: copy `.env.example` to `.env`, set `VITE_FORM_ENDPOINT` (e.g. a Formspree endpoint). Without it the form opens the visitor's mail app.

## Deploy to Vercel
    npm i -g vercel && vercel        # framework: Vite, build: npm run build, output: dist
Or push to GitHub and import the repo at vercel.com/new (also set VITE_FORM_ENDPOINT there if used).

## Performance
Quality auto-drops (particles, pixel ratio, bloom) when FPS falls. `prefers-reduced-motion` or no WebGL2 gives a static fallback.
