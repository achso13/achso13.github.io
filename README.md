# Achmad Solehuddin — Portfolio v4.2

Strict 1-screen (`100dvh`) spatial 3D Fullstack Developer portfolio built for [achso.my.id](https://achso.my.id). Navigate across **Home, About, Experience, Projects, and Contact** via the menu bar (or keys `1–5`) while the procedural **HD Industrial Server Monolith** animates between states.

## Tech Stack

- **UI & Build**: React 18, Vite 6, TypeScript, Tailwind CSS 3, Lucide Icons
- **3D Scene**: Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`, `@react-three/postprocessing` (Bloom, AGX ToneMapping)
- **Data Layer**: Modular JSON files under `src/data/` typed via `src/types/portfolio.ts`
- **Testing & Lint**: Vitest, React Testing Library, ESLint 9
- **Deployment**: Vercel (`vercel.json`, auto-deploy from `main`, custom domain `achso.my.id` configured in Vercel Dashboard)

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Updating Portfolio Content

All personal data, skills, experience, education, and project entries live in modular JSON files:

- `src/data/profile.json` — bio, contact links, CV URL, and hero metrics
- `src/data/skills.json` — 4 architecture layers synced with the 3D core nodes
- `src/data/experience.json` — career timeline and modal highlights
- `src/data/education.json` — academic & bootcamp entries
- `src/data/projects.json` — showcase projects (supports optional `image` field)

Static assets (latest CV PDF, avatar, logo, and favicon) are stored inside `public/`.
