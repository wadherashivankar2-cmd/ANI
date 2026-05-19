# 🔐 AuthFlow — Modern Authentication System

A production-ready authentication system built with **FastAPI**, **React**, **Tailwind CSS**, and **PostgreSQL**.

## ✨ Features

- **JWT Authentication** — Stateless token-based auth with configurable expiration
- **Google OAuth** — "Continue with Google" one-click sign-in
- **bcrypt Password Hashing** — Industry-standard security via passlib
- **Protected Routes** — Client-side route guards with redirect preservation
- **Optional Auth** — Endpoints that work for both guests and logged-in users
- **Modern UI** — Glassmorphism, animations, dark theme, fully responsive
- **Modular Architecture** — Clean separation for easy feature extension

---

## 📁 Project Structure

```
ML_pro/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Environment settings (pydantic-settings)
│   │   ├── dependencies.py      # Auth dependencies (required & optional)
│   │   ├── auth/
│   │   │   ├── jwt_handler.py   # JWT creation & verification
│   │   │   ├── password.py      # bcrypt hashing utilities
│   │   │   └── google_oauth.py  # Google token verification
│   │   ├── database/
│   │   │   ├── connection.py    # SQLAlchemy engine & session
│   │   │   └── models.py       # User ORM model
│   │   ├── routes/
│   │   │   └── auth_routes.py   # All auth API endpoints
│   │   └── schemas/
│   │       └── user_schemas.py  # Pydantic request/response models
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── main.jsx             # React entry point
│   │   ├── App.jsx              # Root component & routing
│   │   ├── index.css            # Global styles & Tailwind
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global auth state management
│   │   ├── services/
│   │   │   ├── api.js           # Axios client with interceptors
│   │   │   └── auth.js          # Auth API service functions
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Auth-aware navigation bar
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── GoogleButton.jsx # Google Sign-In button
│   │   └── pages/
│   │       ├── Home.jsx         # Landing page
│   │       ├── Login.jsx        # Login form
│   │       ├── Signup.jsx       # Registration form
│   │       └── Dashboard.jsx    # Protected dashboard
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites

- **Python 3.10+** — [python.org](https://python.org)
- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **PostgreSQL 14+** — [postgresql.org](https://postgresql.org)

### 1. Database Setup

```sql
-- Open psql or pgAdmin and run:
CREATE DATABASE auth_db;
```

### 2. Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create your .env file from the template
copy .env.example .env    # Windows
# cp .env.example .env    # macOS/Linux

# Edit .env with your database credentials and JWT secret
# Generate a JWT secret: python -c "import secrets; print(secrets.token_hex(32))"

# Start the backend server
uvicorn app.main:app --reload --port 8000
```

The API docs will be available at: **http://localhost:8000/docs**

### 3. Frontend Setup

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Create your .env file
copy .env.example .env    # Windows
# cp .env.example .env    # macOS/Linux

# Start the dev server
npm run dev
```

The frontend will be available at: **http://localhost:5173**

### 4. Google OAuth Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project (or select existing)
3. Go to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth 2.0 Client ID**
5. Set **Application type** to "Web application"
6. Add **Authorized JavaScript origins**: `http://localhost:5173`
7. Copy the **Client ID**
8. Paste it in:
   - `backend/.env` → `GOOGLE_CLIENT_ID`
   - `frontend/.env` → `VITE_GOOGLE_CLIENT_ID`

---

## 🔌 API Endpoints

| Method | Endpoint            | Description                | Auth Required |
|--------|---------------------|----------------------------|---------------|
| POST   | `/api/auth/signup`  | Register a new user        | No            |
| POST   | `/api/auth/login`   | Login with email/password  | No            |
| POST   | `/api/auth/google`  | Login/register with Google | No            |
| GET    | `/api/auth/me`      | Get current user profile   | Yes           |
| POST   | `/api/auth/logout`  | Logout                     | Yes           |
| GET    | `/api/auth/status`  | Check auth status          | Optional      |

---

## 🧩 Extending the System

This architecture is designed to be modular. To add new features:

1. **New model** → Add to `backend/app/database/models.py`
2. **New schemas** → Create in `backend/app/schemas/`
3. **New routes** → Create in `backend/app/routes/` and register in `main.py`
4. **New pages** → Create in `frontend/src/pages/` and add to `App.jsx`
5. **Protected endpoints** → Use `Depends(get_current_user)` dependency
6. **Optional auth** → Use `Depends(get_optional_user)` dependency

---

## 📦 Key Dependencies

**Backend:**
- FastAPI, Uvicorn, SQLAlchemy, Pydantic
- python-jose (JWT), passlib (bcrypt), httpx (Google OAuth)

**Frontend:**
- React 18, React Router v6, Axios
- Tailwind CSS v3, Vite
