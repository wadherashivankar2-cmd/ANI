# 🌌 ANIDost — Advanced Anime Vault & Deep Personalization Hub

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React_18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Build-Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Redis](https://img.shields.io/badge/Cache-Upstash_Redis-FF4438?style=flat-square&logo=redis&logoColor=white)](https://upstash.com/)

---

## 📖 Project Overview & Engineering Introduction

Modern media tracking platforms frequently suffer from **discovery fatigue** and **sluggish data synchronization**. Users are often forced to look through generic, unpersonalized homepages, while tracking modifications (like moving an entry from a watch list to a completed archive) are bottle-necked by sequential database round-trips that introduce noticeable user-interface latency. 

**ANIDost** solves these architectural flaws by introducing a high-performance, asynchronous anime tracking and discovery ecosystem. The core philosophy of the platform centers around providing an immediate, highly personalized user experience from the very first interaction. By decoupling the presentation layer from heavy cloud database transactions, ANIDost balances real-time performance with deep user personalization.

The client application features a responsive, dark glassmorphic interface built to optimize screen real estate. It features global analytics trackers, interactive sliders, custom carousels, and independent state-driven dashboards tailored to both anonymous visitors and authenticated power-users.

---

## 🧠 Architectural Theory & System Deep-Dive

To support thousands of simultaneous actions without degrading platform speed, ANIDost implements four core software engineering patterns:

### 1. In-Memory Prefix Search Trie Indexing
Traditional database text queries rely on heavy relational operations like SQL `LIKE %query%` statements, which force a sequential table scan across thousands of database rows, leading to severe latency bottlenecks. 

ANIDost completely bypasses this by constructing a pre-computed **Prefix Search Tree (Trie Map)** on application startup. 
* The system pulls the baseline catalog data and maps **15,850+ unique anime titles** into **54,953 high-speed string search prefixes**.
* This prefix index map is cached in-memory using an **Upstash Serverless Redis** execution layer. 
* When a user searches for an anime title, lookups achieve a highly optimized time complexity of $O(k)$ (where $k$ represents the string length of the user's input query) instead of an $O(N)$ database scan. Lookups are instantaneous, responding within single-digit milliseconds.

### 2. Multi-Tiered Hybrid Recommendation Matrices
Personalization is divided into independent pipelines to solve the classic **"Cold-Start Problem"** (when a new user opens an application and the system has no historical data to recommend items):
* **Onboarding Seed Pipeline:** New accounts and anonymous guest sessions pass through an initial onboarding gateway requiring a **3-genre affinity selection**. This feeds immediate structural input parameters into the discovery pipeline.
* **Forged for You (Content-Based Core):** A heavy-lifting background algorithm that tracks user preference weightings across a dynamic multi-dimensional genre matrix. As items are moved into the personal vault, these vector weights adjust in real-time.
* **Recommended for You (Collaborative Filter):** Tracks state modifications in the global database, cross-referencing high-affinity titles with overlapping watch parameters across the user network.
* **Alchemist's Choice (Curated Heuristic Engine):** Processes verified reviewer metadata, processing heavy-tailed global ranking statistics to surface highly rated masterpiece entries without skewing feeds toward purely mainstream titles.

### 3. Asymmetric Dual-Token Security Machine
Authentication security is divided into strict authorization tiers using asymmetric lifespan token handling:
* **Short-Lived Access Tokens:** Signed using highly secure cryptographic hashes (`HS256` keys generated via deep 32-byte hexadecimal secrets), these tokens handle secure stateless API authorization with an aggressive 30-minute expiration boundary.
* **Long-Lived Refresh Tokens:** Automated processing states manage secure session continuity behind the scenes, allowing seamless token rotation without forcing user logouts.
* **Transient Guest Tokens:** To keep the database free of dead rows, unauthenticated users are assigned temporary, client-side guest sessions. This lets them use the 3-genre personalization matrix and build localized watchlist arrays entirely in-memory before upgrading to an official account.
* **SMTP Transaction verification:** Account registration is protected using an automated email verification engine. The FastAPI backend connects directly to secure SMTP mail pathways, generating a random one-time passcode (OTP) to guarantee real-world user validation.

### 4. Optimistic UI and Transactional Fault Rollbacks
To maximize perceived responsiveness, tracking interactions (like clicking *Mark as Completed*) use an **Optimistic UI Pattern**. 
* The moment a user clicks the button, the client-side state manager immediately increments the *Completed* numerical card tracker, removes the card from the active layout, and triggers success animations assuming a successful transaction ($O(1)$ perceived latency).
* Simultaneously, an asynchronous Axios HTTP request is dispatched to the FastAPI controller backend.
* If the remote cloud database transaction fails (due to a network dropout, Supabase connection error, or backend fault), an **Axios Interceptor Catch-Guard** intercepts the error code. It instantly activates an automated rollback sequence—reverting the UI numbers, returning the anime card to its original position, and firing an alert toast: `Network error. Reverted changes.`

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

🔌 Unified API Routing Interface🔐 Authentication, Validation, & Guest ControlMethodEndpointDescriptionToken ContextPOST/api/auth/signupProvisions profile records and dispatches transaction verification OTPNonePOST/api/auth/verify-otpValidates target register code token to activate account boundsNonePOST/api/auth/loginTraditional credential handshake; issues standard dual-token pairingsAccess + RefreshPOST/api/auth/googleValidates social authentication payloads and issues credentialsAccess + RefreshGET/api/auth/meHydrates application layouts with full profile recordsAccess Token🍿 Discovery, Onboarding, & Engine ChannelsMethodEndpointDescriptionToken ContextPOST/api/v1/cold-start/preferencesMaps 3 structural genres to build an initial interaction weights profileGuest / User TokenGET/api/v1/public/trendingPulls global index layouts optimized via general tracking activity weightsGuest / User TokenGET/api/v1/recommendations/forgedGenerates personalized algorithmic titles relative to user traitsAccess TokenGET/api/v1/recommendations/alchemistStreams spotlight content compiled through verified critic scoresOpen / Public🗄️ Vault Table ControlMethodEndpointDescriptionToken ContextGET/api/watchlist/{user_id}Gathers active user dataset properties matching vault profilesAccess TokenPOST/api/watchlist/updateUpdates active elements between Plan to Watch and Completed schemasAccess TokenDELETE/api/watchlist/{anime_id}Discards an entry completely from the associated tracking matrix rowAccess Token🛠️ Infrastructure OverviewFramework Core: FastAPI (Asynchronous Python ASGI Web Hub)Compilation Engine: React 18 bundled via ultra-low latency Vite infrastructureRelational Backend: Supabase Cloud PostgreSQL ClusterHigh-Speed Cache Layer: Upstash Serverless Redis (Prefix index execution framework)Messaging Node: Automated SMTP Gmail App Integration pipeline (OTP infrastructure)