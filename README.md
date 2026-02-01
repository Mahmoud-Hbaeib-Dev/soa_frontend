# Maybadal Il Mood Ken Il Food — Frontend

React frontend for the Maybadal Il Mood Ken Il Food backend (API Gateway at `http://localhost:9000`).

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

App runs at **http://localhost:5173**. API calls are proxied to the gateway via Vite (`/api` → `http://localhost:9000`). Ensure the backend (Eureka, API Gateway, Menu Service, Commande Service, Parametrage Service, and optionally Communication Service) is running.

## Build

```bash
npm run build
npm run preview   # preview production build
```

## How to connect

### As **client** (customer)

1. Start the frontend: `npm run dev` → open **http://localhost:5173**
2. **Register:** click *Inscription* (or go to `/register`), fill nom, prénom, email, password, etc., then submit.
3. **Login:** click *Connexion* (or go to `/login`), enter your **email** and **password**, then submit.
4. Once connected, you can browse the menu, add to cart, and place orders. Your session is stored in the browser (localStorage).

There is no pre-created client account: create one via *Inscription*.

### As **admin**

The frontend has **no admin panel**. The backend defines one in-memory admin user in the **Parametrage Site Service** (for future use or direct API calls):

| Role  | Email               | Password           |
|-------|---------------------|--------------------|
| ADMIN | `nazzouha@gmail.com` | `nazzouha assoulaa` |

That account is used for HTTP Basic auth on the parametrage APIs (caisses, parameters, non-disponibilités). To use it you would call those APIs directly (e.g. with Postman) with Basic auth; the React app does not use or show an admin interface.

---

## Features

- **Home** — Hero and short feature overview
- **Menu** — Categories, plats, supplements; add to cart
- **Login / Register** — Client auth (stored in `localStorage`)
- **Cart** — Review items, change quantity, place order (requires login)
- **Contact** — Contact form (POST `/api/contact`)

## Stack

- React 18, React Router 6, Vite 5
- CSS modules + CSS variables (dark theme)
