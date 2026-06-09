# ServeU 🚀
### AI-Powered Mess Management & Food Waste Reduction System

ServeU is a complete, production-ready SaaS application designed for hostel messes, PG accommodations, universities, coaching hostels, and private mess operators. It automates attendance logging, tracks kitchen inventory levels dynamically, processes SECURE billing with leaf exclusions and online Razorpay payments, and forecasts next-day requirements using a Scikit-Learn machine learning microservice.

---

## Technical Architecture

- **Frontend**: React.js (Vite, Tailwind CSS, React Router DOM, Recharts, React Hook Form, Lucide Icons)
- **Backend API Gateway**: Node.js & Express.js (Mongoose, JWT authentication, bcrypt hashing, Helmet security headers, API Rate Limiting, PDFKit invoice generation)
- **AI Service**: Python & FastAPI (Pandas, NumPy, Scikit-Learn regression algorithms)
- **Database**: MongoDB Atlas

---

## Directory Structure

```
smartmess-ai/
├── backend/                  # Node.js + Express.js API
│   ├── src/
│   │   ├── config/           # Configurations (DB connection, env loader)
│   │   ├── controllers/      # Business logic controllers (RBAC guarded)
│   │   ├── middleware/       # Auth guards, error logs, rate limiters
│   │   ├── models/           # Mongoose schemas (User, Attendance, Inventory, etc.)
│   │   ├── routes/           # Routing entrypoints
│   │   ├── services/         # PDF generation, Razorpay hook, Cloudinary
│   │   ├── app.js            # Express app bootstrap
│   │   └── seed.js           # Seeding script with mock history
│   ├── package.json
│   └── Dockerfile
├── frontend/                 # React.js + Vite Web Application
│   ├── src/
│   │   ├── components/       # UI (Layouts, responsive Sidebar, Navbar)
│   │   ├── context/          # Auth context, Toast notify context
│   │   ├── pages/            # Core views (dashboards, sheets, billing, AI panel)
│   │   ├── services/         # Axios API connection
│   │   ├── App.jsx           # Routing paths & role guards
│   │   ├── index.css         # Styling (Tailwind v4 themes & animations)
│   │   └── main.jsx
│   ├── package.json
│   └── vercel.json
├── ai-service/               # FastAPI Python AI Microservice
│   ├── app/
│   │   ├── main.py           # FastAPI server endpoints
│   │   ├── predictor.py      # ML model fitting & predictions logic
│   │   └── __init__.py
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml        # Multi-container conductor
└── README.md                 # Setup & guidelines manual
```

---

## Quick Setup Guide

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### 1. Database Configuration
1. The backend is configured to connect to your **MongoDB Atlas cluster**.
2. Verification has been carried out and connection settings are configured in `backend/.env`.

### 2. Run Database Seeding
Connect to the backend directory, install packages, and seed the collection with 15 days of historical logs:
```bash
cd backend
npm install
npm run seed
```

### 3. Start the Backend API
Start the Node.js Express server:
```bash
npm start
```
*The server will run on [http://localhost:5000](http://localhost:5000)*. You can verify it via health checks:
```bash
curl http://localhost:5000/health
```

### 4. Start the FastAPI AI Microservice
Navigate to the `ai-service` directory, install pip dependencies, and start uvicorn:
```bash
cd ../ai-service
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
*The AI service will run on [http://127.0.0.1:8000](http://127.0.0.1:8000)*. You can run health checks:
```bash
curl http://127.0.0.1:8000/health
```

### 5. Start the React Frontend Web App
Navigate to the `frontend` directory, install packages, and spin up the Vite development server:
```bash
cd ../frontend
npm install
npm run dev
```
*The web dashboard will open on [http://localhost:5173](http://localhost:5173)*.

---

## Demo Credentials (Test Users)

Seeding creates the following test profiles with default password: `password123`

1. **System Administrator**
   - **Email**: `admin@serveu.com`
   - **Role**: `admin`
   - **Access**: Total registry audits, bill calculations, menu scheduling, AI dashboards, and announcements.

2. **Mess Supervisor (Staff)**
   - **Email**: `staff@serveu.com`
   - **Role**: `staff`
   - **Access**: Dining attendance sheets, pantry stocks logging, complaints review (read-only).

3. **Students**
   - **Emails**: `student1@serveu.com` to `student5@serveu.com`
   - **Role**: `student`
   - **Access**: Personal calendar charts, invoices payment desk (Razorpay checkout simulator), complaints submission (image uploads), leaves requests, and food ratings.

---

## Core Business Rules Implemented

1. **Day-Based Billing**: Generated invoices calculate total month days minus approved leave request dates. Attendance skips do not affect daily rates, unless student is on approved leave.
2. **Leave Offsets**: Approved student leaves deduct dates from billing and reduce expected attendance counts, preventing over-preparation.
3. **Automated Pantry Depletion**: Marking student meals checks recipes mappings (e.g. 1 student lunch = 200g rice, 50g dal, 100g vegetables) and decreases inventory levels, triggering warnings if stock goes below minimum thresholds.
4. **Online Secured Checkouts**: Full integration with Razorpay. Payment triggers transaction signatures verification, marks invoices as PAID, and refreshes the invoice PDF statically.
