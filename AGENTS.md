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

## Team Development Safeguards (Superadmin Frontend-First Phase)

Multiple developers and AI coding agents work on this repository in parallel branches. These safeguards protect the completed landlord, renter, authentication, and public workflows while allowing new Superadmin features to be built frontend-first. The team will review and approve the Superadmin frontend implementation before proceeding with backend APIs and live integration.

### A. Protect existing integrations

- Never replace an existing working API integration with mock data.
- Never disconnect existing backend integrations to make a new page easier to develop.
- Never replace real API queries, mutations, authentication, authorization, or business logic with hardcoded values.
- Never change existing integrated features merely to accommodate a new Superadmin feature unless the change is necessary and explicitly within the task scope.
- Before editing an existing component, inspect its dependencies and identify whether it is already integrated with the backend.
- Preserve existing behavior unless a change is explicitly requested and approved.
- Mock implementations must never silently become replacements for working implementations.

### B. Rules for mock data

- Mock data is allowed for new Superadmin features that do not yet have backend APIs.
- Keep mock data isolated in appropriately named fixtures, files, or development-only services.
- Do not scatter hardcoded mock records throughout UI components.
- Keep mock response structures close to the expected future API response structures.
- Clearly identify simulated behavior and assumptions.
- Do not present mock transactions, earnings, payments, or user records as real production data.
- Do not introduce mock data into existing integrated landlord or renter workflows.
- Make future replacement with actual API services straightforward.
- Do not create unnecessary abstractions or restructure the project just to accommodate mock data.
- If an existing feature already has a working API, use that integration.

### C. Frontend-first development boundaries

During the initial Superadmin implementation phase:

- Work on frontend UI, interactions, layouts, components, and frontend tests.
- Do not modify the backend repository.
- Do not modify database schemas or migrations.
- Do not create or modify backend API endpoints.
- Do not change existing API contracts.
- Do not connect new unfinished features to production services.
- Do not initiate real financial transactions or payouts.
- Do not modify existing payment processing logic.
- Do not assume that a future API exists simply because the frontend needs it.
- If backend functionality is needed, document the requirement for later backend implementation rather than implementing it independently.

These restrictions apply to the current frontend-first phase; they do not permanently prohibit future backend integration after explicit review and approval.

### D. Inspect before implementing

Before making changes:

1. Inspect the relevant pages and components.
2. Inspect existing hooks, API services, types, utilities, and shared components.
3. Check whether similar functionality already exists.
4. Understand the existing data flow.
5. Identify dependencies and potential regressions.
6. Prefer minimal, targeted changes.

Do not create duplicate components, hooks, services, or utilities when suitable existing implementations are available.

### E. Protect shared application functionality

Do not unnecessarily rewrite or replace:

- Authentication and session handling.
- Authorization and role handling.
- Shared dashboard layouts.
- Sidebar and navigation.
- Shared UI components.
- API client configuration.
- Query and mutation infrastructure.
- Existing translations.
- Existing form validation.
- Existing design-system conventions.

New Superadmin functionality must fit into the existing architecture rather than forcing unrelated parts of the application to change. Existing landlord and renter workflows must continue working.

### F. Future API integration readiness

For new Superadmin features built with mock data:

- Keep data access separate from presentation where appropriate.
- Define clear TypeScript types for expected data.
- Keep loading, empty, error, and success states in mind.
- Avoid coupling components directly to mock fixture structures.
- Document assumptions about future API fields, permissions, and behavior.
- Do not invent final backend behavior or claim that simulated operations have been persisted.

### G. UI/UX consistency

- Reuse established styles and components from the existing Urugo design system.
- Maintain responsive behavior across desktop, tablet, and mobile.
- Consider accessibility, keyboard interaction, and clear feedback.
- Maintain English and Kinyarwanda translation parity.
- Avoid unnecessary visual redesigns of existing pages.
- Do not introduce gradients, decorative charts, emojis, or unrelated visual elements contrary to the established Urugo design direction.
- Avoid unnecessary dependencies and large-scale architectural changes.

### H. Testing and verification

After implementing a task:

- Run relevant existing tests.
- Run TypeScript checks and applicable lint checks.
- Run the appropriate build when practical.
- Check that existing integrated functionality has not been broken.
- Add or update tests for new behavior.
- Report any failed checks honestly.
- Never remove or weaken tests simply to make a task pass.
- Do not claim that an integration works when it was only simulated with mock data.

### I. Completion report

Every AI agent completing a frontend task must report:

1. What was implemented.
2. Which existing files and features were modified.
3. Whether existing backend integrations were preserved.
4. Which parts use real APIs.
5. Which parts use mock data.
6. What assumptions were made about future APIs.
7. Tests and checks performed, including their results.
8. Any known limitations or issues.
9. Any backend work that will be needed later.

If an implementation requires changing an existing integrated workflow outside the assigned scope, stop and explain the dependency before making that change.
