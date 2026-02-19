# GleanAI - Conversational Data Workbench

## Architecture
Electron 40 + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui (new-york) + Zustand + electron-vite.

Two-panel layout: Chat panel (left, 420px) + Canvas panel (right, flex).

## Stack
- **Main process**: AgentService (spawns `claude` CLI via NDJSON protocol), FileService (Papa Parse for CSV/JSON)
- **Renderer**: React + Zustand single store (`appStore.ts`), hooks in `useAgent.ts`
- **Canvas**: Sandboxed iframe with `srcdoc`, Chart.js CDN, `window.DATA` injection

## Key Patterns
- IPC follows `channel:action` naming (e.g., `file:pick-and-parse`, `agent:start`)
- Events forwarded from main to renderer via `BrowserWindow.webContents.send()`
- Preload exposes typed `window.electron` API with cleanup-returning event listeners
- NDJSON stdout parsing with line buffering in `AgentService.handleStdout()`
- HTML extraction from Claude responses via regex in `extractHtml.ts`

## Commands
- `pnpm dev` — start dev server
- `pnpm build` — production build
- `pnpm typecheck` — TypeScript check
- `pnpm lint` — ESLint
- `pnpm format` — Prettier

## File Structure
```
src/main/           — Electron main process (services, IPC, types)
src/preload/        — Context bridge (window.electron API)
src/renderer/src/   — React app (components, hooks, store, lib, types)
```
