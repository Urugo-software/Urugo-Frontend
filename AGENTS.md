# Frontend Engineering Rules

## Server Components by default

- Every new React component must be a Server Component by default.
- Never add `"use client"` by default or speculatively.
- Add `"use client"` only when the component genuinely requires client-side functionality:
  - React state, effects, refs, reducers, or context (`useState`, `useEffect`, `useRef`, `useReducer`, `useContext`, etc.).
  - Interactive DOM event handlers (`onClick`, `onChange`, `onSubmit`, etc.) attached directly in that component.
  - Browser-only APIs (`window`, `document`, `localStorage`, `sessionStorage`, `navigator`, etc.).
  - Client-only hooks or libraries (e.g., TanStack Query hooks calling browser-authenticated endpoints, Next.js navigation hooks like `useRouter`/`useSearchParams`, `react-hook-form`, `framer-motion`, `recharts`, `zustand`).
- Keep client boundaries as small and as low in the component tree as possible.
- Never convert an entire page, layout, or feature into a Client Component solely because a child needs interactivity. Isolate only the interactive island into a dedicated Client Component and pass data from Server Components via props.
- Files imported inside an already-client component execute inside that client boundary and must not add redundant `"use client"` directives.
- Every `"use client"` directive must have a clear technical justification.

## Component size

- All new and modified React component files (`.tsx`) must stay at or below **120 lines**.
- When a component approaches or exceeds 120 lines, split it into focused, well-named subcomponents and move non-rendering logic into hooks or utility modules.
- Never compress code, remove whitespace, or sacrifice readability just to stay under the limit.
- Preserve existing UI, markup structure, EN/RW translations, and behavior when refactoring.

## Structure & verification

- Separate data fetching, validation, and mutations into `hooks/`, `lib/api/`, or `utils/`.
- Keep JSX components focused on rendering and user interaction.
- Reuse existing shared components and utilities before creating new ones.
- Automated architectural checks in `tests/frontend-architecture.test.mjs` (executed by `pnpm test`) enforce the 120-line limit on new/modified components and audit `"use client"` directives across the frontend.
