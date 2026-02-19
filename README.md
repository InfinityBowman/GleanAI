# GleanAI

A desktop app for non-technical users to load local data files (CSV/JSON), chat with Claude, and get dynamic visualizations — all without writing code.

```
┌─────────────────────────────────────────┐
│               GleanAI                   │
│  ┌────────────┐  ┌───────────────────┐  │
│  │ Chat Panel │  │  Canvas Panel     │  │
│  │            │  │  ┌─────────────┐  │  │
│  │ [FileBar]  │  │  │ sandboxed   │  │  │
│  │ [Messages] │  │  │ iframe      │  │  │
│  │ [Input]    │  │  │ (Chart.js)  │  │  │
│  │            │  │  └─────────────┘  │  │
│  │            │  │  [Code Drawer]    │  │
│  └────────────┘  └───────────────────┘  │
└─────────────────────────────────────────┘
```

## How It Works

1. **Load a file** — Click "Load File" to pick a CSV, TSV, or JSON file from your machine
2. **Ask a question** — Type something like "show me a bar chart of revenue by region"
3. **See the result** — Claude generates HTML/JS that renders live in the canvas panel
4. **Iterate** — Ask follow-up questions to refine, restyle, or change the visualization

Claude Code CLI runs as a child process using the NDJSON streaming protocol. Your data stays local — it's injected into a sandboxed iframe as `window.DATA` and never leaves your machine.

## Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) 9+
- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated (`claude` available on PATH)

## Getting Started

```bash
# Install dependencies
pnpm install

# Start the dev server
pnpm dev
```

The app will open an Electron window with the two-panel layout.

## Sample Data

The `samples/` directory includes test files to get started:

- **`sales.csv`** — Product sales across regions (24 rows, 6 columns: date, product, region, units_sold, revenue, cost)
- **`weather.csv`** — Monthly weather for 4 US cities (24 rows, 6 columns: city, month, avg_temp_f, precipitation_in, sunny_days, humidity_pct)

### Example prompts to try

With `sales.csv` loaded:

- "Show me a summary table of total revenue and profit by product"
- "Now show that as a bar chart"
- "Add a line chart showing monthly revenue trends by product"
- "Which region is most profitable? Show a pie chart"

With `weather.csv` loaded:

- "Show a line chart comparing average temperature across all cities by month"
- "Create a dashboard with temperature on top and sunny days on bottom"

## Tech Stack

| Layer             | Technology                             |
| ----------------- | -------------------------------------- |
| Desktop framework | Electron 40                            |
| Frontend          | React 19 + TypeScript                  |
| Styling           | Tailwind CSS v4 + shadcn/ui (new-york) |
| State management  | Zustand                                |
| Build tooling     | electron-vite + Vite 7                 |
| Data parsing      | Papa Parse                             |
| Charting          | Chart.js v4 (CDN, loaded in sandbox)   |
| LLM backend       | Claude Code CLI (NDJSON protocol)      |

## Scripts

| Command          | Description                           |
| ---------------- | ------------------------------------- |
| `pnpm dev`       | Start dev server with hot reload      |
| `pnpm build`     | Production build                      |
| `pnpm dist`      | Build + package with electron-builder |
| `pnpm typecheck` | Run TypeScript type checking          |
| `pnpm lint`      | Run ESLint                            |
| `pnpm format`    | Format with Prettier                  |

## Project Structure

```
src/
├── main/                  # Electron main process
│   ├── index.ts           # App entry, service init
│   ├── window.ts          # BrowserWindow config
│   ├── services/
│   │   ├── AgentService.ts    # Claude CLI spawn + NDJSON protocol
│   │   └── FileService.ts     # File dialog + Papa Parse
│   ├── ipc/               # IPC handler registration
│   └── types/             # Shared types (agent, file)
├── preload/
│   └── index.ts           # contextBridge API (window.electron)
└── renderer/
    └── src/
        ├── App.tsx
        ├── components/
        │   ├── layout/    # WorkbenchLayout (two-panel split)
        │   ├── chat/      # ChatPanel, FileBar, MessageList, ChatInput
        │   ├── canvas/    # CanvasPanel, SandboxCanvas, CodeDrawer
        │   └── ui/        # shadcn components
        ├── hooks/         # useAgent (event-to-store wiring)
        ├── store/         # appStore (Zustand)
        └── lib/           # buildSystemPrompt, extractHtml, utils
```

## How the Canvas Works

The canvas is a sandboxed `<iframe>` with `sandbox="allow-scripts"`. When Claude responds with an HTML code block:

1. The response is parsed to extract the last ` ```html ` block
2. A full HTML document is built with:
   - `window.DATA` set to the parsed file rows (injected in `<head>`)
   - Chart.js loaded from CDN
   - Dark theme base styles
   - An `onerror` handler that posts errors back to the parent
3. The document is set via `srcdoc` on the iframe
4. Errors from the sandbox surface as messages in the chat panel

## License

ISC
