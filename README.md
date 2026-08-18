# SplitGo 🚗💸

> **A mobile-first ride-sharing and fare-splitting app for students.**

SplitGo connects students who are heading to the same place at the same time, so they can share a ride, split the fare, and coordinate safely — all inside the app. Built as a Mini Project for MCA Sem 3 at MIT World Peace University by **Parth**.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Technologies Used](#3-technologies-used)
4. [System Requirements](#4-system-requirements)
5. [Installation](#5-installation)
6. [Configuration](#6-configuration)
7. [Database Setup](#7-database-setup)
8. [Running the Project](#8-running-the-project)
9. [API Details](#9-api-details)
10. [Project Structure](#10-project-structure)
11. [Usage Guide](#11-usage-guide)
12. [Testing](#12-testing)
13. [Troubleshooting](#13-troubleshooting)
14. [Contributing](#14-contributing)
15. [License](#15-license)

---

## 1. Project Overview

### Problem Statement

Students commuting to and from campus — or traveling home during breaks — often pay high individual travel costs. A large share of limited monthly pocket money goes toward cabs and autos simply because there is no easy, safe way to find other students heading the same way at the same time.

### Solution

SplitGo solves this by letting any student:
- **Post** a trip with route, date, time, and seats needed
- **Browse & Match** with other students on the same route
- **Chat in-app** to coordinate without sharing phone numbers
- **Split the fare** automatically using the built-in calculator

The app supports both **daily local commutes** (campus ↔ home) and **long-distance occasional travel** (e.g., Pune → Delhi during semester breaks).

---

## 2. Features

| Feature | Description |
|---|---|
| 🔐 **Email + OTP Auth** | Any email works. College emails get a **Verified Student ✓** trust badge. OTP is mocked and shown on-screen for demo purposes. |
| 🗺️ **Post a Trip** | Submit source, destination, date, time, trip type (cab/auto/etc.), and seats needed. |
| 🔍 **Browse & Match** | Browse all open trips; filter by source and destination to find co-travelers. |
| 💬 **In-App Chat** | Real-time messaging via Firebase Realtime Database — no phone number sharing required. |
| 💰 **Fare Split Calculator** | Automatically divides the total fare across all trip participants. |
| 📊 **Trip Status** | Trips move through `Open → Full → Completed` states so listings stay fresh. |
| 🛡️ **Safety by Design** | OTP-verified accounts, no external contact sharing, trust badge for college emails. |

---

## 3. Technologies Used

| Layer | Technology | Version |
|---|---|---|
| **Mobile Frontend** | React Native + Expo | Expo ~54.0.37 / RN 0.81.5 |
| **Backend API** | Spring Boot | 3.5.4 |
| **Database** | PostgreSQL | 17.x |
| **DB Migrations** | Flyway | (bundled with Spring Boot) |
| **Real-time Chat** | Firebase Realtime Database | Firebase SDK ^12.1.0 |
| **ORM** | Spring Data JPA + Hibernate | 6.6.x |
| **Language (Backend)** | Java | 25 (LTS) |
| **Language (Frontend)** | TypeScript | ~5.9.2 |
| **Navigation** | React Navigation | v7 |
| **HTTP Client** | Native `fetch` API | — |
| **Build Tool (Backend)** | Apache Maven | 3.9.x |

---

## 4. System Requirements

### Required for All Platforms

| Tool | Minimum Version | Purpose |
|---|---|---|
| **Java (JDK)** | 25+ | Run Spring Boot backend |
| **Apache Maven** | 3.9+ | Build backend |
| **Node.js** | 20+ | Run Expo / React Native |
| **npm** | 10+ | Install JS packages |
| **PostgreSQL** | 15+ | Application database |
| **Expo Go** (phone) | Latest | Run app on physical device |

> **Note:** Docker Desktop is optional — you can use a locally installed PostgreSQL instance instead.

### Optional

- **Android Studio** — for Android Emulator (alternative to a physical device)
- **Docker Desktop** — for running PostgreSQL in a container instead of a local install

---

## 5. Installation

### Clone the Repository

```bash
git clone https://github.com/Parths01/SplitGo.git
cd SplitGo
```

### Install Mobile Dependencies

```bash
cd mobile
npm install
cd ..
```

### Install Backend Dependencies

Maven downloads dependencies automatically on first build.

```bash
cd backend
mvn dependency:resolve
cd ..
```

---

### Platform-Specific Setup

<details>
<summary><strong>🪟 Windows (PowerShell)</strong></summary>

1. Install [Java 25+](https://learn.microsoft.com/en-us/java/openjdk/download) and [Maven 3.9+](https://maven.apache.org/download.cgi)
2. Install [Node.js 20+](https://nodejs.org/)
3. Install [PostgreSQL 17](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads) **or** [Docker Desktop](https://www.docker.com/products/docker-desktop/)
4. Install [Expo Go](https://expo.dev/go) on your Android phone

```powershell
# Copy environment files
Copy-Item .env.example .env
Copy-Item mobile\.env.example mobile\.env

# Install mobile dependencies
cd mobile
npm install
cd ..
```

</details>

<details>
<summary><strong>🍎 macOS (Terminal)</strong></summary>

```bash
# Install via Homebrew
brew install openjdk@25 maven node postgresql@17

# Copy environment files
cp .env.example .env
cp mobile/.env.example mobile/.env

# Install mobile dependencies
cd mobile && npm install && cd ..
```

</details>

<details>
<summary><strong>🐧 Linux / Ubuntu</strong></summary>

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install openjdk-25-jdk maven nodejs npm postgresql

# Copy environment files
cp .env.example .env
cp mobile/.env.example mobile/.env

# Install mobile dependencies
cd mobile && npm install && cd ..
```

</details>

---

## 6. Configuration

### Root `.env` (Backend + Docker)

Copy `.env.example` → `.env` and fill in values:

```env
# PostgreSQL Database
POSTGRES_DB=splitgo
POSTGRES_USER=splitgo
POSTGRES_PASSWORD=root          # Change this in production

# Spring Boot Backend
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/splitgo
SPRING_DATASOURCE_USERNAME=splitgo
SPRING_DATASOURCE_PASSWORD=root
SERVER_PORT=8090                # Use 8090 if port 8080 is occupied
OTP_TTL_MINUTES=10
APP_CORS_ALLOWED_ORIGINS=*
```

### Mobile `mobile/.env`

```env
# API URL — change to your machine's local IP if testing on a physical phone
EXPO_PUBLIC_API_URL=http://10.0.2.2:8090/api   # Android Emulator
# EXPO_PUBLIC_API_URL=http://192.168.x.x:8090/api  # Physical device

# Firebase (optional — only needed for real-time chat)
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_DATABASE_URL=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### API URL by Device Type

| Device | URL to use |
|---|---|
| Android Emulator | `http://10.0.2.2:8090/api` |
| Physical phone (Expo Go) | `http://YOUR_PC_LOCAL_IP:8090/api` |
| Same machine browser | `http://localhost:8090/api` |

> 💡 To find your local IP on Windows: run `ipconfig` and look for `IPv4 Address`.

---

## 7. Database Setup

### Option A — Local PostgreSQL (Recommended)

1. Start the PostgreSQL service (it starts automatically after install on Windows).
2. Connect as the superuser and create the database and user:

```sql
-- Connect as postgres superuser
CREATE USER splitgo WITH PASSWORD 'root';
CREATE DATABASE splitgo OWNER splitgo;
```

> The Flyway migrations in `backend/src/main/resources/db/migration/` run **automatically** when the backend starts and create all tables.

### Option B — Docker Compose

```bash
docker compose up -d
```

This starts a `postgres:16-alpine` container with the database pre-configured from `.env`.

### Database Schema (Auto-created by Flyway)

```
users
  ├── id, full_name, email (unique), phone_number, created_at

trips
  ├── id, title, description, source, destination
  ├── travel_date, travel_time, trip_type, seats_needed
  ├── status (Open / Full / Completed), currency_code
  └── created_by (→ users.id), created_at

trip_participants
  ├── id, trip_id (→ trips.id), user_id (→ users.id)
  ├── participant_role (owner / member)
  └── joined_at

fare_data
  ├── id, trip_id (→ trips.id), paid_by (→ users.id)
  ├── amount, note
  └── recorded_at
```

---

## 8. Running the Project

### ⚡ Option A — One-Click Smart Script (Recommended)

Run this once from the project root. It automatically:
- Kills any process already using ports `8090` or `8081`
- Verifies PostgreSQL is running
- Starts the Spring Boot backend in a new window
- Waits for the backend to be healthy
- Starts Expo in a new window

```powershell
# From the SplitGo root folder in PowerShell
.\start.ps1
```

To stop everything:
```powershell
.\stop.ps1
```

---

### 🔧 Option B — Manual (Three Terminals)

#### Terminal 1 — PostgreSQL

**Local install:** PostgreSQL starts automatically as a Windows service — no action needed.

**Docker:**
```bash
docker compose up -d
```

#### Terminal 2 — Spring Boot Backend

```bash
cd backend
mvn spring-boot:run
```

> 💡 `mvn spring-boot:run` now works **without any extra env vars** — the correct DB password (`root`) and port (`8090`) are baked into `application.yml` as defaults.

Or run the pre-built JAR:
```bash
cd backend
mvn clean package -DskipTests
java -jar target/splitgo-backend-0.0.1-SNAPSHOT.jar
```

**Expected output:**
```
Tomcat started on port 8090 (http) with context path '/'
Started SplitGoApplication in ~10s
```

Verify it's running:
```powershell
Invoke-RestMethod http://localhost:8090/api/health
# → status: UP  service: splitgo-backend
```

#### Terminal 3 — Expo Mobile App

```bash
cd mobile
npx expo start
```

Then:
- Press **`a`** → Opens in Android Emulator
- **Scan QR code** with Expo Go → Opens on your Android phone
- Press **`w`** → Opens in web browser (limited functionality)

---

## 9. API Details

Base URL: `http://localhost:8090/api`

### 🔐 Authentication

#### `POST /api/auth/request-otp`
Generate a mock OTP for demo login.

**Request:**
```json
{
  "email": "student@mitwpu.edu.in",
  "displayName": "Parth"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Mock OTP generated for demo login.",
  "data": {
    "email": "student@mitwpu.edu.in",
    "displayName": "Parth",
    "otpCode": "852077",
    "expiresAt": "2026-08-18T07:26:45Z"
  }
}
```

---

#### `POST /api/auth/verify-otp`
Verify the OTP and receive a demo session token.

**Request:**
```json
{
  "email": "student@mitwpu.edu.in",
  "otpCode": "852077"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "OTP verified successfully.",
  "data": {
    "verified": true,
    "token": "demo-session-token",
    "issuedAt": "2026-08-18T07:17:00Z"
  }
}
```

**Response `401 Unauthorized` (wrong/expired OTP):**
```json
{
  "success": false,
  "message": "OTP is invalid or expired.",
  "data": { "verified": false }
}
```

---

### 🗺️ Trips

#### `GET /api/trips`
Get all trips.

**Response `200 OK`:** Array of trip objects.

---

#### `GET /api/trips/{id}`
Get a single trip by ID.

---

#### `GET /api/trips/search?source=Pune&destination=Mumbai`
Search trips by source and destination (case-insensitive contains match).

---

#### `POST /api/trips?userId={userId}`
Create a new trip. `userId` must be a valid user ID.

**Request body:**
```json
{
  "title": "Pune → Mumbai Weekend Trip",
  "source": "Pune",
  "destination": "Mumbai",
  "travelDate": "2026-08-25",
  "travelTime": "08:00",
  "tripType": "cab",
  "seatsNeeded": 3
}
```

---

### 👥 Participants

#### `POST /api/trips/{tripId}/participants?userId={userId}`
Join a trip as a participant.

#### `GET /api/trips/{tripId}/participants`
Get all participants for a trip.

---

### 💰 Fares

#### `POST /api/trips/{tripId}/fares?userId={userId}&amount={amount}&note={note}`
Record a fare payment for a trip.

#### `GET /api/trips/{tripId}/fares/split`
Calculate the fare split across all participants.

**Response `200 OK`:**
```json
{
  "tripId": 1,
  "totalAmount": 360.00,
  "participantCount": 3,
  "perPersonShare": 120.00,
  "entries": [...]
}
```

---

### 🩺 Health

#### `GET /api/health`
Check backend health.

```json
{
  "status": "UP",
  "service": "splitgo-backend",
  "timestamp": "2026-08-18T07:00:00Z"
}
```

#### `GET /actuator/health`
Spring Boot Actuator health (includes DB status).

```json
{ "status": "UP" }
```

---

## 10. Project Structure

```
SplitGo/
├── .env                          # Root environment variables (backend + Docker)
├── .env.example                  # Template — copy to .env
├── docker-compose.yml            # PostgreSQL container definition
├── README.md                     # This file
├── PROCESS.md                    # Development process & workflow guide
├── name.txt                      # Plain-English guide for non-technical readers
├── start.ps1                     # ✅ One-click startup — kills busy ports, starts all services
├── stop.ps1                      # ✅ One-click stop — kills all SplitGo ports
│
├── backend/                      # Spring Boot API (Java 25)
│   ├── pom.xml                   # Maven build config & dependencies
│   └── src/main/
│       ├── java/com/splitgo/
│       │   ├── SplitGoApplication.java       # App entry point
│       │   ├── config/                        # CORS and app config beans
│       │   ├── controller/
│       │   │   ├── AuthController.java        # POST /api/auth/*
│       │   │   ├── TripController.java        # GET/POST /api/trips
│       │   │   ├── TripParticipantController.java
│       │   │   ├── FareController.java        # POST/GET /api/trips/{id}/fares
│       │   │   └── HealthController.java      # GET /api/health
│       │   ├── dto/
│       │   │   ├── ApiResponse.java           # Generic API response wrapper
│       │   │   ├── SendOtpRequest.java
│       │   │   └── VerifyOtpRequest.java
│       │   ├── entity/
│       │   │   ├── User.java
│       │   │   ├── Trip.java
│       │   │   ├── TripParticipant.java
│       │   │   └── FareData.java
│       │   ├── repository/                    # Spring Data JPA repos (4 interfaces)
│       │   └── service/
│       │       ├── OtpService.java            # In-memory OTP store + SecureRandom
│       │       ├── TripService.java
│       │       ├── TripParticipantService.java
│       │       └── FareService.java           # Split calculator logic
│       └── resources/
│           ├── application.yml               # Spring config (reads from .env)
│           └── db/migration/
│               ├── V1__schema.sql            # Creates users, trips, participants, fares
│               └── V2__travel_fields.sql     # Adds source, destination, date/time, status
│
└── mobile/                       # React Native / Expo app (TypeScript)
    ├── .env                      # Mobile environment variables
    ├── .env.example              # Template
    ├── app.json                  # Expo app config
    ├── App.tsx                   # Root component + navigation setup
    ├── babel.config.js
    ├── tsconfig.json
    ├── package.json
    └── src/
        ├── lib/
        │   ├── api.ts            # All backend API calls (fetch helpers)
        │   ├── firebase.ts       # Firebase app + Realtime DB initialization
        │   └── config.ts         # App config (reads EXPO_PUBLIC_* vars)
        └── screens/
            ├── AuthScreen.tsx    # Login (Step 1: email+name → Step 2: OTP verify)
            ├── HomeScreen.tsx    # Landing / welcome screen
            ├── BrowseTripsScreen.tsx  # List + join trips
            ├── PostTripScreen.tsx     # Create a new trip
            └── ChatScreen.tsx         # Real-time chat (Firebase or mock)
```

---

## 11. Usage Guide

### Demo Flow (Viva / Presentation)

1. **Launch** the app via Expo Go or Android Emulator.
2. **Auth Screen** — Enter email (`parth@mitwpu.edu.in`) and name. Hit "Send OTP Code →".
3. **OTP Screen** — The 6-digit mock code is displayed on screen. Tap "Tap to Auto-fill" and hit "Verify & Sign In ✓".
4. You are logged in with a **Verified Student ✓** badge (college email detected automatically).
5. **Browse Tab** — See all posted trips (empty on fresh DB — post one first!).
6. **Post Tab** — Fill in route details and post a trip.
7. **Chat Tab** — Open the global test chat; send a message. Without Firebase config it uses mock messages.
8. **Logout** from the Auth tab — session clears and you return to the login screen.

### Backend-Offline Demo Mode

If the backend is not running, the app switches automatically to **Demo Mode**:
- A local OTP is generated in the app without calling the backend.
- Login with OTP `123456` always works in offline mode.
- The Auth screen shows a red "Backend Disconnected (Demo Mode Ready)" indicator.

---

## 12. Testing

### TypeScript Type Check

```bash
cd mobile
npx tsc --noEmit
```

### Backend Compile & Test

```bash
cd backend
mvn clean test
```

### Manual API Testing (PowerShell)

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:8090/api/health"

# Request OTP
$body = '{"email":"test@mitwpu.edu.in","displayName":"Test"}'
Invoke-RestMethod -Uri "http://localhost:8090/api/auth/request-otp" `
  -Method POST -Body $body -ContentType "application/json"

# List trips
Invoke-RestMethod -Uri "http://localhost:8090/api/trips"
```

### Manual API Testing (curl / bash)

```bash
# Health
curl http://localhost:8090/api/health

# Request OTP
curl -X POST http://localhost:8090/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@mitwpu.edu.in","displayName":"Test"}'

# Verify OTP (replace 123456 with the code returned above)
curl -X POST http://localhost:8090/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@mitwpu.edu.in","otpCode":"123456"}'
```

---

## 13. Troubleshooting

### Backend won't start — Port already in use

```
Web server failed to start. Port 8090 was already in use.
```

**Fix (quickest):** Run `stop.ps1` first — it kills all processes on SplitGo ports automatically:
```powershell
.\stop.ps1
```

**Fix (manual):** Find and kill whatever is using port 8090:
```powershell
# Find the PID using port 8090
netstat -ano | Select-String ":8090"
# Kill it (replace 1234 with the actual PID)
Stop-Process -Id 1234 -Force
```

**Fix (change port):** If the port is permanently occupied (e.g., by a system service), change `SERVER_PORT` in both `.env` and `application.yml`, then also update `EXPO_PUBLIC_API_URL` in `mobile/.env`.

---

### Mobile app shows "Backend Disconnected"

- Ensure the backend is running and accessible.
- If on a **physical phone**, you cannot use `localhost` — use your machine's local IP address:
  1. Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux) to find your IP.
  2. Open "Expo Go Settings" in the Auth screen and set the URL to `http://192.168.x.x:8090/api`.
  3. Tap "Retest" to verify the connection.

---

### PostgreSQL password authentication failed

The `splitgo` DB user password must match the one in `.env`. Reset it:

```sql
-- Connect as postgres superuser
ALTER USER splitgo WITH PASSWORD 'root';
```

---

### Expo packages version warnings

```
react-native-screens@4.27.0 - expected version: ~4.16.0
```

**Fix:**
```bash
cd mobile
npm install expo@~54.0.37 react-native-safe-area-context@~5.6.0 react-native-screens@~4.16.0
```

---

### Firebase chat not working

Firebase is **optional**. Without config, the chat screen uses local mock messages. To enable real Firebase chat:
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Realtime Database**
3. Copy the config keys into `mobile/.env`

---

### Maven build fails — Java version error

Ensure `JAVA_HOME` points to JDK 25+:
```powershell
# Windows
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-25.0.4.7-hotspot"
```

---

## 14. Contributing

This is a student mini-project. Contributions and feedback are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

### Commit Convention

Use [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` — new feature
- `fix:` — bug fix
- `docs:` — documentation only
- `refactor:` — code change without feature/fix
- `chore:` — build/dependency updates

---

## 15. License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

*SplitGo — Built with ❤️ by Parth · MIT World Peace University · MCA Sem 3*