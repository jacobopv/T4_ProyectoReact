# Finanzas Personales

Aplicación web para administrar ingresos, egresos, categorías y presupuestos mensuales.
Taller 4 – Desarrollo backend y frontend + DB + GitHub + Deploy.

## Producción
| | URL |
|---|---|
| Aplicación (Vercel, instalable como PWA) | https://t4-proyecto-react.vercel.app |
| API (Render) | https://t4-proyectoreact.onrender.com/api |
| Documentación Swagger | https://t4-proyectoreact.onrender.com/api/docs |

Usuario de demostración: `demo@finanzas.app` / `Demo12345`.
> El plan gratuito de Render apaga la API tras 15 minutos sin uso: la primera petición puede tardar hasta 1 minuto.

## Integrantes
- Integrante 1 – Jacobo Paniagua
- Integrante 2 – Braian Quintero
- Integrante 3 – Elian Mendoza
- Integrante 4 – Yeison Escobar
- Integrante 5 – Andres Camilo Cordoba

## Stack
- Frontend: React (Vite) + Material UI + PWA
- Backend: Node.js + Express 5 + Prisma ORM + JWT + Zod + Swagger (OpenAPI 3)
- Base de datos: PostgreSQL (Neon)
- Despliegue: Vercel (frontend) y Render (backend)

## Estructura del repositorio
- `backend/` → API REST (arquitectura por módulos: `src/modules/auth`, `users`, `categories`, `transactions`, `budgets`)
- `backend/prisma/` → modelo relacional (`schema.prisma`), migraciones y datos de demostración (`seed.js`)
- `frontend/` → aplicación React (Feature-Based Architecture)
- `docs/API.md` → documentación de los endpoints con ejemplos

## Modelo de datos (DER)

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

Reglas de integridad:
- Al eliminar un usuario se eliminan en cascada sus categorías, transacciones y presupuestos.
- No se puede eliminar una categoría con transacciones (`ON DELETE RESTRICT` → la API responde 409).
- Un presupuesto por categoría y mes; solo para categorías de gasto.

## Flujo de trabajo (GitFlow)
- `main`: versión estable / producción (1 commit por entrega)
- `develop`: integración del trabajo del equipo
- `feature/*`: una rama por tarea, se une a `develop` con Pull Request

## Instalación local

Requisitos: Node.js 20 o superior y una base PostgreSQL (Neon o local).

### Backend
```bash
cd backend
npm install
npx prisma generate          # genera el cliente de Prisma
cp .env.example .env         # y complete DATABASE_URL y JWT_SECRET
npx prisma migrate deploy    # crea las tablas users, categories, transactions, budgets
npm run db:seed              # opcional: usuario demo@finanzas.app / Demo12345
npm run dev                  # http://localhost:3000  ·  Swagger: http://localhost:3000/api/docs
npm test                     # pruebas automáticas (node:test + supertest)
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env         # VITE_API_URL apunta a la API local
npm run dev                  # http://localhost:5173  (el backend debe estar corriendo)
npm test                     # pruebas de componentes y hooks (Vitest + Testing Library)
npm run lint                 # ESLint
npm run build                # build de producción en dist/
```

Con el seed cargado se puede entrar con `demo@finanzas.app` / `Demo12345`.

### Módulos del frontend (`frontend/src`)
| Carpeta | Contenido |
|---|---|
| `app/` | Rutas (`App.jsx`): públicas (`/login`, `/register`) y privadas protegidas con JWT (`/dashboard`, `/transactions`, `/categories`, `/profile`) |
| `features/auth` | Contexto de sesión (`AuthProvider`, `useAuth`), login, registro, perfil y guardas de rutas |
| `features/transactions` | Listado con filtros, orden y paginación (`useTransactions`), formulario de ingreso/egreso |
| `features/categories` | CRUD de categorías (`useCategories`) y presupuestos por mes con alertas (`useBudgets`) |
| `features/dashboard` | KPIs del mes, dona de gastos, barras gasto vs. presupuesto y alertas (`useDashboard`) |
| `features/pwa` | Botón *Instalar app* (`useInstallPrompt`), aviso sin conexión (`useOnlineStatus`) y aviso de versión nueva del Service Worker |
| `shared/` | Cliente HTTP (`apiClient`), hooks genéricos (`useApi`, `useDebounce`), formato de moneda/fechas y componentes comunes |

## Variables de entorno

### Backend (`backend/.env`)
| Variable | Descripción | Ejemplo |
|---|---|---|
| `NODE_ENV` | `development`, `production` o `test` | `development` |
| `PORT` | Puerto del servidor | `3000` |
| `FRONTEND_URL` | Orígenes permitidos por CORS, separados por coma | `http://localhost:5173` |
| `DATABASE_URL` | Cadena de conexión de PostgreSQL | `postgresql://usuario:clave@host/finanzas?sslmode=require` |
| `JWT_SECRET` | Secreto para firmar los tokens (obligatorio en producción) | cadena aleatoria de 64+ caracteres |
| `JWT_EXPIRES_IN` | Duración del token | `7d` |

### Frontend (`frontend/.env`)
| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:3000/api` |

## API REST (backend)

Swagger interactivo en `/api/docs` (especificación JSON en `/api/docs.json`). Documentación con ejemplos en [`docs/API.md`](docs/API.md).

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Registro (crea categorías iniciales) | – |
| POST | `/api/auth/login` | Inicio de sesión → token JWT | – |
| GET / PATCH / DELETE | `/api/users/me` | Perfil, moneda y presupuesto base | JWT |
| PATCH | `/api/users/me/password` | Cambiar contraseña | JWT |
| GET / POST | `/api/categories` | Listar (filtro `type`) / crear categorías | JWT |
| GET / PUT / DELETE | `/api/categories/:id` | Ver / editar / eliminar categoría | JWT |
| GET / POST | `/api/transactions` | Listar con filtros (`from`, `to`, `type`, `categoryId`, `q`, paginación) / crear | JWT |
| GET | `/api/transactions/summary` | Resumen del mes para el dashboard | JWT |
| GET / PUT / DELETE | `/api/transactions/:id` | Ver / editar / eliminar movimiento | JWT |
| GET / POST | `/api/budgets` | Presupuestos del mes con alertas / crear | JWT |
| GET / PUT / DELETE | `/api/budgets/:id` | Ver / cambiar monto / eliminar | JWT |
| GET | `/api/health`, `/api/health/db` | Estado del servidor y de la BD | – |

Errores: 400 (validación), 401 (sin token o token inválido), 404 (no existe o es de otro usuario), 409 (duplicado o integridad referencial), 500 (error interno). Formato: `{ "status": "error", "message": "...", "details": [...] }`.

## Avances (commits)
1. `chore(setup)`: inicialización, estructura Feature-Based, Material UI (tema claro/oscuro) y servidor Express con conexión a PostgreSQL.
2. `feat(api)`: modelo relacional con Prisma (migraciones), CRUD de usuarios, categorías, transacciones y presupuestos, autenticación JWT y documentación Swagger.
3. `feat(frontend)`: módulos de autenticación, movimientos, categorías/presupuestos y dashboard con Custom Hooks, vistas responsivas en Material UI, gráficos (MUI X Charts) y pruebas con Vitest.
4. `feat(deploy)`: PWA (manifiesto, íconos y Service Worker con caché de recursos estáticos), despliegue del backend en Render y del frontend en Vercel, y paso a producción.

## PWA (aplicación instalable)
- Manifiesto `manifest.webmanifest` generado por `vite-plugin-pwa`: nombre, íconos (192, 512 y *maskable*), color `#2e7d32`, modo `standalone` y accesos directos.
- Service Worker (`sw.js`, Workbox): guarda en caché los recursos estáticos (JS, CSS, HTML, íconos y fuentes), así la app abre aunque no haya conexión. Los datos de la API **no** se guardan en caché (son privados y deben estar al día).
- Instalar: en Chrome/Edge (escritorio o Android) con el botón *Instalar app* de la barra superior; en iPhone, Safari → Compartir → *Agregar a pantalla de inicio*.
- Los íconos salen de `frontend/public/logo.svg`: `npm run generate-pwa-assets`.
- La PWA solo funciona con el build (`npm run build` + `npm run preview`, o en Vercel); en `npm run dev` no se registra el Service Worker.

## Despliegue
### Backend en Render (Web Service)
| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm ci --include=dev && npm run build` (instala Prisma, lo genera y aplica migraciones) |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Variables | `NODE_ENV=production`, `DATABASE_URL` (Neon, sin `-pooler`), `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `FRONTEND_URL=https://t4-proyecto-react.vercel.app` |

### Frontend en Vercel
| Campo | Valor |
|---|---|
| Root Directory | `frontend` (framework Vite; la configuración está en `frontend/vercel.json`) |
| Variable | `VITE_API_URL=https://t4-proyectoreact.onrender.com/api` |

`vercel.json` redirige todas las rutas a `index.html` (React Router) y evita que el navegador guarde en caché `sw.js`, para que las versiones nuevas lleguen a la app instalada.
