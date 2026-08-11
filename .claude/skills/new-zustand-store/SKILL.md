---
name: new-zustand-store
description: Scaffold a new Zustand store in this project following the team's conventions (file location, naming, devtools middleware, selector style). Use whenever the user asks to create/add a new Zustand store or state slice or to refactor a current one.
---

# New Zustand store

Create a new Zustand store following these fixed conventions. Do not improvise alternatives (e.g. no `create()` without middleware, no `useXStore.ts` filenames) — always follow this exact shape.

## Steps

1. Ask the user for the store's domain name (e.g. `cart`, `auth`, `user`) if not already given. Derive:
   - File: `src/store/<name>.store.ts` (kebab-case, `.store.ts` suffix — not `use<Name>Store.ts`)
   - State interface: `<PascalName>State`
   - Hook export: `use<PascalName>Store`
   - Devtools store name: `<name>-store`

2. Always wrap the store with the `devtools` middleware from `zustand/middleware`, even for small/simple stores. Name the store in devtools so it's identifiable in Redux DevTools.

3. Group state fields first, then actions, in the interface — actions go last.

4. Do not create a separate selectors file unless the store has more than ~8 state fields or the user asks for one. For small stores, consumers call `useXStore((s) => s.field)` directly.

5. Do not add `persist` middleware unless the user explicitly says the store needs to survive a page reload.

## Template

```ts
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface <PascalName>State {
  // state fields

  // actions
}

export const use<PascalName>Store = create<<PascalName>State>()(
  devtools(
    (set) => ({
      // state fields with initial values

      // actions using set((state) => ({ ... })) or set({ ... })
    }),
    { name: '<name>-store' },
  ),
)
```

## After creating

Report the file path and remind the user that if any consuming component needs more than 2-3 fields from the store, prefer separate `useXStore((s) => s.field)` calls per field over destructuring the whole store, to avoid unnecessary re-renders.
