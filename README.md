# 🚀 KanbanSaas Frontend

[![Nuxt](https://img.shields.io/badge/Nuxt-4.x-00DC82?style=flat-square&logo=nuxt.js&logoColor=white)](https://nuxt.com/)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Pinia](https://img.shields.io/badge/Pinia-3.x-FFE162?style=flat-square&logo=pinia&logoColor=black)](https://pinia.vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A professional, high-performance Kanban board application built with **Nuxt 4**, **TailwindCSS 4**, and **DaisyUI**. Designed for seamless project management and real-time collaboration.

## 🔗 Links

- ** Live demo**: https://kanban-saas-frontend.vercel.app
- ** Backend repository**: https://github.com/aeam88/kanban-saas-backend

## ✨ Features

- ** Multi-Workspace Management**: Organize your projects into separate workspaces.
- ** Kanban Boards**: Interactive drag-and-drop boards for tasks and columns using `vuedraggable`.
- ** Secure Authentication**: Full integration with Laravel Sanctum for secure login and registration.
- ** Optimistic UI Updates**: Instant feedback on task movements with background synchronization.
- ** Modern Design System**: Built with TailwindCSS 4 and DaisyUI for a premium, responsive experience.
- ** Dark Mode Ready**: Fully compatible with modern browser color schemes.
- ** Toast Notifications**: Integrated toast system for user feedback.

## 🛠️ Tech Stack

- **Framework**: [Nuxt 4](https://nuxt.com/) (Vue.js 3)
- **State Management**: [Pinia](https://pinia.vuejs.org/)
- **Styling**: [TailwindCSS 4](https://tailwindcss.com/) & [DaisyUI](https://daisyui.com/)
- **Icons**: [Lucide Vue Next](https://lucide.dev/)
- **Drag & Drop**: [VueDraggable](https://github.com/SortableJS/VueDraggable)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Utilities**: [VueUse](https://vueuse.org/)

## 🧠 Technical Highlights

Short version of *how* things are built, not just *what* was used.

### Optimistic UI with snapshot rollback

Board mutations update the local state **first** and reconcile with the API afterwards, so drag & drop feels instant:

1. Before mutating, `moveTask()` takes a deep snapshot of the columns (`JSON.parse(JSON.stringify(columns.value))`) — a deep clone is required because the Pinia refs are live, reactive objects.
2. The task is spliced out of the source column, inserted at `newIndex` in the target one, and `position` is re-indexed on both columns so the local model stays coherent with what the backend expects.
3. Only then `PATCH /tasks/:id/move` is fired.
4. **On failure** the snapshot is restored (`columns.value = originalColumns`), effectively rolling the UI back to the server's last known state, and the error is rethrown so the caller can surface it.

The same pattern is applied to `deleteTask` (shallow snapshot of the column's tasks), `updateTask` (snapshot of the single task, including a locally resolved assignee) and `deleteColumn`. The strategy is chosen per operation: **high-frequency interactions** (drag, delete, edit) are optimistic; **low-frequency/structural ones** (`deleteProject`, `updateProject`) stay pessimistic because the extra latency is imperceptible and the failure modes are more expensive to undo.

### Authentication with Sanctum (Bearer tokens) in Nuxt

- The backend issues a **Sanctum personal access token**. Since the session is token-based (not cookie-session based), there is no CSRF surface: no `XSRF-TOKEN` cookie, no `csrf_token` field — requests are authorized purely through `Authorization: Bearer <token>`, injected by an Axios request interceptor in `useApi()`.
- The token lives in a Nuxt **`useCookie`** rather than `localStorage`: cookies are readable during SSR and survive hard refreshes, so the session state is available on both server and client without a hydration mismatch. The same applies to the cached `auth_user` (`maxAge: 7 days`).
- On boot, `fetchUser()` refreshes the profile in the background from the layout's `onMounted()`; a `401` clears both cookies, which automatically flips `isAuthenticated` (a `computed` over the token) and returns the UI to the anonymous state.
- The auth-dependent navbar is wrapped in `ClientOnly`, and the root `/` page is a pure client-side router gate, to keep SSR markup and client markup in sync.

### Why Pinia, and that store shape

- One **setup-style store per bounded context**: `auth`, `workspace`, `board`, `toast`, `confirm`. Each owns its state, its API calls and its derived state — components never call Axios directly, they dispatch store actions. That keeps the network layer swappable and the components dumb.
- Derived state lives in the store as `computed`: `filteredColumns` is built from `searchQuery` + `filterPriority` + `sortBy` over a non-mutating copy, so filtering/sorting is **always reversible** (clear the inputs and the original order comes back) and never corrupts `columns`.
- Cross-store needs are resolved *inside* the action (e.g. `boardStore.updateTask` pulls the assignee from `workspaceStore.activeWorkspace`) instead of importing stores at module level, which avoids circular dependencies.

### Challenges & next steps

- **Error handling centralized**: today a `401` is handled explicitly in `fetchUser()` and rollback errors are rethrown per action. The natural next step is a global Axios *response* interceptor that logs out on `401` and toasts every rolled-back optimistic operation.
- **Response normalization**: the API returns `{ data }`, `{ project }`, `{ workspaces }` or a bare payload depending on the endpoint; the stores currently normalize with `response.data?.data || response.data`. A small typed adapter would remove that repetition.
- **Route guards**: protection is client-side (root redirect + layout). Moving it to `definePageMeta({ middleware })` would enforce it during SSR as well.
- **Token cookie hardening**: `useCookie('auth_token')` is readable by JS; flipping it to `httpOnly` requires moving the API calls behind an SSR proxy route.


## 📂 Project Structure

```text
kanban-saas-frontend/
├── app/
│   ├── assets/       # Global styles and assets
│   ├── components/   # Reusable UI components
│   ├── composables/  # Shared logic and hooks
│   ├── layouts/      # Page layouts (Default, Auth, etc.)
│   ├── pages/        # Application routes
│   ├── stores/       # Pinia state management
│   ├── types/        # TypeScript interfaces
│   └── app.vue       # Main entry point
├── public/           # Static assets
├── tests/            # Vitest unit & component tests
├── nuxt.config.ts    # Nuxt configuration
├── vitest.config.ts  # Vitest configuration
└── package.json      # Dependencies and scripts
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v20 or higher)
- npm / pnpm / yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/aeam88/kanban-saas-frontend.git
   cd kanban-saas-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the root directory:
   ```env
   NUXT_PUBLIC_API_BASE=http://localhost:8000/api
   ```

### Development

Start the development server:
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.

## 📦 Production

Build the application for production:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

## 🧪 Testing

Unit and component tests run with [Vitest](https://vitest.dev/) on top of
[@nuxt/test-utils](https://nuxt.com/docs/getting-started/testing), using the real
Nuxt environment (auto-imports, aliases, components) and `happy-dom` as the DOM.

```bash
npm test            # single run
npm run test:watch  # watch mode
npm run test:types  # type-check the suite (vue-tsc, strict mode)
```

```text
tests/
├── tsconfig.json      # strict typing for tests (alias `~`, Nuxt auto-imports)
├── setup.ts           # fresh Pinia instance before every test
├── boardStore.spec.ts # optimistic UI: moves, rollbacks, filtering/sorting
├── authStore.spec.ts  # login, session hydration, 401 handling, logout
└── login.spec.ts      # login page behaviour (demo access, error feedback)
```

What is covered:

- **Optimistic UI**: the board updates immediately and the rollback path is asserted
  against a rejected API call (board, column, task state must be restored).
- **Auth**: token storage, `isAuthenticated`, background `fetchUser()` with `401`
  cleanup, and a `logout()` that clears the session even when the API fails.
- **UI**: the login page renders, the hidden demo-access key fills the form, and the
  error alert appears when credentials are rejected.

API calls are isolated: `~/composables/useApi` is mocked per test file with
`vi.mock`, so no test ever touches the network.


## 🎬 Video

https://github.com/user-attachments/assets/8620ef56-0216-4100-9eeb-e636e7e0a9be




## 📄 License

Code available for review; all rights reserved.

The source code is shared solely for evaluation and review purposes. Copying,
modification, deployment or distribution without the author's explicit consent
is not permitted.
