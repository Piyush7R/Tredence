# HR Workflow Designer

A visual HR workflow designer built with React, TypeScript, and React Flow. Allows HR admins to design, configure, and test internal workflows like onboarding, leave approval, or document verification.

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

## Features

### Workflow Canvas
- Drag-and-drop canvas powered by `@xyflow/react`
- 5 node types: **Start**, **Task**, **Approval**, **Automated Step**, **End**
- Click any node in the sidebar to add it to the canvas
- Connect nodes by dragging from one handle to another
- Click a node to select it and open the config panel
- Press `Delete`/`Backspace` to remove a selected node (when not editing a field)

### Node Configuration
Each node type has a dedicated form panel with type-specific fields:

| Node | Key Fields |
|------|-----------|
| Start | Title, metadata key-value pairs |
| Task | Title, description, assignee, due date, custom fields |
| Approval | Title, approver role, auto-approve threshold |
| Automated Step | Title, action (from mock API), dynamic action params |
| End | End message, show summary toggle |

### Mock API Layer
Located in `src/api/mockApi.ts`. No server required — pure TypeScript:
- `getAutomations()` — returns list of available automated actions
- `simulateWorkflow(nodes, edges)` — validates + executes a topological simulation
- `validateWorkflow(nodes, edges)` — checks structure, cycles, disconnected nodes

### Workflow Sandbox
Click **Run Sandbox** to open the simulation panel:
- Validate workflow structure (missing start/end, disconnected nodes, cycles)
- Run a step-by-step simulated execution
- View per-step timing and status logs

### Import / Export
- **Export JSON** — downloads `workflow.json` with full node/edge data
- **Import JSON** — loads a previously exported workflow

## Project Structure

```
src/
├── api/
│   └── mockApi.ts          # GET /automations, POST /simulate (mocked)
├── components/
│   ├── nodes/
│   │   └── CustomNodes.tsx # All 5 custom React Flow node types
│   ├── panels/
│   │   ├── forms/
│   │   │   └── NodeForms.tsx  # Per-node-type form components
│   │   ├── NodeEditPanel.tsx  # Right-side config panel
│   │   └── SandboxPanel.tsx   # Simulation modal
│   ├── Sidebar.tsx            # Node palette (left)
│   └── Toolbar.tsx            # Top toolbar
├── hooks/
│   └── useWorkflow.ts      # All workflow state & operations
├── types/
│   └── index.ts            # TypeScript interfaces for all node data
├── App.tsx                 # Root layout, React Flow wiring
└── main.tsx
```

## Design Decisions

- **`useWorkflow` hook** centralises all node/edge state. `App.tsx` holds no logic — it only wires events to the hook. This makes the workflow state independently testable.
- **Form isolation** — each node type has its own form component in `NodeForms.tsx`. Adding a new node type means adding one entry in `nodeTypes` (CustomNodes), one form in `NodeForms`, and one case in `NodeEditPanel`. Zero changes elsewhere.
- **Mock API abstraction** — `mockApi.ts` exports async functions that mirror what real endpoints would look like (`getAutomations`, `simulateWorkflow`). Swapping to a real backend is a 1-file change.
- **Validation is separate from simulation** — `validateWorkflow` is a pure function that returns typed `ValidationError[]`, making it reusable (it runs before simulation and on demand).
- **Topological sort for simulation** — the sandbox executes nodes in dependency order (breadth-first from Start), not insertion order, ensuring correct execution even for non-linear graphs.

## What I Would Add With More Time

- Undo/redo (`useHistoryState` or a proper command pattern)
- Node version history (compare before/after edits)
- Visual error indicators directly on invalid nodes
- Auto-layout button (Dagre or ELK)
- Real backend integration replacing mock API
- E2E tests with Playwright covering the key flows
- Zoom-to-fit on import
