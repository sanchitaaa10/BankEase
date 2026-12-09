# BankEase – Banking Management System

> **Educational Simulation Notice:** BankEase is an academic full-stack banking simulation. It uses mock accounts and simulated balances only. Never connect it to real banking networks or process real money.

---

## 1. Project Overview
BankEase is a full-stack web application built with **React (Vite)**, **Node.js / Express**, and **MySQL** that simulates core retail banking operations for customers and administrative oversight for bank administrators.

## 2. Features
### Customer Features
- **Secure Registration & Login:** Password hashing with bcrypt, JWT authentication (HTTP-only cookie + Bearer token support), role-based routing.
- **Customer Dashboard:** Live total balance, account number, transaction count, account status, quick actions, and recent transactions.
- **Account Details:** View customer name, account number, account type, status, opening date, available balance, and demo bank code (`BNKE0004010`).
- **Atomic Fund Transfers:** MySQL `InnoDB` transactions with `SELECT ... FOR UPDATE` row locking (ordered deterministically to prevent deadlocks), balance validation, active status checks, and `Idempotency-Key` duplicate-submission protection.
- **Transaction History:** Search by transaction ID or description, filter by `CREDIT`/`DEBIT`, status, date range, and paginate results.
- **Personal Profile:** View and update permitted personal details (full name and phone number).

### Administrator Features
- **Admin Dashboard:** Real-time metrics (Total Customers, Active/Inactive Accounts, Total Transactions, Simulated Transfer Volume) and interactive Recharts visualizations.
- **Customer Management:** Search, filter by status, create customer accounts, edit customer details, inspect details, and activate/deactivate accounts with confirmation dialogs.
- **Transaction Monitoring:** Audit-only, read-only view of all platform transactions with search, type, status, and date filters.

## 3. Technology Stack
- **Frontend:** React 18, Vite, React Router DOM, Axios, Lucide React, Recharts, CSS3
- **Backend:** Node.js, Express.js, MySQL2, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `express-rate-limit`, `helmet`, `cors`, `cookie-parser`
- **Database:** MySQL 8+ (`bankease_db`)
- **Testing:** Selenium WebDriver, Cypress, Apache JMeter, Postman

## 4. Architecture
- **Frontend (`frontend/`):** Modular SPA with `AuthContext`, Axios service layer (`src/services/`), reusable UI components (`src/components/`), and role-protected routes (`ProtectedRoute.jsx`).
- **Backend (`backend/`):** Layered Express REST API (`routes/` -> `middleware/` -> `controllers/` -> `services/` -> `config/db.js`).
- **Database (`backend/database/`):** Normalized MySQL schema with foreign keys, check constraints, and indexes.

## 5. Database Schema (`bankease_db`)
- `users`: `id`, `full_name`, `email` (unique), `phone`, `password_hash`, `role` (`CUSTOMER` / `ADMIN`), `created_at`, `updated_at`
- `accounts`: `id`, `user_id` (FK), `account_number` (unique), `account_type`, `balance` (`DECIMAL(15,2)`), `status` (`ACTIVE` / `INACTIVE`), `created_at`, `updated_at`
- `transactions`: `id`, `reference_id` (unique), `sender_account_id` (FK), `receiver_account_id` (FK), `amount` (`DECIMAL(15,2)`), `transaction_type` (`DEBIT` / `CREDIT`), `description`, `status`, `created_at`
- `transfer_requests`: `id`, `idempotency_key` (unique), `user_id` (FK), `reference_id`, `request_status`, `created_at`

## 6. Folder Structure
```text
BankEase/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── middleware/
│   ├── routes/
│   ├── services/transferService.js
│   ├── utils/generateAccountNumber.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── postman/BankEase.postman_collection.json
├── tests/
│   ├── cypress/
│   ├── jmeter/BankEase_100_Users.jmx
│   └── selenium/
└── README.md
```

## 7. Prerequisites
- Node.js v18+ (tested with v22.21.0)
- npm v9+
- MySQL Server 8.0+ (or 9.x)

## 8. Installation Instructions
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

## 9. Environment Configuration
Create `backend/.env` from `backend/.env.example`:
```bash
cp backend/.env.example backend/.env
```
Update `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET` in `backend/.env` with your local MySQL credentials.

## 10. Database Setup
Run the schema script in MySQL:
```bash
mysql -u root -p < backend/database/schema.sql
```

## 11. Seed Data Instructions
Populate demo admin, 3 demo customers, and sample transactions:
```bash
cd backend
npm run seed
```

## 12. How to Run Backend
```bash
cd backend
npm run dev
# Runs on http://localhost:5001
```

## 13. How to Run Frontend
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

## 14. Demo Login Credentials (Local Demonstration Only)
- **Admin:** `admin@bankease.demo` / `Admin@1234`
- **Customer 1 (Aarav Sharma, Acc `401000001001`):** `aarav.sharma@bankease.demo` / `Demo@1234`
- **Customer 2 (Maya Lin, Acc `401000001002`):** `maya.lin@bankease.demo` / `Demo@1234`
- **Customer 3 (Liam OConnor, Acc `401000001003`):** `liam.oconnor@bankease.demo` / `Demo@1234`

## 15. API Documentation
- `POST /api/auth/register` — Register a new customer and create a savings account
- `POST /api/auth/login` — Authenticate and receive JWT cookie + token
- `POST /api/auth/logout` — Clear auth cookie
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/accounts/my-account` — Get customer account summary & recent 5 transactions
- `GET /api/accounts/balance` — Get current account balance
- `POST /api/transfers` — Execute atomic fund transfer (`Idempotency-Key` header supported)
- `GET /api/transfers/:referenceId` — Fetch transfer receipt
- `GET /api/transactions` — Paginated, filterable customer transaction history
- `GET /api/transactions/:id` — Single transaction detail
- `GET /api/profile` / `PUT /api/profile` — View and update customer profile
- `GET /api/admin/dashboard` — Admin analytics & chart datasets
- `GET /api/admin/customers` / `POST /api/admin/customers` / `PUT /api/admin/customers/:id` / `PATCH /api/admin/customers/:id/status` — Customer management
- `GET /api/admin/transactions` — Admin transaction monitoring

## 16. Testing Instructions
### Postman
Import `postman/BankEase.postman_collection.json` into Postman and ensure the backend is running on `http://localhost:5001`.

### Selenium (5 Test Cases)
```bash
cd tests/selenium
npm install
npm test
```

### Cypress (1 E2E Test Case)
```bash
cd tests/cypress
npx cypress run --project .
```

### Apache JMeter (100 Concurrent Users)
Open `tests/jmeter/BankEase_100_Users.jmx` in JMeter GUI or run headless:
```bash
jmeter -n -t tests/jmeter/BankEase_100_Users.jmx -l results.jtl
```

## 17. Known Limitations
- Password reset ("Forgot password?") is a UI placeholder in this local academic simulation and does not send emails.
- Both HTTP-only cookie and `localStorage` Bearer token are supported for local API/JMeter/Postman testing convenience; in a strict production deployment, rely exclusively on `httpOnly` `Secure` cookies with CSRF tokens.
- All balances and transfers are educational simulations only.
