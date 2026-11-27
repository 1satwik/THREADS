# THREADS

## Project overview

THREADS is a premium fashion eCommerce platform built with the MERN stack. It provides a storefront for browsing clothing and accessories, customer accounts, and an admin area for viewing the product catalogue.

## Features

### Implemented

- Customer registration, login, and authenticated profile retrieval.
- Product browsing, category filtering, search, and sorting.
- Individual product detail pages.
- Shopping cart with quantity updates and item removal. Cart contents are held in frontend state and do not persist across reloads.
- Admin authentication and a protected dashboard for viewing products.
- Backend admin-only product create, update, and delete API endpoints.

### Planned

- Product create, edit, and delete controls in the admin dashboard. The dashboard currently supports viewing products only.
- Checkout, payment processing, and order management. The checkout control is currently disabled.
- Persistent carts and additional commerce workflows.

## Tech stack

- **Frontend:** React, Vite, React Router, CSS.
- **Backend:** Node.js, Express.
- **Database:** MongoDB with Mongoose.
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) and password hashing with `bcryptjs`.
- **Configuration and middleware:** `dotenv`, `cors`.
- **Package management:** npm.

## Project structure

```text
THREADS/
├── backend/
│   ├── config/          # Database connection setup
│   ├── controllers/     # Authentication and product request handlers
│   ├── middleware/      # Authentication, admin authorization, and error handling
│   ├── models/          # Mongoose User and Product models
│   ├── routes/          # Authentication and product API routes
│   ├── scripts/         # Product seeding and administrative utilities
│   ├── .env.example     # Backend environment variable template
│   ├── server.js        # Express application entry point
│   └── package.json
└── frontend/
    ├── public/          # Static public assets
    ├── src/
    │   ├── components/  # Shared UI and route guards
    │   ├── context/     # Authentication and cart state
    │   ├── data/        # Frontend product data
    │   ├── pages/       # Storefront, account, cart, and admin pages
    │   └── assets/      # Frontend assets
    ├── index.html
    └── package.json
```

## Installation and setup (Windows)

Requirements: Node.js and npm, plus access to a MongoDB database (local or hosted).

1. Open PowerShell in the project root.
2. Create the backend environment file from the provided example and edit it locally:

   ```powershell
   cd .\backend
   Copy-Item .env.example .env
   notepad .env
   ```

   Set the required backend values described below. Keep `.env` private and do not commit it.

3. Install backend dependencies:

   ```powershell
   npm install
   ```

4. In a second PowerShell window, install frontend dependencies:

   ```powershell
   cd C:\path\to\THREADS\frontend
   npm install
   ```

   Replace `C:\path\to\THREADS` with the actual project location. There is currently no frontend `.env.example`; `VITE_API_URL` is optional and defaults to the local backend URL shown below.

## Environment variables

The backend template is [`backend/.env.example`](backend/.env.example). Configure these values in `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection URI used by the backend and administrative scripts. |
| `JWT_SECRET` | Private signing secret for authentication tokens. Use a strong, unique value and keep it out of source control. |
| `JWT_EXPIRES_IN` | Token lifetime; the application defaults to `7d` when unset. |
| `PORT` | Backend listening port; defaults to `5000`. |
| `CLIENT_URL` | Optional frontend origin to allow through the backend CORS configuration. |

The frontend optionally reads `VITE_API_URL`. If unset, it uses `http://localhost:5000/api`. If you set it, use the backend API base URL, ending in `/api`. Vite environment variables are included in client-side code; do not put secrets in frontend variables.

## Running the application

Start the backend from a PowerShell window:

```powershell
cd C:\path\to\THREADS\backend
npm run dev
```

Alternatively, use `npm start` to run the backend without nodemon.

Start the frontend from another PowerShell window:

```powershell
cd C:\path\to\THREADS\frontend
npm run dev
```

Open the local URL printed by Vite. The backend health check is available at `http://localhost:5000/api/health` when using the default port. To create a production frontend bundle, run `npm run build` from `frontend`.

## API overview

The backend API is mounted at `/api`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check. |
| `POST` | `/api/auth/register` | Public | Register with `name`, `email`, and `password`. |
| `POST` | `/api/auth/login` | Public | Log in with `email` and `password`; returns a token and user profile. |
| `GET` | `/api/auth/me` | Authenticated | Return the current user profile. Send the token as `Authorization: Bearer <token>`. |
| `GET` | `/api/products` | Public | List products. Supports `category`, `search`, `gender`, `featured=true`, and `sort` filters. Sort values: `price-asc`, `price-desc`, and `newest`. |
| `GET` | `/api/products/:id` | Public | Retrieve one product by ID. |
| `POST` | `/api/products` | Admin | Create a product. Requires a valid admin bearer token. |
| `PUT` | `/api/products/:id` | Admin | Update a product. Requires a valid admin bearer token. |
| `DELETE` | `/api/products/:id` | Admin | Delete a product. Requires a valid admin bearer token. |

The admin product write routes are available in the backend API; the current dashboard interface does not yet provide controls for them.

## Admin setup

Register a user through the application first. Then, from PowerShell, grant that existing account admin privileges using the backend script:

```powershell
cd C:\path\to\THREADS\backend
npm run make-admin -- admin@example.com
```

Replace the example email with the registered account's email. The script uses `MONGO_URI` from `backend/.env`. Registration does not grant admin privileges; the dashboard is available at `/admin` to authenticated admin users.

## Future improvements

- Add product create, edit, and delete workflows to the admin dashboard.
- Implement checkout, payment processing, and order management.
- Persist cart contents across sessions.
- Add automated tests for frontend flows and API behavior.
- Add production deployment and monitoring guidance.

## License

No repository-wide license file is present. The backend package metadata declares `ISC`; confirm whether that is intended to apply to the entire project before distributing it under that license.
