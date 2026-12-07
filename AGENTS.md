# Frontend Engineering Rules

## Component size

- Keep every React component file at or below 120 lines.
- If a component grows past that, split it into focused subcomponents and move non-rendering logic into hooks or helpers.
- Prefer small, reusable components over one large screen component.
- Preserve the existing UI, markup structure, translations, and behavior when refactoring.

## Client boundaries

- Do not add `"use client"` to a file that does not need it.
- Only the entry component that uses browser APIs, state, effects, event handlers, or client-only libraries needs `"use client"`.
- Files imported by an already-client component are inside that client boundary and do not need their own directive.

## Structure

- Separate data fetching, validation, and mutations into hooks or utility modules.
- Keep JSX components focused on rendering and user interaction.
- Reuse existing shared components and utilities before creating new ones.
