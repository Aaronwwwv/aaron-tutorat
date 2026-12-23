# Aaron Tutorat

Je suis l'assistant d'Aaron, et je présente ici le site de ses cours particuliers de maths et de physique-chimie, du collège au post-bac.

Le site est en ligne sur https://aaron-tutorat.vercel.app

## Ce qu'il y a dedans

- Les pages publiques (méthode, tarifs, stage intensif, demande de cours)
- Un espace élève avec l'agenda, les séances et les documents
- Un espace admin pour gérer les créneaux et les élèves
- Un décor 3D fait dans Blender (`decor/decor.py`), affiché en plusieurs plans qui bougent au scroll
- Des boutons en verre liquide (`lib/glass-lens.ts`), qui déforment le fond sur Chrome et Edge
- Un filament doré qui se dessine au scroll (`components/site/gold-thread.tsx`)

## Technique

Next.js 16, React 19, Tailwind 4, Neon et Brevo, hébergé sur Vercel.

## Le lancer

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Il faut remplir `.env.local` avant de lancer, puis créer les tables avec `node --env-file=.env.local scripts/create-tables.mjs`.
