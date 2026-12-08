# 🚀 KanbanSaas Frontend

[![Nuxt](https://img.shields.io/badge/Nuxt-4.x-00DC82?style=flat-square&logo=nuxt.js&logoColor=white)](https://nuxt.com/)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Pinia](https://img.shields.io/badge/Pinia-3.x-FFE162?style=flat-square&logo=pinia&logoColor=black)](https://pinia.vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

Aplicación de tableros Kanban profesional y de alto rendimiento, construida con **Nuxt 4**, **TailwindCSS 4** y **DaisyUI**. Pensada para gestionar proyectos sin fricciones y colaborar en tiempo real.

## 🔗 Enlaces

- **Demo en vivo**: https://kanban-saas-frontend.vercel.app
- **Repositorio del backend**: https://github.com/aeam88/kanban-saas-backend

## ✨ Características

- **Gestión de múltiples workspaces**: organiza tus proyectos en espacios de trabajo separados.
- **Tableros Kanban**: columnas y tareas con arrastrar y soltar interactivo usando `vuedraggable`.
- **Autenticación segura**: integración completa con Laravel Sanctum para login y registro.
- **UI optimista**: feedback instantáneo al mover tareas, con sincronización en segundo plano.
- **Sistema de diseño moderno**: hecho con TailwindCSS 4 y DaisyUI para una experiencia premium y responsive.
- **Modo oscuro**: totalmente compatible con el esquema de color del navegador.
- **Notificaciones toast**: sistema integrado para dar feedback al usuario.

## 🛠️ Stack tecnológico

- **Framework**: [Nuxt 4](https://nuxt.com/) (Vue.js 3)
- **Gestión de estado**: [Pinia](https://pinia.vuejs.org/)
- **Estilos**: [TailwindCSS 4](https://tailwindcss.com/) y [DaisyUI](https://daisyui.com/)
- **Íconos**: [Lucide Vue Next](https://lucide.dev/)
- **Drag & Drop**: [VueDraggable](https://github.com/SortableJS/VueDraggable)
- **Cliente HTTP**: [Axios](https://axios-http.com/)
- **Utilidades**: [VueUse](https://vueuse.org/)

## 🧠 Decisiones técnicas

Una versión corta de *cómo* se hicieron las cosas, no solo de *qué* se usó.

### UI optimista con rollback por snapshot

Las mutaciones del tablero actualizan el estado local **primero** y recién después reconcilian con la API, así el drag & drop se siente instantáneo:

1. Antes de mutar, `moveTask()` toma un snapshot profundo de las columnas (`JSON.parse(JSON.stringify(columns.value))`) — hace falta un clon profundo porque los refs de Pinia son objetos reactivos vivos.
2. La tarea se extrae de la columna de origen, se inserta en `newIndex` en la columna destino y se re-indexa `position` en ambas columnas, para que el modelo local quede coherente con lo que espera el backend.
3. Recién ahí se dispara `PATCH /tasks/:id/move`.
4. **Si falla**, se restaura el snapshot (`columns.value = originalColumns`), lo que devuelve la UI al último estado conocido del servidor, y el error se relanza para que quien lo llamó pueda mostrarlo.

El mismo patrón se aplica en `deleteTask` (snapshot profundo de las tareas de la columna), `updateTask` (snapshot de la tarea puntual, incluyendo el responsable resuelto localmente) y `deleteColumn`. La estrategia se elige por operación: las interacciones de **alta frecuencia** (arrastrar, eliminar, editar) son optimistas; las **poco frecuentes o estructurales** (`deleteProject`, `updateProject`) se mantienen pésimas (*pessimistic*), porque la latencia extra es imperceptible y sus modos de fallo son más caros de deshacer.

### Autenticación con Sanctum (tokens Bearer) en Nuxt

- El backend emite un **personal access token de Sanctum**. Como la sesión se basa en token (no en cookie de sesión), no hay superficie de CSRF: ni cookie `XSRF-TOKEN` ni campo `csrf_token` — las peticiones se autorizan únicamente con `Authorization: Bearer <token>`, inyectado por un interceptor de peticiones de Axios en `useApi()`.
- El token vive en un **`useCookie`** de Nuxt y no en `localStorage`: las cookies se pueden leer durante el SSR y sobreviven a un refresco fuerte, así el estado de sesión está disponible en servidor y cliente sin desajuste de hidratación. Lo mismo aplica al usuario cacheado en `auth_user` (`maxAge: 7 días`).
- Al arrancar, `fetchUser()` refresca el perfil en segundo plano desde el `onMounted()` del layout; un `401` limpia ambas cookies, lo que cambia automáticamente `isAuthenticated` (un `computed` sobre el token) y devuelve la UI al estado anónimo.
- El navbar dependiente de autentificación va envuelto en `ClientOnly` y la raíz `/` funciona como gate de rutas del lado del cliente, para mantener sincronizado el marcado de SSR y el del cliente.

### Por qué Pinia y esa forma de los stores

- Un **store estilo setup por contexto acotado**: `auth`, `workspace`, `board`, `toast`, `confirm`. Cada uno posee su estado, sus llamadas a la API y su estado derivado — los componentes nunca llaman a Axios directamente, ejecutan acciones del store. Así la capa de red se puede cambiar y los componentes se mantienen simples.
- El estado derivado vive en el store como `computed`: `filteredColumns` se construye desde `searchQuery` + `filterPriority` + `sortBy` sobre una copia que no muta, por lo que filtrar/ordenar es **siempre reversible** (limpia los inputs y vuelve el orden original) y nunca corrompe `columns`.
- Las necesidades entre stores se resuelven *dentro* de la acción (por ejemplo, `boardStore.updateTask` obtiene el responsable desde `workspaceStore.activeWorkspace`) en vez de importar stores a nivel de módulo, lo que evita dependencias circulares.

### Desafíos y próximos pasos

- **Manejo de errores centralizado**: hoy un `401` se atiende explícitamente en `fetchUser()` y los errores de rollback se relanzan acción por acción. El siguiente paso natural es un interceptor global de *respuestas* de Axios que cierre sesión ante un `401` y muestre un toast en cada operación optimista revertida.
- **Normalización de respuestas**: la API devuelve `{ data }`, `{ project }`, `{ workspaces }` o el payload pelado según el endpoint; los stores hoy normalizan con `response.data?.data || response.data`. Un adaptador tipado pequeño eliminaría esa repetición.
- **Guards de rutas**: la protección es del lado del cliente (redirect en la raíz + layout). Moverla a `definePageMeta({ middleware })` haría que también aplique durante el SSR.
- **Endurecimiento de la cookie del token**: `useCookie('auth_token')` es legible desde JavaScript; pasarla a `httpOnly` exige mover las llamadas a la API detrás de una ruta proxy SSR.

## 📂 Estructura del proyecto

```text
kanban-saas-frontend/
├── app/
│   ├── assets/       # Estilos y assets globales
│   ├── components/   # Componentes reutilizables de UI
│   ├── composables/  # Lógica y hooks compartidos
│   ├── layouts/      # Layouts de la app (Default, Auth, etc.)
│   ├── pages/        # Rutas de la aplicación
│   ├── stores/       # Gestión de estado con Pinia
│   ├── types/        # Interfaces de TypeScript
│   └── app.vue       # Punto de entrada principal
├── public/           # Assets estáticos
├── tests/            # Tests unitarios y de componentes con Vitest
├── nuxt.config.ts    # Configuración de Nuxt
├── vitest.config.ts  # Configuración de Vitest
└── package.json      # Dependencias y scripts
```

## 🚀 Puesta en marcha

### Requisitos previos

- Node.js (v20 o superior)
- npm / pnpm / yarn

### Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/aeam88/kanban-saas-frontend.git
   cd kanban-saas-frontend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Configura las variables de entorno: crea un archivo `.env` en la raíz del proyecto:
   ```env
   NUXT_PUBLIC_API_BASE=http://localhost:8000/api
   ```

### Desarrollo

Inicia el servidor de desarrollo:
```bash
npm run dev
```
La app quedará disponible en `http://localhost:3000`.

## 📦 Producción

Compila la aplicación para producción:
```bash
npm run build
```

Previsualiza la compilación de producción en local:
```bash
npm run preview
```

## 🧪 Testing

Los tests unitarios y de componentes corren con [Vitest](https://vitest.dev/) sobre
[@nuxt/test-utils](https://nuxt.com/docs/getting-started/testing), usando el entorno real
de Nuxt (auto-imports, aliases, componentes) y `happy-dom` como DOM.

```bash
npm test            # corrida única
npm run test:watch  # modo watch
npm run test:types  # type-check del set de tests (vue-tsc, modo strict)
```

```text
tests/
├── tsconfig.json      # tipado strict de los tests (alias `~`, auto-imports de Nuxt)
├── setup.ts           # instancia de Pinia limpia antes de cada test
├── boardStore.spec.ts # UI optimista: movimientos, rollbacks, filtrado y orden
├── authStore.spec.ts  # login, hidratación de sesión, manejo de 401, logout
└── login.spec.ts      # comportamiento de la página de login (acceso demo, feedback de error)
```

Qué cubre:

- **UI optimista**: el tablero se actualiza de inmediato y se verifica el rollback ante
  una llamada a la API que falla (se debe restaurar el estado del tablero, la columna y la tarea).
- **Autenticación**: guardado del token, `isAuthenticated`, `fetchUser()` en segundo plano con
  limpieza ante un `401`, y un `logout()` que limpia la sesión aunque la API falle.
- **UI**: la página de login renderiza, la llave oculta de acceso demo rellena el formulario
  y la alerta de error aparece cuando rechazan las credenciales.

Las llamadas a la API están aisladas: `~/composables/useApi` se mockea por archivo de test con
`vi.mock`, así ningún test toca la red.

## 🎬 Video

https://github.com/user-attachments/assets/8620ef56-0216-4100-9eeb-e636e7e0a9be

## 📄 Licencia

Código disponible para revisión; todos los derechos reservados.

El código fuente se comparte únicamente con fines de evaluación y revisión. No está autorizada
su copia, modificación, despliegue ni distribución sin consentimiento expreso del autor.
