# SplitGo — Development Process Guide

> A complete reference for the development workflow, tooling, and processes used to build the SplitGo project.

---

## Table of Contents

1. [Development Process Overview](#1-development-process-overview)
2. [Environment Setup](#2-environment-setup)
3. [Git / GitHub Workflow](#3-git--github-workflow)
4. [Database Process](#4-database-process)
5. [Backend Process](#5-backend-process)
6. [Frontend Process](#6-frontend-process)
7. [API Development](#7-api-development)
8. [Testing Process](#8-testing-process)
9. [Debugging](#9-debugging)
10. [Deployment](#10-deployment)
11. [Build Checklist & Task Tracker](#11-build-checklist--task-tracker)

---

## 1. Development Process Overview

SplitGo follows a **phased, iterative development** approach suitable for a 4-week academic mini-project. The development is broken into 5 phases:

```
Phase 1 → Project Initialization & Setup
Phase 2 → Backend Development (Spring Boot + PostgreSQL)
Phase 3 → Mobile App Development (React Native / Expo)
Phase 4 → Chat Integration (Firebase Realtime Database)
Phase 5 → Refinement, Polish & Demo Prep
```

### Architecture Philosophy

- **Backend-first**: Define the API contract before building UI screens.
- **Mobile-first UI**: All screens designed for mobile viewports.
- **Demo-friendly**: The app degrades gracefully — works in "Demo Mode" even without a running backend.
- **Offline-safe Chat**: Chat falls back to local mock messages if Firebase is not configured.

---

## 2. Environment Setup

### 2.1 First-Time Setup Checklist

Run these steps once when setting up the project for the first time:

```
[ ] Install Java 25 (JDK)
[ ] Install Apache Maven 3.9+
[ ] Install Node.js 20+ and npm
[ ] Install PostgreSQL 17 (or Docker Desktop for containerised DB)
[ ] Install Expo Go on Android phone (or install Android Studio for emulator)
[ ] Clone the repository
[ ] Copy .env.example → .env
[ ] Copy mobile/.env.example → mobile/.env
[ ] Create the splitgo PostgreSQL database and user (password: root)
[ ] Run: cd mobile && npm install
[ ] Run: cd backend && mvn dependency:resolve
[ ] Verify: run .\start.ps1 from the project root to launch everything
```

> **Note:** `mvn spring-boot:run` works without setting any env vars.
> The correct defaults (password `root`, port `8090`) are already baked into `application.yml`.

### 2.2 Environment Variables

The project uses two `.env` files:

| File | Purpose |
|---|---|
| `.env` (root) | PostgreSQL credentials, Spring Boot config, Docker config |
| `mobile/.env` | Expo public variables — API URL, Firebase keys |

> **Rule:** Never commit real secrets to Git. Both `.env` files are listed in `.gitignore`.

### 2.3 Verifying the Setup

After setup, verify each tool is available:

```bash
java --version        # Must show 25.x
mvn --version         # Must show 3.9.x
node --version        # Must show 20.x or higher
npm --version
npx expo --version
docker --version      # Only if using Docker
```

### 2.4 IDE Recommendations

| IDE | Purpose |
|---|---|
| **IntelliJ IDEA** (Community or Ultimate) | Java / Spring Boot backend development |
| **VS Code** | TypeScript / React Native frontend development |
| **TablePlus / DBeaver** | PostgreSQL database inspection |
| **Postman / Insomnia** | API testing |

#### Recommended VS Code Extensions

- ESLint
- Prettier
- React Native Tools
- TypeScript Vue Plugin (Volar)
- GitLens

---

## 3. Git / GitHub Workflow

### 3.1 Branch Strategy

```
main              ← stable, always working
├── feature/*     ← new features (one branch per feature)
├── fix/*         ← bug fixes
└── docs/*        ← documentation-only changes
```

### 3.2 Commit Convention

All commits must follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>

Types:
  feat      → A new feature
  fix       → A bug fix
  docs      → Documentation only
  style     → Formatting, no logic changes
  refactor  → Code change that is not a fix or feature
  test      → Adding or fixing tests
  chore     → Build / dependency / config changes

Examples:
  feat(auth): add OTP request API endpoint
  fix(mobile): correct API URL default port to 8090
  docs(readme): add troubleshooting section for port conflicts
  chore(deps): update expo to 54.0.37
```

### 3.3 Pull Request Process

1. Create a feature branch: `git checkout -b feature/post-trip-screen`
2. Make changes, commit frequently with meaningful messages.
3. Push the branch: `git push origin feature/post-trip-screen`
4. Open a Pull Request on GitHub with a clear description.
5. Review the diff, ensure no secrets are committed.
6. Merge via **Squash and Merge** to keep `main` history clean.

### 3.4 What NOT to Commit

The `.gitignore` covers these — double-check before any push:

```
.env             # Real credentials
mobile/.env      # Expo secrets
node_modules/    # Install via npm install
target/          # Maven build artifacts
*.jar            # Compiled JAR files
.expo/           # Expo local cache
```

---

## 4. Database Process

### 4.1 Database Stack

| Tool | Role |
|---|---|
| **PostgreSQL 17** | Primary relational database |
| **Flyway** | Database schema versioning and migration |
| **Spring Data JPA** | ORM layer — entity ↔ table mapping |
| **HikariCP** | JDBC connection pool (bundled with Spring Boot) |

### 4.2 How Flyway Migrations Work

Flyway manages schema changes automatically. Files in `backend/src/main/resources/db/migration/` are applied in version order when Spring Boot starts.

```
V1__schema.sql         → Creates initial tables (users, trips, participants, fares)
V2__travel_fields.sql  → Adds travel-specific columns to trips table
V3__*.sql              → (future: add next migration here)
```

**Naming rule:** `V{version}__{description}.sql`
- Version is a number (1, 2, 3…)
- Description uses underscores
- **Never edit an already-applied migration** — always create a new `V{n+1}` file.

### 4.3 Creating a New Migration

```bash
# Create the file (example: adding an index)
touch backend/src/main/resources/db/migration/V3__add_trip_search_index.sql
```

```sql
-- V3__add_trip_search_index.sql
CREATE INDEX IF NOT EXISTS idx_trips_source_dest ON trips(source, destination);
```

The migration runs automatically on next backend startup.

### 4.4 Database Schema Reference

```sql
-- users
CREATE TABLE users (
  id          BIGSERIAL PRIMARY KEY,
  full_name   VARCHAR(120) NOT NULL,
  email       VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(30),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- trips
CREATE TABLE trips (
  id            BIGSERIAL PRIMARY KEY,
  title         VARCHAR(160) NOT NULL,
  description   TEXT,
  source        VARCHAR(255),
  destination   VARCHAR(255),
  travel_date   DATE,
  travel_time   TIME,
  trip_type     VARCHAR(50),        -- 'cab', 'auto', 'train', etc.
  seats_needed  INTEGER,
  status        VARCHAR(50) DEFAULT 'Open',  -- Open / Full / Completed
  currency_code CHAR(3) DEFAULT 'USD',
  created_by    BIGINT REFERENCES users(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- trip_participants
CREATE TABLE trip_participants (
  id               BIGSERIAL PRIMARY KEY,
  trip_id          BIGINT REFERENCES trips(id) ON DELETE CASCADE,
  user_id          BIGINT REFERENCES users(id) ON DELETE CASCADE,
  participant_role VARCHAR(40) DEFAULT 'member',  -- 'owner' or 'member'
  joined_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(trip_id, user_id)
);

-- fare_data
CREATE TABLE fare_data (
  id          BIGSERIAL PRIMARY KEY,
  trip_id     BIGINT REFERENCES trips(id) ON DELETE CASCADE,
  paid_by     BIGINT REFERENCES users(id) ON DELETE CASCADE,
  amount      NUMERIC(12, 2) NOT NULL,
  note        VARCHAR(255),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 4.5 Useful Database Commands

```bash
# Connect to splitgo DB (Windows — set PGPASSWORD first)
$env:PGPASSWORD='root'
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U splitgo -d splitgo

# Connect (Mac/Linux)
psql -U splitgo -d splitgo
```

```sql
-- List all tables
\dt

-- Show trips
SELECT * FROM trips;

-- Show participants for a trip
SELECT u.full_name, tp.participant_role, tp.joined_at
FROM trip_participants tp
JOIN users u ON u.id = tp.user_id
WHERE tp.trip_id = 1;

-- Fare split for trip 1
SELECT fd.amount, fd.note, u.full_name AS paid_by
FROM fare_data fd
JOIN users u ON u.id = fd.paid_by
WHERE fd.trip_id = 1;
```

---

## 5. Backend Process

### 5.1 Spring Boot Project Structure

```
backend/src/main/java/com/splitgo/
├── SplitGoApplication.java    ← @SpringBootApplication entry point
├── config/                    ← CORS config, app properties beans
├── controller/                ← REST endpoints (@RestController)
├── dto/                       ← Request/Response data transfer objects
├── entity/                    ← JPA entity classes (@Entity)
├── repository/                ← Spring Data JPA interfaces (auto-implemented)
└── service/                   ← Business logic layer (@Service)
```

### 5.2 Layer Responsibilities

| Layer | Annotation | Responsibility |
|---|---|---|
| Controller | `@RestController` | HTTP routing, request validation, response formatting |
| Service | `@Service` | Business logic, calculations, OTP store |
| Repository | `@Repository` | Database queries via Spring Data JPA |
| Entity | `@Entity` | Database table mapping |
| DTO | (record/class) | Validated request/response shapes |

### 5.3 Adding a New API Endpoint — Step by Step

**Example: Add `GET /api/trips/{id}/status`**

**Step 1 — Add method to `TripService.java`:**
```java
public String getTripStatus(Long tripId) {
    Trip trip = tripRepository.findById(tripId)
        .orElseThrow(() -> new RuntimeException("Trip not found"));
    return trip.getStatus();
}
```

**Step 2 — Add endpoint to `TripController.java`:**
```java
@GetMapping("/{id}/status")
public ResponseEntity<Map<String, String>> getStatus(@PathVariable Long id) {
    return ResponseEntity.ok(Map.of("status", tripService.getTripStatus(id)));
}
```

**Step 3 — Test it:**
```bash
curl http://localhost:8090/api/trips/1/status
# → {"status":"Open"}
```

### 5.4 Building and Running

**Option A — One-click (Recommended):**
```powershell
# From the project root — kills busy ports, starts backend + Expo
.\start.ps1

# To stop everything
.\stop.ps1
```

**Option B — Manual:**
```bash
# Development — no env vars needed, defaults work out of the box
cd backend
mvn spring-boot:run

# Production JAR build
mvn clean package -DskipTests
java -jar target/splitgo-backend-0.0.1-SNAPSHOT.jar
```

> ✅ **application.yml now has correct defaults hardcoded:**
> - `SPRING_DATASOURCE_PASSWORD` defaults to `root`
> - `SERVER_PORT` defaults to `8090`
> 
> This means plain `mvn spring-boot:run` works with no extra flags or env exports.

### 5.5 OTP Service Design

The `OtpService` uses an **in-memory `ConcurrentHashMap`** — no database table for OTPs.

```
issueOtp(email, displayName)
  → Generates a 6-digit code via SecureRandom
  → Stores it with an expiry (default: 10 minutes)
  → Returns the OtpChallenge record (code shown to user for demo)

verifyOtp(email, code)
  → Looks up the stored challenge
  → Checks expiry and code match
  → Removes the challenge on success (one-time use)
  → Returns true/false
```

> ⚠️ **Demo Note:** OTPs are in-memory and lost on server restart. This is intentional for the demo — no email sending infrastructure needed.

---

## 6. Frontend Process

### 6.1 Expo React Native Stack

```
App.tsx                      ← Root: navigation container + auth state
├── NavigationContainer      ← React Navigation wrapper
│   └── Stack.Navigator
│       ├── AuthScreen       ← Shown when not logged in
│       └── MainTabs         ← Shown after login
│           ├── HomeScreen
│           ├── BrowseTripsScreen
│           ├── PostTripScreen
│           └── ChatScreen
```

### 6.2 State Management

State is managed using React's built-in `useState` and `useEffect` hooks — no Redux or Zustand needed at this project scale.

| State | Location | Description |
|---|---|---|
| `user` | `App.tsx` | Currently logged-in `UserProfile` or `null` |
| `step` | `AuthScreen.tsx` | Login flow step: `request → verify → authenticated` |
| `trips` | `BrowseTripsScreen.tsx` | List of fetched trips |
| `messages` | `ChatScreen.tsx` | Real-time chat messages |
| `backendStatus` | `AuthScreen.tsx` | `checking / online / offline` |

### 6.3 Adding a New Screen — Step by Step

**Example: Add `MyTripsScreen`**

**Step 1 — Create `mobile/src/screens/MyTripsScreen.tsx`:**
```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function MyTripsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Trips</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  title: { color: '#f8fafc', fontSize: 24, fontWeight: '800' },
});
```

**Step 2 — Import and add to `App.tsx`:**
```tsx
import { MyTripsScreen } from './src/screens/MyTripsScreen';

// Inside MainTabs:
<Tab.Screen name="MyTrips" component={MyTripsScreen} />
```

### 6.4 API Calls Pattern

All API calls live in `mobile/src/lib/api.ts`. They use a `fetchWithTimeout` wrapper that:
- Sets an 8-second timeout by default
- Throws a descriptive error on timeout
- Returns typed response objects

**Adding a new API function:**
```typescript
// In api.ts
export async function updateTripStatus(
  tripId: number,
  status: string,
  baseUrl?: string
): Promise<Trip> {
  const url = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/status`;
  const res = await fetchWithTimeout(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return res.json();
}
```

### 6.5 Design System

The app uses a consistent dark-mode color palette:

| Token | Color | Usage |
|---|---|---|
| Background | `#020617` | Screen backgrounds |
| Surface | `#0f172a` | Cards and panels |
| Surface Alt | `#1e293b` | Input fields |
| Primary | `#38bdf8` | Buttons, links, accent |
| Text Primary | `#f8fafc` | Headings, primary text |
| Text Secondary | `#94a3b8` | Labels, helper text |
| Success | `#10b981` | Online indicators, verified |
| Danger | `#ef4444` | Errors, offline |
| Warning | `#f59e0b` | Checking/pending states |

### 6.6 Running on Different Targets

```bash
npx expo start          # Interactive mode — choose target
npx expo start --android   # Direct to Android emulator
npx expo start --ios       # Direct to iOS simulator (Mac only)
npx expo start --web       # Web browser
```

---

## 7. API Development

### 7.1 API Design Conventions

| Aspect | Convention |
|---|---|
| Base path | `/api` |
| Resource naming | Plural nouns: `/trips`, `/participants` |
| HTTP methods | `GET` read, `POST` create, `PATCH` update, `DELETE` remove |
| Response wrapper | `ApiResponse<T>` with `success`, `message`, `data` fields |
| Error responses | HTTP status codes: `400` bad request, `401` unauthorized, `404` not found, `500` server error |
| Auth | `userId` passed as query param (demo — no JWT in v1) |

### 7.2 Full API Reference Table

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/auth/request-otp` | Generate mock OTP |
| `POST` | `/api/auth/verify-otp` | Verify OTP, get demo token |
| `GET` | `/api/trips` | List all trips |
| `POST` | `/api/trips?userId=` | Create a new trip |
| `GET` | `/api/trips/{id}` | Get trip by ID |
| `GET` | `/api/trips/search?source=&destination=` | Search trips by route |
| `POST` | `/api/trips/{id}/participants?userId=` | Join a trip |
| `GET` | `/api/trips/{id}/participants` | List trip participants |
| `POST` | `/api/trips/{id}/fares?userId=&amount=&note=` | Add a fare entry |
| `GET` | `/api/trips/{id}/fares/split` | Calculate fare split |
| `GET` | `/actuator/health` | Spring Boot actuator health |

### 7.3 Testing APIs During Development

**Using PowerShell (Windows):**
```powershell
# Quick health check
Invoke-RestMethod http://localhost:8090/api/health

# POST with JSON body
$body = @{ email="test@test.com"; displayName="Test" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8090/api/auth/request-otp" `
  -Method POST -Body $body -ContentType "application/json"
```

**Using curl (Mac/Linux/Git Bash):**
```bash
curl -s http://localhost:8090/api/health | python3 -m json.tool
```

**Using Postman:**
1. Import `http://localhost:8090/api` as a collection.
2. Set environment variable `BASE_URL = http://localhost:8090/api`.
3. Test each endpoint.

---

## 8. Testing Process

### 8.1 TypeScript Type Checking (Frontend)

Run before every commit to catch type errors:

```bash
cd mobile
npx tsc --noEmit
```

A clean exit (no output, code 0) means no type errors.

### 8.2 Backend Unit Tests

```bash
cd backend
mvn test
```

Test files go in `backend/src/test/java/com/splitgo/`.

### 8.3 Backend Integration Test (Manual)

A quick end-to-end smoke test to verify the full OTP flow:

```bash
# Step 1: Request OTP
RESPONSE=$(curl -s -X POST http://localhost:8090/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"smoke@test.com","displayName":"Smoke Test"}')
echo $RESPONSE

# Extract OTP code from response (requires jq)
OTP=$(echo $RESPONSE | jq -r '.data.otpCode')
echo "OTP: $OTP"

# Step 2: Verify OTP
curl -s -X POST http://localhost:8090/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"smoke@test.com\",\"otpCode\":\"$OTP\"}"
```

Expected final response: `"verified": true`.

### 8.4 Full End-to-End Flow Test

Manually verify this sequence works in the mobile app:

```
1. Open app → Auth screen loads, backend status checked
2. Enter email + name → Press "Send OTP Code →"
3. OTP code appears on screen → Tap "Tap to Auto-fill" → Press "Verify & Sign In ✓"
4. Authenticated state shows user profile
5. Navigate to Post tab → Fill trip form → Post trip
6. Navigate to Browse tab → Trip appears in list → Tap Join
7. Navigate to Chat tab → Send a message
8. Log out → Returns to login screen
```

---

## 9. Debugging

### 9.1 Backend Debug Logging

Add to `application.yml` for verbose SQL and HTTP logs:

```yaml
logging:
  level:
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql: TRACE
    org.springframework.web: DEBUG
```

Or run with debug flag:
```bash
java -jar target/splitgo-backend-0.0.1-SNAPSHOT.jar --debug
```

### 9.2 Common Backend Errors

| Error | Cause | Fix |
|---|---|
| `Port 8090 was already in use` | Old backend process still running | Run `.\stop.ps1` or `Stop-Process -Id <PID> -Force` |
| `password authentication failed for user "splitgo"` | DB user password mismatch | Reset: `ALTER USER splitgo WITH PASSWORD 'root';` |
| `Connection to server failed` | PostgreSQL not running | Start: `net start postgresql-x64-17` (Windows) |
| `Flyway migration failed` | Edited an applied migration | Never edit V1/V2 — create a new V3 file instead |

### 9.3 Mobile / Expo Debug

**Metro bundler log** — Watch the terminal running `npx expo start` for JS errors.

**React Native Debugger** — Shake the device in Expo Go → "Open JS Debugger"

**Network requests** — All API calls go through `fetchWithTimeout`. Add console logs:
```typescript
console.log('[API] Requesting OTP from', targetUrl);
```

**Common mobile errors:**

| Error | Cause | Fix |
|---|---|---|
| `Network request failed` | Wrong API URL | In Auth screen → "Expo Go Settings" → update URL |
| `Cannot read property of undefined` | API returned unexpected shape | Log raw response before `.json()` |
| `Invalid hook call` | Hook called outside component | Move `useState`/`useEffect` inside function component |
| White screen on launch | JS bundle error | Check Metro bundler terminal for red error |

### 9.4 Firebase / Chat Debug

If chat is blank with no mock messages:
- Check `hasFirebaseConfig` is `false` (it should show mock messages).
- If Firebase is configured, check Realtime Database rules allow read/write.
- Use Firebase console → Realtime Database → Data tab to inspect live data.

---

## 10. Deployment

### 10.1 Backend Deployment (Render / Railway)

**Render.com:**

1. Create a new **Web Service** → connect GitHub repo.
2. Set Root Directory: `backend`
3. Build Command: `mvn clean package -DskipTests`
4. Start Command: `java -jar target/splitgo-backend-0.0.1-SNAPSHOT.jar`
5. Add environment variables from `.env` in the Render dashboard.
6. Add a **PostgreSQL** add-on (or use an external PostgreSQL URL).

**Railway.app:**

1. New project → Deploy from GitHub.
2. Add a PostgreSQL plugin.
3. Set environment variables.
4. Railway auto-detects Java/Maven and builds.

### 10.2 Mobile Deployment (Expo EAS Build)

```bash
# Install EAS CLI
npm install -g eas-cli

# Log in to Expo account
eas login

# Configure EAS build
eas build:configure

# Build Android APK for testing
eas build --platform android --profile preview

# Build for Play Store submission
eas build --platform android --profile production
```

### 10.3 Environment Variables for Production

| Variable | Production Value |
|---|---|
| `SPRING_DATASOURCE_URL` | Cloud DB URL (e.g., Render PostgreSQL) |
| `SPRING_DATASOURCE_PASSWORD` | Strong random password — not `root` |
| `SERVER_PORT` | `8080` (cloud platforms default) |
| `APP_CORS_ALLOWED_ORIGINS` | Restrict to your actual domain |
| `EXPO_PUBLIC_API_URL` | Your deployed backend URL |

---

## 11. Build Checklist & Task Tracker

### Phase 1 — Project Initialization ✅ COMPLETE

- [x] Initialize Git repository and push to GitHub
- [x] Define project architecture and tech stack
- [x] Set up base directory structure (`backend/`, `mobile/`)
- [x] Create `docker-compose.yml` for local PostgreSQL
- [x] Create environment variable templates (`.env.example`)
- [x] Write `README.md` — full project documentation
- [x] Write `PROCESS.md` — development process guide
- [x] Write `name.txt` — plain-English app guide for non-technical readers
- [x] Create `start.ps1` — one-click smart startup script (kills ports, starts all services)
- [x] Create `stop.ps1` — one-click stop script (kills all SplitGo ports)

### Phase 2 — Backend Development ✅ COMPLETE

- [x] Initialize Spring Boot project (Web, JPA, PostgreSQL, Validation, Actuator, Lombok, Flyway)
- [x] Configure `application.yml` with environment variable bindings
- [x] Write Flyway migration `V1__schema.sql` (users, trips, participants, fares)
- [x] Write Flyway migration `V2__travel_fields.sql` (source, destination, travel_date/time, status)
- [x] Create JPA entity classes (`User`, `Trip`, `TripParticipant`, `FareData`)
- [x] Create Spring Data JPA repositories (4 interfaces)
- [x] Implement `GET /api/health` endpoint
- [x] Implement `OtpService` (in-memory, SecureRandom, TTL-based)
- [x] Implement `POST /api/auth/request-otp` endpoint
- [x] Implement `POST /api/auth/verify-otp` endpoint
- [x] Implement `TripService` + `GET /api/trips`, `POST /api/trips`, `GET /api/trips/{id}`, `GET /api/trips/search`
- [x] Implement `TripParticipantService` + `POST /api/trips/{id}/participants`, `GET /api/trips/{id}/participants`
- [x] Implement `FareService` (fare split calculator) + `POST /api/trips/{id}/fares`, `GET /api/trips/{id}/fares/split`
- [x] Configure CORS to allow all origins for demo
- [x] Build and verify: `mvn clean package -DskipTests` → `BUILD SUCCESS`

### Phase 3 — Mobile App Development ✅ MOSTLY COMPLETE

- [x] Initialize Expo React Native project with TypeScript
- [x] Install dependencies: React Navigation (stack + bottom tabs), Axios, Firebase SDK
- [x] Create `mobile/src/lib/config.ts` — reads `EXPO_PUBLIC_*` env vars
- [x] Create `mobile/src/lib/firebase.ts` — lazy Firebase initialization
- [x] Create `mobile/src/lib/api.ts` — all backend API calls with timeout handling
- [x] Implement `App.tsx` — NavigationContainer, Stack Navigator, Tab Navigator, user state
- [x] Implement `AuthScreen.tsx` — 3-step flow (request OTP → verify → authenticated profile)
- [x] Implement `HomeScreen.tsx` — landing/welcome card with navigation actions
- [x] Implement `BrowseTripsScreen.tsx` — list trips, join trip
- [x] Implement `PostTripScreen.tsx` — trip creation form
- [x] Implement `ChatScreen.tsx` — Firebase real-time chat + mock fallback
- [ ] Add trip search/filter UI to BrowseTripsScreen
- [ ] Add "My Trips" dashboard (posted vs. joined)
- [ ] Add Trip Details screen with participant list and fare split view
- [ ] Add trip status update UI (Open → Full → Completed)

### Phase 4 — Chat & Firebase Integration 🔄 PARTIALLY COMPLETE

- [x] Firebase SDK installed and config placeholders in place
- [x] `ChatScreen.tsx` implemented with Firebase + mock fallback
- [ ] Configure Firebase Realtime Database security rules
- [ ] Link chat sessions to specific trip IDs (currently uses `global_test_trip`)
- [ ] Add system messages for trip status changes (e.g., "Trip is now full")
- [ ] Test real-time sync between two devices

### Phase 5 — Refinement & Demo Prep 🔄 IN PROGRESS

- [x] Consistent dark-mode styling across all screens
- [x] Loading states and error handling for all API calls
- [x] Demo Mode fallback when backend is offline
- [x] Backend-offline indicator in Auth screen
- [x] Fix package version mismatches (`expo`, `react-native-screens`, `react-native-safe-area-context`)
- [x] Fix port conflict — backend moved to port 8090 (8080 occupied by PEM HTTPD)
- [x] Fix `application.yml` default password (`splitgo` → `root`) so `mvn spring-boot:run` works directly
- [x] Fix `application.yml` default port (`8080` → `8090`) to match environment
- [x] Update `.env`, `mobile/.env`, and `config.ts` to use port 8090
- [x] Create `start.ps1` — smart startup with automatic port cleanup
- [x] Create `stop.ps1` — one-command service shutdown
- [x] Finalize `README.md`, `PROCESS.md`, and `name.txt`
- [ ] Test full end-to-end flow: User A posts → User B joins → Chat → Complete
- [ ] Final viva/demo rehearsal

---

*Last updated: 2026-08-18 · SplitGo · MIT World Peace University · MCA Sem 3*
