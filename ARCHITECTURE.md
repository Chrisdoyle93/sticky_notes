# Architecture

## State Management

Application state is managed through React Context backed by `useReducer`. A single `NotesState` record holds all notes keyed by ID, a monotonically increasing z-index counter, and a loading flag. The reducer handles five action types (load, add, update, remove, bring-to-front) as pure functions, making state transitions predictable and easy to test. The context value — including the memoized notes array and stable `useCallback`-wrapped action creators — is itself memoized via `useMemo` so that consumers only re-render when the underlying data actually changes, not on every provider render.

## Drag & Resize Performance

All drag and resize interactions are powered by a single `usePointerDrag` hook that uses the Pointer Events API with `setPointerCapture` for robust cross-browser event delivery (including when the cursor leaves the browser window). The critical performance optimisation is that **StickyNote never re-renders during a drag**. Instead of storing intermediate positions in React state, the component applies CSS `transform: translate(…)` directly to the DOM element via a ref during `pointermove`, and only commits the final position to the reducer on `pointerup`. This eliminates dozens of reconciliation cycles per second and keeps movement at a smooth 60 fps regardless of the number of notes on the board. Each `StickyNote` is wrapped in `React.memo` so that state changes to one note (or the addition/removal of notes) do not cause unrelated notes to re-render.

## Persistence Layer

Persistence follows a dual-layer strategy. A mock REST API (`api/notesApi.ts`) simulates asynchronous network calls with a configurable delay while reading from and writing to `localStorage`. The provider debounces saves (300 ms) so that rapid interactions (typing, dragging) coalesce into a single write. All API calls include error handling that degrades gracefully — load failures result in an empty board, and save failures are logged without disrupting the user experience. Because the API surface is fully `async`, swapping in a real HTTP backend requires only changing the implementation of the five exported functions.