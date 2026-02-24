# Sticky Note Application
A simple React + TypeScript project powered by Vite.

## Requirements

Your task is to implement a single-page web application for sticky notes. You are required to implement at least 3 of the following 4 features:
1. Create a new note of the specified size at the specified position.
2. Change note size by dragging.
3. Move a note by dragging.
4. Remove a note by dragging it over a predefined "trash" zone.
You are encouraged to think about the best UI for these features that is possible to implement in the specified timeframe.

### System requirements:
1. The web application is intended to be used on desktop. Minimum screen resolution: 1024x768.
2. The following browsers should be supported: latest versions of Google Chrome (Windows and Mac), Mozilla Firefox (all platforms), Microsoft Edge.
### Technologies:
1. Language: Typescript.
2. You should use React without stock components. The general idea is to avoid using readymade solutions, so that we can fully assess how you design and engineer solutions in the scope of a small task like this.
3. If your project requires building, provide the necessary instructions.
### As a bonus, you can implement a few optional features:
- I. Entering/editing note text.
- II. Moving notes to front (in case of overlapping notes).
- III. Saving notes to local storage (restoring them on page load).
- IV. Different note colors.
- V. Saving notes to REST API. Note: you're not required to implement the API, you can mock it, but the mocks should be asynchronous.

## Architecture

### State Management

Application state is managed through React Context backed by `useReducer`. A single `NotesState` record holds all notes keyed by ID, a monotonically increasing z-index counter, and a loading flag. The reducer handles five action types (load, add, update, remove, bring-to-front) as pure functions, making state transitions predictable and easy to test. The context value — including the memoized notes array and stable `useCallback`-wrapped action creators — is itself memoized via `useMemo` so that consumers only re-render when the underlying data actually changes, not on every provider render.

### Drag & Resize Performance

All drag and resize interactions are powered by a single `usePointerDrag` hook that uses the Pointer Events API with `setPointerCapture` for robust cross-browser event delivery (including when the cursor leaves the browser window). The critical performance optimisation is that **StickyNote never re-renders during a drag**. Instead of storing intermediate positions in React state, the component applies CSS `transform: translate(…)` directly to the DOM element via a ref during `pointermove`, and only commits the final position to the reducer on `pointerup`. This eliminates dozens of reconciliation cycles per second and keeps movement at a smooth 60 fps regardless of the number of notes on the board. Each `StickyNote` is wrapped in `React.memo` so that state changes to one note (or the addition/removal of notes) do not cause unrelated notes to re-render.

### Persistence Layer

Persistence follows a dual-layer strategy. A mock REST API (`api/notesApi.ts`) simulates asynchronous network calls with a configurable delay while reading from and writing to `localStorage`. The provider debounces saves (300 ms) so that rapid interactions (typing, dragging) coalesce into a single write. All API calls include error handling that degrades gracefully — load failures result in an empty board, and save failures are logged without disrupting the user experience. Because the API surface is fully `async`, swapping in a real HTTP backend requires only changing the implementation of the five exported functions.

---

## 🚀 Getting Started

### 1️⃣ Install Dependencies

```bash
npm install
```

---

### 2️⃣ Run Development Server

```bash
npm run dev
```

This starts the Vite development server.

Open the URL shown in your terminal (usually):

```
http://localhost:5173
```

---

### 3️⃣ Build for Production

```bash
npm run build
```

This will:
- Compile TypeScript (`tsc -b`)
- Build optimized production files with Vite

---

### 4️⃣ Preview Production Build

```bash
npm run preview
```

This runs a local server to preview the production build.

---

### 5️⃣ Run Linter

```bash
npm run lint
```

Runs ESLint to check for code quality issues.

---

## 🛠 Tech Stack

- React 19
- TypeScript
- Vite
- ESLint

---