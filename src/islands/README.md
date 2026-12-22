# Legacy Interactive Islands Boundary

This directory isolates the four interactive client-only React islands (`client:only="react"`) during the Gatsby → Astro migration:

- `CfpIsland.tsx` (`/cfp/`) — Directus CFP form (`reakit` controls, `styled-components`).
- `LoginIsland.tsx` (`/login/`) — Firebase Auth login (`firebase/compat`, `firebaseui`, `react-firebase-hooks`).
- `QnaIsland.tsx` (`/qna/`) — Live Q&A feed, submission dialog, voting, and moderation (`firebase/compat`, `react-firebase-hooks`, `reakit`, `react-flip-toolkit`).
- `QnaTalkIsland.tsx` (`/qna/talk/[index]/`) — Speaker talk questions with contacts (`firebase/compat`, `react-firebase-hooks`).

## Boundary Rules

- Static Astro pages and `src/layouts/BaseLayout.astro` **must never** import from `src/islands/`, `src/features/firebase`, `firebase/compat/*`, `firebaseui`, `reakit`, `react-flip-toolkit`, or `react-firebase-hooks`.
- All four islands mount with `client:only="react"` so module evaluation never runs during Astro SSR/static builds.

## Follow-up Cleanup Task (Post-Astro Cutover)

This Firebase compat + Reakit + Flip Toolkit shim is **transitional**. After the Astro cutover is complete, schedule a follow-up cleanup pass to:

1. Migrate `src/features/firebase/index.ts` and the six Q&A hooks (`useAdd`, `useQnaList`, `useUpvote`, `useIsAdmin`, `useAdminActions`, `useTalkContactQuestions`) from `firebase/compat/*` and `react-firebase-hooks` v3 to modular Firebase v10+ SDKs (`firebase/app`, `firebase/auth`, `firebase/database`).
2. Replace `firebaseui` with a lightweight custom email + anonymous auth form (or modular Firebase Auth UI) preserving `users/<uid>` anonymous upgrade logic.
3. Replace `reakit` v1 (`Tab`, `Dialog`, `Input`, `Button`, `Checkbox`) and `react-flip-toolkit` v7 with React 18/19-compatible primitives or native HTML/CSS (`<dialog>`, CSS transitions) and upgrade `react` / `react-dom`.
4. Remove `firebase/compat`, `firebaseui`, `reakit`, `react-flip-toolkit`, and `react-firebase-hooks` from `package.json`.
