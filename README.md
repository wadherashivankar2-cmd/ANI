# 🌌 ANIDost — Advanced Anime Vault & Deep Personalization Hub

Check out the live website here: [ani-dost.vercel.app](https://ani-dost.vercel.app)

⚡ **The Ultimate Full-Stack Ecosystem for Trackers & Otakus** ⚡

![Backend-FastAPI](https://img.shields.io/badge/Backend-FastAPI_v0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Frontend-React](https://img.shields.io/badge/Frontend-React_v18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Build-Vite](https://img.shields.io/badge/Compiler-Vite_Next-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TanStack-Query](https://img.shields.io/badge/Client_Cache-TanStack_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)
![Database-Supabase](https://img.shields.io/badge/Cloud_Database-Supabase_Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Cache-Redis](https://img.shields.io/badge/Memory_Cache-Upstash_Redis-FF4438?style=for-the-badge&logo=redis&logoColor=white)

---

## 📖 Project Overview & Engineering Introduction

> [!NOTE]
> **ARCHITECTURAL MISSION**
> Modern media tracking platforms frequently suffer from **discovery fatigue** and **sluggish data synchronization**. Users are often forced to wade through generic, unpersonalized homepages, while tracking modifications (like moving an entry from a watch list to a completed archive) are bottlenecked by sequential database round-trips that introduce noticeable user-interface latency. 

**ANIDost** solves these architectural flaws by introducing a high-performance, asynchronous anime tracking and discovery ecosystem. The core philosophy of the platform centers around providing an immediate, highly personalized user experience from the very first interaction. By decoupling the presentation layer from heavy cloud database transactions, ANIDost balances real-time performance with deep user personalization.

The client application features a responsive, dark glassmorphic interface built to optimize screen real estate. It features global analytics trackers, interactive sliders, custom carousels, and independent state-driven dashboards tailored to both anonymous visitors and authenticated power-users.

---

## 🧠 Architectural Theory & System Deep-Dive

To support thousands of simultaneous actions without degrading platform speed, ANIDost implements a **Dual-Layer Caching Topology** paired with a scalable data persistence layer:

### 🔷 1. Client-Side State & Cache Hydration (TanStack Query)
To eradicate redundant network overhead and eliminate jarring loading spinners, the frontend utilizes **TanStack Query (React Query)** as its asynchronous state-management engine.
- **Stale-While-Revalidate (SWR):** TanStack Query intelligently caches API responses (such as the watchlist or recommendation arrays) locally. When a user navigates between views, cached data is rendered instantly, while a background fetch ensures the UI silently updates if server data has changed.
- **Optimistic UI Mutation Machine:** When a user clicks *Mark as Completed*, TanStack Query immediately updates the client cache directly, instantly incrementing the *Completed* dashboard card counter and updating the tracking button state (`O(1)` perceived latency).

> [!IMPORTANT]
> **TRANSACTIONAL FAULT ROLLBACKS**
> If the underlying Axios HTTP request to the FastAPI server fails, TanStack Query catches the exception, fires a targeted visual toast notification (`Network error. Reverted changes.`), and automatically rolls the client cache back to its exact previous source-of-truth state.

### 🔷 2. High-Speed Backend Memory Caching (Upstash Serverless Redis)
Traditional database text queries rely on heavy relational operations like SQL `LIKE` statements, which force a sequential table scan across thousands of database rows, leading to severe latency bottlenecks. 
- **In-Memory Prefix Search Indexing:** On application startup, the FastAPI backend processes raw catalog data, mapping **15,850+ unique anime titles** into **54,953 high-speed string search prefixes**, caching this lookup index in an ultra-low latency Upstash Serverless Redis layer.
- **Optimized Search Caching:** Implemented a Redis-backed search caching layer that stores search prefixes and their corresponding results. Repeated searches are served directly from cache, significantly reducing database load and improving response times from database-bound lookups to single-digit milliseconds for cached queries.
- **Global Feed Caching:** Heavy aggregations, such as the *Trending Now* dashboard slider, are processed intermittently and cached in Redis, preventing repetitive calculation loops on every single user request.

### 🔷 3. Persistent Core Storage & Auth Engine (Supabase Cloud PostgreSQL)
While TanStack Query and Redis govern transient speed, **Supabase** serves as the immutable relational foundation of the platform.
- **Relational Database Integrity:** Running a cloud-hosted PostgreSQL instance, Supabase safely stores persistent user schema records, active watchlist tables, multi-dimensional genre preference vectors, and verified history tables.
- **Frictionless Social Provisioning:** The backend maps native frontend Google OAuth tokens directly into the Supabase security layer, allowing instant user profile creation and session verification without writing custom database bridges.

### 🔷 4. Hybrid Recommendation Matrices & Dual-Token Security
- **Onboarding Seed Pipeline:** New accounts and anonymous guest sessions pass through an initial onboarding gateway requiring a **3-genre affinity selection**. This feeds immediate structural input parameters into the discovery pipeline.
- **Forged for You Engine:** An advanced, algorithmically weighted suggestion compiler running cross-references against both your genre settings and global watch histories.

> [!TIP]
> **SECURITY BOUNDARIES**
> Authenticated member state is isolated using short-lived Access Tokens (30-minute expiration boundaries) coupled with secure long-lived Refresh Token processing loops, keeping access boundaries completely secure. Traditional registration pathways use an automatic backend SMTP configuration layout to securely deliver random OTP (One-Time Password) confirmation codes via email, validating user accounts instantly.

---

## 📁 Project Directory Structure

```text
ML_pro/
├── backend/
│   ├── app/
│   │   ├── main.py             # App initialization, global CORS policies, & core APIRouter bindings
│   │   ├── config.py           # Infrastructure settings (Supabase, Upstash Redis, SMTP App Credentials)
│   │   ├── dependencies.py     # Session injection guards (Guest contexts vs. Access/Refresh Token scopes)
│   │   ├── auth/
│   │   │   ├── jwt_handler.py  # Asymmetric dual-token sign, parsing, and automated expiration logic
│   │   │   ├── password.py     # Multi-layered bcrypt credential cryptography contexts via Passlib
│   │   │   └── google_oauth.py # Google Cloud account integrity verification pipelines
│   │   ├── database/
│   │   │   ├── connection.py   # Cloud PostgreSQL connection engine initialization
│   │   │   └── models.py       # User tables, Vault states, Onboarding profiles, & Relation mappings
│   │   ├── routes/
│   │   │   ├── auth_routes.py  # Registration, Session Login, Google social processing, and OTP handshakes
│   │   │   ├── vault_routes.py # Vault collection management (Plan to Watch / Completed transitions)
│   │   │   └── rec_routes.py   # Hybrid engines (Forged, Alchemist, Onboarding seed compilers)
│   │   └── schemas/
│   │       └── user_schemas.py # Direct Pydantic validation structures (Data Transfer Objects)
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── main.jsx            # DOM compiler mount interface
│   │   ├── App.jsx             # View router tree & global route protection wrappers
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Global security tracking context (Dual Token & Guest token lifecycle)
│   │   ├── services/
│   │   │   ├── api.js          # Unified Axios instances with optimistic fault-reversion interceptors
│   │   │   └── auth.js         # Abstracted backend endpoint API maps
│   │   ├── components/
│   │   │   ├── Navbar.jsx      # Dynamic navigation layer exhibiting context-specific state
│   │   │   ├── ProtectedRoute.jsx # Structural page blocking logic
│   │   │   └── GoogleButton.jsx # Unified social authentication interaction interface
│   │   └── pages/
│   │       ├── Home.jsx        # Glassmorphic entry interface
│   │       ├── Onboarding.jsx  # 3-Genre selection workspace (Cold-start initializer)
│   │       ├── Login.jsx       # Standard credential verification workflow
│   │       ├── Signup.jsx      # Email validation wrapper with live OTP entry layout
│   │       └── Dashboard.jsx   # Personalized Anime Vault and recommendation panels
│   ├── package.json
│   └── .env
└── README.md

🔌 Unified API Routing Interface
🔐 Authentication, Validation, & Guest Control
🟢 POST /api/auth/signup

Description: Provisions profile records and dispatches transaction verification OTP.

Security Context: Public (None).

🟢 POST /api/auth/verify-otp

Description: Validates target register code token to activate account boundaries.

Security Context: Public (None).

🟢 POST /api/auth/login

Description: Traditional credential handshake; issues standard secure dual-token pairings.

Security Context: Access + Refresh Tokens.

🟢 POST /api/auth/google

Description: Validates incoming Google social authentication payloads and provisions credentials.

Security Context: Access + Refresh Tokens.

🔵 GET /api/auth/me

Description: Hydrates frontend application layouts with verified active profile records.

Security Context: Requires valid Access Token.

🍿 Discovery, Onboarding, & Engine Channels
🟢 POST /api/v1/cold-start/preferences

Description: Maps 3 structural genres to build an initial interaction weights user profile.

Security Context: Guest Context or Access Token.

🔵 GET /api/v1/public/trending

Description: Pulls global index layouts optimized via general system tracking activity weights.

Security Context: Guest Context or Access Token.

🔵 GET /api/v1/recommendations/forged

Description: Generates personalized content streams using custom algorithmic models.

Security Context: Requires valid Access Token.

🔵 GET /api/v1/recommendations/alchemist

Description: Streams spotlight content compiled using verified global reviewer metadata.

Security Context: Open / Public.

🗄️ Vault Table Control
🔵 GET /api/watchlist/{user_id}

Description: Gathers the active user dataset matching personal vault tracking profiles.

Security Context: Requires valid Access Token.

🟢 POST /api/watchlist/update

Description: Modifies and toggles active item states between Plan to Watch and Completed schemas.

Security Context: Requires valid Access Token.

🔴 DELETE /api/watchlist/{anime_id}

Description: Discards a target entry completely from the user's relational tracking matrix rows.

Security Context: Requires valid Access Token.

🛠️ Infrastructure Overview
[!CAUTION]
PRODUCTION ENGINE MAP

Framework Core: FastAPI (Asynchronous Python ASGI Web Hub)

Compilation Engine: React 18 bundled via ultra-low latency Vite infrastructure

Client-Side Cache Engine: TanStack Query (Query client runtime & mutation cache manager)

Relational Backend Database: Supabase Cloud PostgreSQL Cluster

High-Speed Cache Layer: Upstash Serverless Redis (Prefix index execution framework)

Messaging Node: Automated SMTP Gmail App Integration pipeline (OTP infrastructure)
