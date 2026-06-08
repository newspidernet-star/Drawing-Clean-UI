# Drawing Clean UI - Changelog

## 2026-04-08

### Phase 1: Core Framework
- Built project skeleton with Next.js 16 + TypeScript + Tailwind CSS + shadcn/ui
  - Created `src/lib/mock-data.ts`: 8 mock building component records
  - Created `src/components/upload-panel.tsx`: left-side drag & drop upload
  - Created `src/components/data-panel.tsx`: right-side data table
  - Built `src/app/page.tsx`: split-pane layout with mock data display

### Phase 2: AI Integration & Real Data Pipeline
- Replaced mock data with real AI parsing results
  - Created `src/app/api/qwen-vision/route.ts`: App Router POST API calling Qwen vision model
  - Created `.env.local`: configured `QWEN_API_KEY`
  - Frontend sends Base64 image to `/api/qwen-vision`, receives `structured.components`
- Bug fixes:
  - Fixed model name `qwen3.6-plus` -> `qwen-plus`
  - Added API response error handling
  - Added 55s request timeout (AbortController) + `maxDuration = 60`
  - Implemented client-side image compression (maxWidth=1920, quality=0.92) - parsing time 115s -> 6.2s

### UI Enhancement: Full-Screen Image Viewer
- Created `src/components/image-viewer-modal.tsx`: immersive full-screen viewer
  - CSS `transform` for scale (0.5x~5x) + translate panning
  - Scroll wheel zoom, drag-to-pan
  - Mac-style floating control bar + keyboard shortcuts

### Phase 3: Human-in-the-loop Editing & Export
- Editable table: double-click cell becomes `<input>`, Enter/onBlur to save, Escape to cancel
- Action bar: "Copy JSON" + "Export CSV" buttons
- CSV export: Blob + `\uFEFF` BOM header to prevent Excel Chinese encoding issues
- sonner Toast integration

### Phase 4: Local Storage & History
- Created `src/hooks/use-drawing-history.ts`: localStorage CRUD, max 20 records
- Created `src/components/history-sidebar.tsx`: custom popover dropdown
- Auto-save on API success, click to restore from history

### Anti-Hallucination Guard
- Backend System Prompt with domain validation step
- `isDrawing === false` returns `status: 400` + error message
- Frontend `isNotDrawing` state, DataPanel shows warning card

### G101 Professional Prompt Upgrade
- System Prompt rewritten with G101 construction standard rules
- Output format upgrade: `project_info` + `elements` (type/id/dimensions/reinforcement/location) + `warnings`
- Frontend compatible with dual formats: new `data.elements` and legacy `data.structured.components`

### Phase 5: Semantic Non-Drawing Recognition
- AI now describes what it sees instead of showing a generic error
- Backend: `isDrawing: false` returns `description` field
- Frontend: friendly display of AI observation

### Phase 6: Persistent Collapsible Warning Box
- DataPanel warning accordion component
- Collapsed: `⚠️ X risk warnings` button + chevron
- Expanded: smooth `transition-all duration-300 max-h-40` animation

## 2026-04-09

### Route Separation
- Moved workspace to `/workspace` route
- Root `/` becomes a product landing page
- Route table:
  - `/` → landing page
  - `/workspace` → workspace
  - `/api/qwen-vision` → dynamic API
