# 🚀 KanbanSaas Frontend

[![Nuxt](https://img.shields.io/badge/Nuxt-4.x-00DC82?style=flat-square&logo=nuxt.js&logoColor=white)](https://nuxt.com/)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Pinia](https://img.shields.io/badge/Pinia-3.x-FFE162?style=flat-square&logo=pinia&logoColor=black)](https://pinia.vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A professional, high-performance Kanban board application built with **Nuxt 4**, **TailwindCSS 4**, and **DaisyUI**. Designed for seamless project management and real-time collaboration.

## 🔗 Links

- **🌐 Live demo**: https://kanban-saas-frontend.vercel.app
- **💻 Frontend repository**: https://github.com/aeam88/kanban-saas-frontend
- **⚙️ Backend repository**: https://github.com/aeam88/kanban-saas-backend

## ✨ Features

- **📂 Multi-Workspace Management**: Organize your projects into separate workspaces.
- **📋 Kanban Boards**: Interactive drag-and-drop boards for tasks and columns using `vuedraggable`.
- **🔐 Secure Authentication**: Full integration with Laravel Sanctum for secure login and registration.
- **⚡ Optimistic UI Updates**: Instant feedback on task movements with background synchronization.
- **🎨 Modern Design System**: Built with TailwindCSS 4 and DaisyUI for a premium, responsive experience.
- **🌓 Dark Mode Ready**: Fully compatible with modern browser color schemes.
- **🔔 Real-time Notifications**: Integrated toast system for user feedback.

## 🛠️ Tech Stack

- **Framework**: [Nuxt 4](https://nuxt.com/) (Vue.js 3)
- **State Management**: [Pinia](https://pinia.vuejs.org/)
- **Styling**: [TailwindCSS 4](https://tailwindcss.com/) & [DaisyUI](https://daisyui.com/)
- **Icons**: [Lucide Vue Next](https://lucide.dev/)
- **Drag & Drop**: [VueDraggable](https://github.com/SortableJS/VueDraggable)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Utilities**: [VueUse](https://vueuse.org/)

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
├── nuxt.config.ts    # Nuxt configuration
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

## 🎬 Video

https://github.com/user-attachments/assets/8620ef56-0216-4100-9eeb-e636e7e0a9be




## 📄 License

Código disponible para revisión; todos los derechos reservados.

El código fuente se comparte únicamente con fines de evaluación y revisión. No está autorizada su copia, modificación, despliegue ni distribución sin consentimiento expreso del autor.
