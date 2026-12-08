<div align="center">

# 💰 Finanzas Personales

**Aplicación web para administrar ingresos, gastos, categorías y presupuestos mensuales.**

Taller 4 – Desarrollo backend y frontend + Base de datos + GitHub + Deploy

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Material UI](https://img.shields.io/badge/Material_UI-9-007FFF?logo=mui&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalable-5A0FC8?logo=pwa&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI_3-85EA2D?logo=swagger&logoColor=black)

### [🌐 Abrir la aplicación](https://t4-proyecto-react.vercel.app) · [📖 Documentación de la API](https://t4-proyectoreact.onrender.com/api/docs)

</div>

---

## 📑 Contenido
- [🚀 Producción](#-producción)
- [👥 Integrantes](#-integrantes)
- [✨ Funcionalidades](#-funcionalidades)
- [🛠️ Stack tecnológico](#️-stack-tecnológico)
- [📁 Estructura del repositorio](#-estructura-del-repositorio)
- [🗄️ Modelo de datos (DER)](#️-modelo-de-datos-der)
- [🌿 Flujo de trabajo (GitFlow)](#-flujo-de-trabajo-gitflow)
- [💻 Instalación local](#-instalación-local)
- [🔐 Variables de entorno](#-variables-de-entorno)
- [🔌 API REST](#-api-rest)
- [📱 PWA (aplicación instalable)](#-pwa-aplicación-instalable)
- [☁️ Despliegue](#️-despliegue)
- [🧪 Pruebas](#-pruebas)
- [📌 Avances (commits)](#-avances-commits)

---

## 🚀 Producción

| | URL |
|---|---|
| 🌐 **Aplicación** (Vercel, instalable como PWA) | https://t4-proyecto-react.vercel.app |
| ⚙️ **API REST** (Render) | https://t4-proyectoreact.onrender.com/api |
| 📖 **Documentación Swagger** | https://t4-proyectoreact.onrender.com/api/docs |
| 💚 **Estado del servidor** | https://t4-proyectoreact.onrender.com/api/health |

🔑 **Usuario de demostración:** `demo@finanzas.app` / `Demo12345`

> [!NOTE]
> El plan gratuito de Render apaga la API tras 15 minutos sin uso: la primera petición puede tardar hasta 1 minuto mientras el servidor despierta.

---

## 👥 Integrantes

| # | Integrante |
|:-:|---|
| 1 | 👤 Jacobo Paniagua |
| 2 | 👤 Braian Quintero |
| 3 | 👤 Elian Mendoza |
| 4 | 👤 Yeison Escobar |
| 5 | 👤 Andres Camilo Cordoba |

---

## ✨ Funcionalidades

| Módulo | Qué permite hacer |
|---|---|
| 🔐 **Autenticación y perfil** | Registro e inicio de sesión con **JWT**, sesión persistente, rutas protegidas, cambio de contraseña y configuración de **moneda** y **presupuesto base** |
| 📊 **Dashboard analítico** | Balance del mes (ingresos vs. gastos), tarjetas **KPI**, gráfico de dona de gastos por categoría, barras de gasto vs. presupuesto y alertas |
| 💸 **Movimientos (CRUD)** | Registrar, editar, eliminar y listar ingresos y gastos con fecha, monto, descripción, tipo y categoría |
| 🔎 **Filtros y búsqueda** | Filtrar por rango de fechas, tipo, categoría y búsqueda por texto, con orden y paginación |
| 🏷️ **Categorías y presupuestos** | Categorías personalizadas con color, límites de gasto mensual por categoría y **alertas visuales** (⚠️ cerca del límite, 🔴 excedido) |
| 🌗 **Interfaz** | 100 % Material UI, diseño **responsive mobile-first** (menú inferior en celular) y **modo claro / oscuro** |
| 📱 **PWA** | Instalable en celular y computador, abre sin conexión y avisa cuando hay una versión nueva |

---

## 🛠️ Stack tecnológico

| Capa | Tecnologías |
|---|---|
| 🎨 **Frontend** | React 19 (Vite) · Material UI · MUI X Charts · React Router · Hooks nativos (`useState`, `useEffect`, `useContext`, `useMemo`) y **Custom Hooks** |
| 📱 **PWA** | `vite-plugin-pwa` (manifiesto + Service Worker con Workbox) |
| ⚙️ **Backend** | Node.js · Express 5 · JWT · Zod (validaciones) · Swagger / OpenAPI 3 · manejo centralizado de errores |
| 🗄️ **Base de datos** | PostgreSQL (Neon) · Prisma ORM con migraciones |
| ☁️ **Despliegue** | Vercel (frontend) · Render (backend) |
| 🧪 **Pruebas** | Vitest + Testing Library (frontend) · `node:test` + Supertest (backend) |

---

## 📁 Estructura del repositorio

```text
T4_ProyectoReact/
├── 📂 backend/                 API REST (arquitectura por módulos)
│   ├── prisma/                 schema.prisma, migraciones y seed.js (datos demo)
│   ├── src/
│   │   ├── config/             variables de entorno y conexión a la BD
│   │   ├── docs/               especificación OpenAPI (Swagger)
│   │   ├── middlewares/        auth (JWT), validate (Zod), errores y 404
│   │   ├── modules/            auth · users · categories · transactions · budgets
│   │   ├── routes/             rutas principales y health check
│   │   └── utils/              JWT, AppError, formatos
│   └── tests/                  pruebas automáticas
└── 📂 frontend/                Aplicación React (Feature-Based Architecture)
    ├── public/                 íconos de la PWA
    └── src/
        ├── app/                rutas de la aplicación
        ├── features/           auth · dashboard · transactions · categories · pwa
        ├── shared/             componentes, hooks, servicios y tema comunes
        └── test/               utilidades y mocks de pruebas
```

### 🧩 Módulos del frontend (`frontend/src`)
Cada *feature* aísla sus propios componentes, páginas, hooks y servicios.

| Carpeta | Contenido |
|---|---|
| `app/` | Rutas (`App.jsx`): públicas (`/login`, `/register`) y privadas protegidas con JWT (`/dashboard`, `/transactions`, `/categories`, `/profile`) |
| `features/auth` | Contexto de sesión (`AuthProvider`, `useAuth`), login, registro, perfil y guardas de rutas |
| `features/transactions` | Listado con filtros, orden y paginación (`useTransactions`), formulario de ingreso/egreso |
| `features/categories` | CRUD de categorías (`useCategories`) y presupuestos por mes con alertas (`useBudgets`) |
| `features/dashboard` | KPIs del mes, dona de gastos, barras gasto vs. presupuesto y alertas (`useDashboard`) |
| `features/pwa` | Botón *Instalar app* (`useInstallPrompt`), aviso sin conexión (`useOnlineStatus`) y aviso de versión nueva del Service Worker |
| `shared/` | Cliente HTTP (`apiClient`), hooks genéricos (`useApi`, `useDebounce`), formato de moneda/fechas y componentes comunes |

---

## 🗄️ Modelo de datos (DER)

```mermaid
erDiagram
    USERS ||--o{ CATEGORIES : "crea"
    USERS ||--o{ TRANSACTIONS : "registra"
    USERS ||--o{ BUDGETS : "define"
    CATEGORIES ||--o{ TRANSACTIONS : "clasifica"
    CATEGORIES ||--o{ BUDGETS : "limita"

    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar currency "COP, USD..."
        decimal monthly_budget "presupuesto base"
        timestamptz created_at
        timestamptz updated_at
    }
    CATEGORIES {
        int id PK
        int user_id FK
        varchar name "UK(user_id, name, type)"
        enum type "INCOME | EXPENSE"
        varchar color
        varchar icon
    }
    TRANSACTIONS {
        int id PK
        int user_id FK
        int category_id FK
        enum type "INCOME | EXPENSE"
        decimal amount "CHECK > 0"
        varchar description
        date date
    }
    BUDGETS {
        int id PK
        int user_id FK
        int category_id FK
        int year
        int month "CHECK 1-12"
        decimal amount "CHECK > 0, UK(category_id, year, month)"
    }
```

### 🔗 Reglas de integridad
- 🗑️ Al eliminar un usuario se eliminan **en cascada** sus categorías, transacciones y presupuestos.
- 🚫 No se puede eliminar una categoría con transacciones (`ON DELETE RESTRICT` → la API responde **409**).
- 📅 Un presupuesto por categoría y mes, solo para categorías de gasto.

---

## 🌿 Flujo de trabajo (GitFlow)

```mermaid
gitGraph
    commit id: "chore(setup)"
    branch develop
    checkout develop
    branch feature/api
    commit id: "endpoints + JWT"
    checkout develop
    merge feature/api
    checkout main
    merge develop id: "feat(api)"
    checkout develop
    branch feature/frontend
    commit id: "módulos + hooks"
    checkout develop
    merge feature/frontend
    checkout main
    merge develop id: "feat(frontend)"
    checkout develop
    branch feature/pwa
    commit id: "manifiesto + SW"
    checkout develop
    merge feature/pwa
    branch feature/produccion
    commit id: "Render + Vercel"
    checkout develop
    merge feature/produccion
    checkout main
    merge develop id: "feat(deploy)"
```

| Rama | Uso |
|---|---|
| 🟢 `main` | Versión estable / producción: **un commit por entrega** (squash merge desde develop) |
| 🔵 `develop-arreglado` | Integración del trabajo del equipo (rama *develop*) |
| 🟣 `feature/*` | Una rama por tarea; se une a develop con **Pull Request** revisado por otro integrante |

---

## 💻 Instalación local

**📋 Requisitos:** Node.js 20 o superior y una base PostgreSQL (Neon o local).

```bash
git clone https://github.com/jacobopv/T4_ProyectoReact.git
cd T4_ProyectoReact
```

### ⚙️ Backend
```bash
cd backend
npm install
npx prisma generate          # genera el cliente de Prisma
cp .env.example .env         # y complete DATABASE_URL y JWT_SECRET
npx prisma migrate deploy    # crea las tablas users, categories, transactions, budgets
npm run db:seed              # opcional: usuario demo@finanzas.app / Demo12345
npm run dev                  # http://localhost:3000  ·  Swagger: http://localhost:3000/api/docs
```

### 🎨 Frontend
```bash
cd frontend
npm install
cp .env.example .env         # VITE_API_URL apunta a la API local
npm run dev                  # http://localhost:5173  (el backend debe estar corriendo)
npm run build                # build de producción en dist/ (incluye el Service Worker)
npm run preview              # sirve el build en http://localhost:4173 para probar la PWA
```

> [!TIP]
> En Windows (PowerShell) use `Copy-Item .env.example .env` en lugar de `cp`.

Con el seed cargado se puede entrar con 🔑 `demo@finanzas.app` / `Demo12345`.

---

## 🔐 Variables de entorno

> [!WARNING]
> Los archivos `.env` **nunca** se suben a GitHub (están en `.gitignore`). Use `.env.example` como plantilla.

### ⚙️ Backend (`backend/.env`)
| Variable | Descripción | Ejemplo |
|---|---|---|
| `NODE_ENV` | `development`, `production` o `test` | `development` |
| `PORT` | Puerto del servidor | `3000` |
| `FRONTEND_URL` | Orígenes permitidos por CORS, separados por coma | `http://localhost:5173` |
| `DATABASE_URL` | Cadena de conexión de PostgreSQL | `postgresql://usuario:clave@host/finanzas?sslmode=require` |
| `JWT_SECRET` | Secreto para firmar los tokens (obligatorio en producción) | cadena aleatoria de 64+ caracteres |
| `JWT_EXPIRES_IN` | Duración del token | `7d` |

### 🎨 Frontend (`frontend/.env`)
| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:3000/api` |

---

## 🔌 API REST

📖 Swagger interactivo en [`/api/docs`](https://t4-proyectoreact.onrender.com/api/docs) (especificación JSON en [`/api/docs.json`](https://t4-proyectoreact.onrender.com/api/docs.json)).

**Cómo probarla en Swagger:** 1️⃣ `POST /auth/login` con el usuario demo → 2️⃣ copie el `token` → 3️⃣ pulse **Authorize** 🔓 y péguelo → 4️⃣ pruebe las rutas protegidas.

| Método | Ruta | Descripción | Auth |
|---|---|---|:-:|
| `POST` | `/api/auth/register` | Registro (crea categorías iniciales) | – |
| `POST` | `/api/auth/login` | Inicio de sesión → token JWT | – |
| `GET` `PATCH` `DELETE` | `/api/users/me` | Perfil, moneda y presupuesto base | 🔒 |
| `PATCH` | `/api/users/me/password` | Cambiar contraseña | 🔒 |
| `GET` `POST` | `/api/categories` | Listar (filtro `type`) / crear categorías | 🔒 |
| `GET` `PUT` `DELETE` | `/api/categories/:id` | Ver / editar / eliminar categoría | 🔒 |
| `GET` `POST` | `/api/transactions` | Listar con filtros (`from`, `to`, `type`, `categoryId`, `q`, paginación) / crear | 🔒 |
| `GET` | `/api/transactions/summary` | Resumen del mes para el dashboard | 🔒 |
| `GET` `PUT` `DELETE` | `/api/transactions/:id` | Ver / editar / eliminar movimiento | 🔒 |
| `GET` `POST` | `/api/budgets` | Presupuestos del mes con alertas / crear | 🔒 |
| `GET` `PUT` `DELETE` | `/api/budgets/:id` | Ver / cambiar monto / eliminar | 🔒 |
| `GET` | `/api/health`, `/api/health/db` | Estado del servidor y de la BD | – |

🔒 = requiere el encabezado `Authorization: Bearer <token>`.

### ❗ Errores
| Código | Significado |
|:-:|---|
| `400` | Datos inválidos (validación con Zod, con detalle por campo) |
| `401` | Sin token o token inválido/vencido |
| `404` | No existe o pertenece a otro usuario |
| `409` | Duplicado o integridad referencial |
| `500` | Error interno |

Formato: `{ "status": "error", "message": "...", "details": [...] }`

---

## 📱 PWA (aplicación instalable)

- 📄 **Manifiesto** `manifest.webmanifest` generado por `vite-plugin-pwa`: nombre, íconos (192, 512 y *maskable*), color `#2e7d32`, modo `standalone` y accesos directos.
- ⚡ **Service Worker** (`sw.js`, Workbox): guarda en caché los recursos estáticos (JS, CSS, HTML, íconos y fuentes), así la app abre aunque no haya conexión. Los datos de la API **no** se guardan en caché (son privados y deben estar al día).
- 📲 **Instalar:** en Chrome/Edge (escritorio o Android) con el botón *Instalar app* de la barra superior; en iPhone, Safari → Compartir → *Agregar a pantalla de inicio*.
- 📴 **Sin conexión:** la app muestra un aviso y vuelve a cargar los datos cuando regresa internet.
- 🔄 **Actualizaciones:** cuando se publica una versión nueva aparece el botón *Actualizar*.
- 🎨 Los íconos salen de `frontend/public/logo.svg`: `npm run generate-pwa-assets`.

> [!NOTE]
> El Service Worker solo se registra con el build (`npm run build` + `npm run preview`, o en Vercel); en `npm run dev` no está activo.

---

## ☁️ Despliegue

### ⚙️ Backend en Render (Web Service)
| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm ci --include=dev && npm run build` (genera Prisma y aplica migraciones) |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Variables | `NODE_ENV=production`, `NODE_VERSION=22`, `DATABASE_URL` (Neon, sin `-pooler`), `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `FRONTEND_URL=https://t4-proyecto-react.vercel.app` |

### 🎨 Frontend en Vercel
| Campo | Valor |
|---|---|
| Root Directory | `frontend` (framework Vite; la configuración está en `frontend/vercel.json`) |
| Variable | `VITE_API_URL=https://t4-proyectoreact.onrender.com/api` |

`vercel.json` redirige todas las rutas a `index.html` (React Router) y evita que el navegador guarde en caché `sw.js`, para que las versiones nuevas lleguen a la app instalada.

### 🗄️ Base de datos
PostgreSQL en **Neon**; las tablas se crean con las migraciones de Prisma durante el build de Render.

---

## 🧪 Pruebas

```bash
cd backend && npm test       # API: rutas, JWT, validaciones, Swagger, CORS y configuración de producción
cd frontend && npm test      # Componentes y Custom Hooks (Vitest + Testing Library)
cd frontend && npm run lint  # ESLint
```

---

## 📌 Avances (commits)

| # | Commit | Contenido |
|:-:|---|---|
| 1️⃣ | `chore(setup)` | Inicialización, estructura Feature-Based, Material UI (tema claro/oscuro) y servidor Express con conexión a PostgreSQL |
| 2️⃣ | `feat(api)` | Modelo relacional con Prisma (migraciones), CRUD de usuarios, categorías, transacciones y presupuestos, autenticación JWT y documentación Swagger |
| 3️⃣ | `feat(frontend)` | Módulos de autenticación, movimientos, categorías/presupuestos y dashboard con Custom Hooks, vistas responsivas en Material UI, gráficos (MUI X Charts) y pruebas con Vitest |
| 4️⃣ | `feat(deploy)` | PWA (manifiesto, íconos y Service Worker con caché de recursos estáticos), despliegue del backend en Render y del frontend en Vercel, y paso a producción |

---

<div align="center">

Hecho con 💚 por el equipo de **Finanzas Personales** · Taller 4 · Diciembre 2026

</div>
