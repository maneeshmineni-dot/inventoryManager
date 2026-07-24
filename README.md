# AI-Powered Inventory Demand Forecasting Assistant

A production-grade, full-stack Generative AI application built with **React.js**, **Node.js (Express)**, **Supabase (PostgreSQL)**, and **Google Gemini 2.5 API** designed to help business managers monitor stock position, explain demand drivers, simulate risk scenarios, and automate replenishment planning.

---

## 🌟 Key Features

### 1. 🛡️ Inventory Manager Access & Authentication
- User registration, login, and profile management with **bcrypt** password hashing and **JSON Web Tokens (JWT)**.
- Role-based authorization (`planner`, `approver`, `admin`) with assigned fulfillment locations.
- Protected inventory dashboard and profile page.

### 2. 📊 Demand Forecasting & Replenishment Workflow
- Comprehensive product catalog management with parameters: SKU, category, supplier, unit cost, price, lead time days, warehouse location, minimum stock, reorder point, target stock, safety stock, and current stock.
- Import and record 30-day stock movements (sales, returns, restocks, promotions, and seasonal events).
- Automatic inventory status classification: **Fast-moving**, **Slow-moving**, **Critical Low-stock**, **Reorder Triggered**, **Overstocked Risk**, and **Obsolete items**.
- AI Demand Forecast generator powered by **Google Gemini API**:
  - Calculates daily run-rate velocity, projects horizon demand, and predicts stockout dates.
  - Formulates replenishment proposals (suggested order quantity, recommended order date, estimated purchase cost).
  - Approver decision workflow: **Approve**, **Edit Quantity**, or **Reject** replenishment proposals.
  - Formulates Gemini AI forecast assumptions, anomaly observations, planner clarification questions, and step-by-step action plans.

### 3. 🧪 Forecast Scenario Stress Simulator
- Interactive scenario simulator for stress-testing inventory positions:
  - **Stockout Risk**: Sudden demand spike (+10% to +200%).
  - **Overstock Risk**: Market demand slump (-10% to -80%).
  - **Seasonal Peak**: Holiday sales / promotional surge.
  - **Supply Chain Delay**: Supplier lead time delays (+3 to +45 days).
- Evaluates simulated days to stockout, financial risk exposure ($), stress test risk rating (`CRITICAL`, `HIGH`, `MODERATE`), and recommended mitigation strategies.

### 4. 📁 Search, Filter, Export & Audit Logs
- Real-time search across products, SKUs, forecasts, and order records.
- Filter by category, warehouse, and risk level.
- **Export CSV** inventory catalog reports.
- **Export JSON** forecast audit trail and replenishment decision archives.

---

## 🏗️ Technology Stack

- **Frontend**: React.js (Vite), React Router v6, Tailwind CSS, Lucide Icons, Recharts (visual data charts).
- **Backend**: Node.js, Express.js, JWT, bcryptjs, Zod validation.
- **Database**: **Supabase (PostgreSQL)** with embedded pure-JS fallback for instant local execution.
- **Generative AI**: **Google Gemini API** (`@google/generative-ai`) invoked exclusively from the backend.

---

## 📁 Repository Structure

```
d:\workshop\
├── server/
│   ├── src/
│   │   ├── index.js               # Express server entry point
│   │   ├── config/
│   │   │   ├── db.js              # Supabase PostgreSQL client & local fallback
│   │   │   └── supabase.js
│   │   ├── database/
│   │   │   ├── supabase_schema.sql # Supabase PostgreSQL migration script
│   │   │   ├── dbAdapter.js       # Query adapter for Supabase & local store
│   │   │   └── seed_data.js       # Seed dataset (demo users, products, movements)
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification & role middleware
│   │   │   └── errorHandler.js    # Centralized error handler
│   │   ├── routes/
│   │   │   ├── auth.js            # /api/auth (register, login, me)
│   │   │   ├── products.js        # /api/products (CRUD, movements)
│   │   │   ├── forecasts.js       # /api/forecasts (generate AI forecast, decisions)
│   │   │   ├── scenarios.js       # /api/scenarios (stress simulator)
│   │   │   └── dashboard.js       # /api/dashboard (stats, AI executive summary)
│   │   └── services/
│   │       └── geminiService.js   # Google Gemini 2.5 API integration
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/            # Navbar, Sidebar, KPICard, ProtectedRoute
│   │   ├── context/               # AuthContext.jsx
│   │   ├── pages/                 # Login, Register, Dashboard, ProductsPage, ForecastPage, ScenarioPage, HistoryPage, ProfilePage
│   │   ├── services/              # API Axios client
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json                   # Root package runner
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### 2. Environment Configuration
Copy `.env.example` in `server/` to `server/.env`:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
JWT_SECRET=super_secret_jwt_key_inventory_2026
SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-gemini-api-key
```

*Note: If `SUPABASE_URL` or `GEMINI_API_KEY` are left empty, the application automatically uses its pure-JS fallback engine so all features remain 100% interactive out of the box!*

### 3. Database Migration (Supabase)
To set up tables in Supabase:
1. Open your **Supabase Dashboard** -> **SQL Editor**.
2. Copy and execute the SQL script located at `server/src/database/supabase_schema.sql`.

### 4. Install Dependencies & Run

#### Option A: Run concurrently from root
```bash
# Install root, backend, and frontend packages
npm run dev
```

#### Option B: Run individually
**Backend**:
```bash
cd server
npm install
npm run dev
```
*Backend listens on http://localhost:5000*

**Frontend**:
```bash
cd client
npm install
npm run dev
```
*Frontend opens on http://localhost:5173*

---

## 🔑 Demo Login Credentials

The system seeds default accounts upon first boot:

| Role | Email | Password | Access |
|---|---|---|---|
| **Inventory Manager** | `planner@inventory.com` | `password123` | Forecast generation, stock movements, product parameters |
| **Supply Chain Director** | `approver@inventory.com` | `password123` | Proposal approval/rejection, scenario stress tests |

---

## 🤖 Gemini Generative AI Integration Details

The **Google Gemini API** (`@google/generative-ai`) is called strictly from the Node.js Express backend (`server/src/services/geminiService.js`). 

### Key AI Functions:
1. **`generateDemandForecast`**: Analyzes multi-dimensional product metrics (current stock, min/max reorder levels, supplier lead time, historical 30-day run rate) to produce structured JSON demand forecasts, stockout dates, planner questions, and replenishment PO recommendations.
2. **`generateScenarioAnalysis`**: Evaluates financial exposure and stockout time under simulated demand surges, sales slumps, or supplier delays.
3. **`generateInventoryPositionSummary`**: Generates executive takeaways across the full portfolio for high-level decision makers.

---

## 📜 License

MIT License - Developed for AI-Powered Inventory Demand Forecasting.
