# Field Nerve Assignment

A full-stack application for managing field-service vendors and work requirements. The Express + Prisma API handles vendor onboarding, document tracking, work-request lifecycle management, and AI-assisted vendor recommendations. A React frontend in `frontend/` provides a dashboard and UI for all operations.

## Features

- **Vendor management** — Create, read, update, and delete vendors with validation for email, category, and status
- **Vendor documents** — Attach and manage compliance documents (Tax Registration, Insurance, Trade License, Safety Certificate, Agreement)
- **Work requirements** — Manage work requests with priority levels, locations, estimated value, and expected start dates
- **Vendor assignment** — Assign approved vendors to specific work requirements
- **Smart recommendations** — Rank vendors by category, location, experience, and rating, then generate a natural-language explanation via LangChain + Google Gemini

## Tech Stack

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Backend      | Node.js, Express 5                  |
| Frontend     | React 19, Vite, React Router          |
| ORM          | Prisma 6                            |
| Database     | PostgreSQL 16 (Docker)              |
| AI           | LangChain + Google Gemini           |

## Project Structure

```
fieldNerveAssignment/
├── controller/
│   ├── vendor.controller.js      # Vendor & document handlers
│   └── workreq.controller.js       # Work requirement & recommendation handlers
├── routes/
│   ├── vendor.routes.js
│   └── workreq.routes.js
├── utils/
│   ├── constants.js                # Validation enums & helpers
│   └── prisma.js                   # Prisma client singleton
├── prisma/
│   ├── schema.prisma               # Database schema
│   └── migrations/                 # Migration history
├── frontend/                       # React SPA (Vite)
├── index.js                        # Application entry point
├── docker-compose.yml              # PostgreSQL container
└── .env.example                    # Environment variable template
```

## Prerequisites

- Node.js 18+
- Docker & Docker Compose
- A [Google AI API key](https://aistudio.google.com/apikey) (required for vendor recommendations)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example env file and update values as needed:

```bash
cp .env.example .env
```

| Variable         | Description                                      | Example                                                              |
| ---------------- | ------------------------------------------------ | -------------------------------------------------------------------- |
| `PORT`           | Server port                                      | `4000`                                                               |
| `DATABASE_URL`   | PostgreSQL connection string                     | `postgresql://postgres:postgres@localhost:5436/fieldnerve?schema=public` |
| `GOOGLE_API_KEY` | Google AI API key for vendor recommendations     | `your-api-key`                                                       |

> **Note:** Docker Compose exposes PostgreSQL on port **5436** (mapped from container port 5432). Make sure `DATABASE_URL` uses the correct host port.

### 3. Start the database

```bash
npm run db:up
```

### 4. Run database migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 5. Start the server

```bash
# Production
npm start

# Development (with file watching)
npm run dev
```

The API will be available at `http://localhost:<PORT>` (default `3000`, or whatever you set in `.env`).

### 6. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server proxies API requests to the backend at `http://localhost:4000`.

### Health check

```bash
curl http://localhost:4000/health
```

Expected response:

```json
{ "status": "ok" }
```

## API Reference

### Vendors

| Method   | Endpoint                  | Description              |
| -------- | ------------------------- | ------------------------ |
| `POST`   | `/vendors`                | Create a vendor          |
| `GET`    | `/vendors`                | List all vendors         |
| `GET`    | `/vendors/:id`            | Get vendor by ID         |
| `PUT`    | `/vendors/:id`            | Update a vendor          |
| `DELETE` | `/vendors/:id`            | Delete a vendor          |
| `POST`   | `/vendors/:id/documents`  | Upload a vendor document |
| `GET`    | `/vendors/:id/documents`  | List vendor documents    |
| `PUT`    | `/vendors/:id/documents`  | Update a vendor document |

#### Create vendor — `POST /vendors`

```json
{
  "name": "Acme Utilities",
  "email": "contact@acme.com",
  "phone": "+1-555-0100",
  "type": "Contractor",
  "category": "Water and Utilities",
  "contactDetails": "John Doe, Operations Manager",
  "operatingLocation": ["New York", "Boston"],
  "rating": 4.5,
  "status": "Approved",
  "experience": 10
}
```

**Valid categories:** `Transportation`, `Energy and Power`, `Water and Utilities`, `Communication`, `Social and Commercial Infrastructure`

**Valid statuses:** `Registered`, `Approved`, `Inactive`

#### Upload document — `POST /vendors/:id/documents`

```json
{
  "documentType": "Insurance",
  "documentUrl": "https://example.com/insurance.pdf",
  "UID": "DOC-12345"
}
```

Either `documentUrl` or `UID` must be provided along with `documentType`.

---

### Work Requirements

| Method   | Endpoint                              | Description                        |
| -------- | ------------------------------------- | ---------------------------------- |
| `POST`   | `/work-requirement`                   | Create a work requirement          |
| `GET`    | `/work-requirement`                   | List all work requirements         |
| `GET`    | `/work-requirement/:id`               | Get work requirement by ID         |
| `PUT`    | `/work-requirement/:id`               | Update a work requirement          |
| `DELETE` | `/work-requirement/:id`               | Delete a work requirement          |
| `POST`   | `/work-requirement/:id/assign-vendor` | Assign a vendor to a work request  |
| `GET`    | `/work-requirement/:id/recommend-vendor` | Get ranked vendor recommendations |

#### Create work requirement — `POST /work-requirement`

```json
{
  "title": "Pipeline Inspection — Zone 4",
  "category": "Water and Utilities",
  "location": "New York",
  "estimatedValue": 50000,
  "priority": "HIGH",
  "expectedStartDate": "2026-07-15T00:00:00.000Z",
  "requiredExperience": 5
}
```

**Valid priorities:** `HIGH`, `MEDIUM`, `LOW`, `CRITICAL`

#### Assign vendor — `POST /work-requirement/:id/assign-vendor`

```json
{
  "vendorId": 1
}
```

#### Recommend vendor — `GET /work-requirement/:id/recommend-vendor`

Returns vendors ranked by a scoring algorithm and an AI-generated explanation for the top match.

**Scoring criteria:**

| Match                        | Points |
| ---------------------------- | ------ |
| Category match               | +8     |
| Operating location match     | +6     |
| Experience meets requirement | +4     |
| Rating (scaled to 5)         | +0–2   |

Only vendors with status `Approved` or `Registered` are considered. Ties are broken by experience, then rating.

Example response:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Acme Utilities",
      "category": "Water and Utilities",
      "score": 18,
      "...": "..."
    }
  ],
  "recommendation": "Acme Utilities is the best match because..."
}
```

## Database Schema

```
Vendor
├── id, name, email (unique), phone, type, category
├── contactDetails, operatingLocation[], rating, status, experience
├── vendorDocuments[]  →  VendorDocument
└── workReqs[]         →  WorkReq

VendorDocument
├── id, vendorId, documentType, documentUrl?, UID?
└── createdAt, updatedAt

WorkReq
├── id, title, category, location, estimatedValue
├── priority (enum), expectedStartDate, requiredExperience?
└── vendorId?  →  Vendor (optional)
```

## Frontend

The React app in `frontend/` includes:

- **Dashboard** — Stats overview, recent work requirements, top-rated vendors
- **Vendors** — List, search, create, edit, delete, and document upload
- **Work Requirements** — Card-based list with filters, full CRUD, vendor assignment, and AI recommendations

| Script (in `frontend/`) | Description              |
| ----------------------- | ------------------------ |
| `npm run dev`           | Start Vite dev server    |
| `npm run build`         | Production build         |
| `npm run preview`       | Preview production build |

Set `VITE_API_URL` in `frontend/.env` to override the default `/api` proxy target (e.g. for production deployments).

## NPM Scripts (Backend)

| Script               | Description                          |
| -------------------- | ------------------------------------ |
| `npm start`          | Start the server                     |
| `npm run dev`        | Start with file watching             |
| `npm run db:up`      | Start PostgreSQL via Docker Compose  |
| `npm run db:down`    | Stop PostgreSQL container            |
| `npm run prisma:generate` | Generate Prisma client          |
| `npm run prisma:migrate`  | Run pending migrations          |
| `npm run prisma:studio`   | Open Prisma Studio (DB GUI)     |

## License

This project was created as a technical assignment.