# AGENTS.md

## Project Overview

Personal portfolio website built with React 19, TypeScript 6, and Vite 8.

## Commands

- `npm run dev` — Start dev server
- `npm run build` — Build for production (runs `tsc -b && vite build`)
- `npm run lint` — Run ESLint on the project
- `npm run preview` — Preview production build locally

## Build Order

Build requires TypeScript check to pass first: `tsc -b` runs before `vite build`.

## Architecture

- Single-page app with entry point at `src/main.tsx`
- Vite with `@vitejs/plugin-react` (uses Oxc)
- ESLint configured with react-hooks and react-refresh plugins
- TypeScript strict: `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`
- Uses `verbatimModuleSyntax` — imports must be type-annotated correctly

## Key Files

- `src/App.tsx` — Main application component
- `src/main.tsx` — Entry point, renders into `#root`
- `vite.config.ts` — Vite configuration
- `eslint.config.js` — ESLint flat config
- `tsconfig.app.json` — TypeScript config for app code
