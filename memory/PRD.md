# PRD — Real-Time Collaboration Tool (Mini Figma/Notion)

## Original Problem Statement
Build a real-time collaboration app (mini Figma/Notion) where multiple users edit simultaneously, featuring state synchronization, concurrency handling, WebSockets, live cursors/presence, optimistic UI updates, and CRDT/basic sync strategy in React.

## User Choices (Captured)
- Collaboration mode: **Both canvas + notes**
- Access model: **No login, room-link based**
- Conflict strategy: **CRDT-style merge**
- Presence features: **Live cursors + typing/editing indicators**
- Persistence: **Current room state only**

## Architecture Decisions
- **Frontend:** React + React Router + shadcn/ui + Sonner + Framer Motion
- **Backend:** FastAPI + WebSocket endpoint + REST room endpoints
- **Database:** MongoDB (Motor), persistent room snapshot (notes + canvas shapes)
- **Sync Strategy:** LWW element-map style CRDT merge using (timestamp, actor) metadata per operation
- **Realtime Transport:** Native WebSocket endpoint at /api/ws/rooms/{room_id}

## User Personas
1. **Collaborative Designers/Builders**: need a fast shared canvas and notes in one room.
2. **Workshop Facilitators**: share room links quickly without account friction.
3. **Small Product Teams**: need live presence and lightweight conflict handling.

## Core Requirements (Static)
- Create/join room by link without auth
- Simultaneous edits by multiple users
- Live presence + cursors + typing indicators
- Conflict-safe merge strategy (CRDT-style)
- Optimistic client updates
- Persist current state of notes/canvas

## Implementation Log
### 2026-04-01
- Implemented neo-brutalist landing page with room create/join flow
- Added full workspace route with split layout: shared notes, live canvas, presence panel
- Implemented WebSocket realtime engine for note and shape operations
- Added CRDT-style merge logic (timestamp+actor conflict resolution) on backend and frontend
- Added live presence, cursor movement, and typing/editing indicator propagation
- Added MongoDB state persistence for room notes/shapes snapshots
- Added robust copy-link handling with permission-denied fallback toast
- Fixed backend room-id validation edge case for whitespace-only input

## Prioritized Backlog
### P0 (Must Have Next)
- Add reconnect backoff + offline banner for unstable networks
- Add operation batching/debouncing for high-frequency canvas drag updates

### P1 (Should Have)
- Add note block ordering controls and richer text formatting
- Add additional shape tools (line, arrow, text box)
- Add cursor trails / selection boxes for stronger co-edit context

### P2 (Nice to Have)
- Add room templates (brainstorm, retro, standup)
- Add export to JSON/Markdown
- Add read-only spectator mode

## Next Tasks List
1. Implement websocket reconnect strategy with exponential backoff and state resync.
2. Reduce network chatter during drag/edit via throttled op batching.
3. Expand canvas toolset and richer collaborative editing interactions.
4. Add lightweight room activity log (non-versioned) for context visibility.
