# SplitGo 🚗💸

> **A mobile-first ride-sharing, fare-splitting & campus safety app for students.**

SplitGo connects students heading to the same place at the same time so they can share rides, split fares automatically, and coordinate safely with 1-tap SOS alerts — all inside the app. Built as a Mini Project for MCA Sem 3 at MIT World Peace University by **Parth**.

---

## 📑 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [Tech Stack](#3-tech-stack)
4. [Quick Start with Docker](#4-quick-start-with-docker)
5. [Local Development Setup](#5-local-development-setup)
6. [Environment Configuration](#6-environment-configuration)
7. [API Documentation](#7-api-documentation)
8. [Project Structure](#8-project-structure)
9. [Campus Safety & SOS System](#9-campus-safety--sos-system)
10. [Cloud Deployment Guide](#10-cloud-deployment-guide)
11. [Testing & Verification](#11-testing--verification)
12. [Troubleshooting](#12-troubleshooting)
13. [License](#13-license)

---

## 1. Project Overview

### Problem Statement
Students commuting between campus and home (or traveling to transit hubs like Pune Airport, Railway Station, or IT Parks) often pay high individual travel costs. Finding trusted co-riders on the same schedule is difficult and coordinates through fragmented chat groups.

### Solution
SplitGo provides a verified campus network:
- **Sign Up / Sign In**: College email verification (`.edu` / `.ac.in`) with automated Verified Student trust badge.
- **Post & Search Rides**: Offer or find seats in cabs, autos, or carpools with customized routes and times.
- **Fair Fare Splitting**: Automatic division of taxi meters and expressway tolls.
- **In-App Coordination**: Real-time Firebase and private chat channels.
- **1-Tap Ride SOS**: Instant safety alerts with GPS coordinates to emergency contacts & campus security.

---

## 2. Key Features

| Feature | Description |
|---|---|
| 🔐 **Student Auth & OTP** | Email + OTP registration with automatic verified badge for university emails. |
| 🛡️ **SOS Safety Circle** | Configurable emergency contacts with 1-tap live location & alert dispatch. |
| 🗺️ **Post & Match Rides** | Publish ride pools (source, destination, time, vehicle, seats available). |
| 🔍 **Filter & Search** | Filter rides by Cab, Carpool, Auto, or SUV with real-time seat tracking. |
| 💬 **Private Trip Chat** | In-app group chats unlocked upon joining or hosting a ride. |
| 💰 **Fare Calculator** | Instant per-passenger fare calculation with UPI ID integration. |
| 🌓 **Light & Dark Theme** | Fully responsive dark and light mode UI with persistent theme context. |
| 🐳 **Docker Containerized** | Multi-stage Dockerized Spring Boot API + PostgreSQL ready for any OS. |

---

## 3. Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **Mobile Frontend** | React Native + Expo | Expo ~54.0.37 / RN 0.81.5 |
| **Backend API** | Spring Boot | 3.5.4 |
| **Language (Backend)** | Java | 25 (LTS) |
| **Language (Frontend)** | TypeScript | ~5.9.2 |
| **Database** | PostgreSQL | 16 / 17 (or Neon Serverless Postgres) |
| **DB Migrations** | Flyway | 11.x (Bundled with Spring Boot) |
| **Realtime Chat** | Firebase Realtime Database | Firebase JS SDK ^12.1.0 |
| **ORM** | Spring Data JPA / Hibernate | 6.6.x |
| **Containerization** | Docker & Docker Compose | Latest |

---

## 4. Quick Start with Docker

Run the entire backend and database with a single command:

```bash
# Clone repository
git clone https://github.com/Parths01/SplitGo.git
cd SplitGo

# Start PostgreSQL and Spring Boot Backend
docker compose up -d --build
```

- Backend API: `http://localhost:8090/api`
- Health Check: `http://localhost:8090/api/health` or `http://localhost:8090/actuator/health`

To stop:
```bash
docker compose down
```

---

## 5. Local Development Setup

### Prerequisites
- **Java JDK 25+** and **Apache Maven 3.9+**
- **Node.js 20+** and **npm 10+**
- **PostgreSQL 16+** (Local or Neon Cloud)
- **Expo Go** app on your physical mobile device

### 1. Backend Setup
```bash
cd backend
mvn clean spring-boot:run
```
*Database tables and migrations will execute automatically via Flyway on port `8090`.*

### 2. Mobile App Setup
```bash
cd mobile
npm install
npx expo start
```
- Press **`a`** for Android Emulator.
- Scan the displayed QR code with the **Expo Go** app on your phone.

---

## 6. Environment Configuration

### Root `.env` / `.env.example`
```env
# PostgreSQL
POSTGRES_DB=splitgo
POSTGRES_USER=splitgo
POSTGRES_PASSWORD=root
POSTGRES_PORT=5432

# Spring Boot Backend
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/splitgo
SPRING_DATASOURCE_USERNAME=splitgo
SPRING_DATASOURCE_PASSWORD=root
SERVER_PORT=8090
OTP_TTL_MINUTES=10
APP_CORS_ALLOWED_ORIGINS=*

# Expo Mobile App
EXPO_PUBLIC_API_URL=http://10.0.2.2:8090/api
```

> 💡 **Testing on a Physical Device:** Replace `10.0.2.2` with your computer's local Wi-Fi IP (e.g. `http://192.168.1.9:8090/api`).

---

## 7. API Documentation

Base URL: `http://localhost:8090/api`

### 🔐 Auth Endpoints
- `POST /api/auth/request-otp` — Request 6-digit OTP for email verification.
- `POST /api/auth/verify-otp` — Verify OTP and receive session token. Automatically registers student in database.

### 🚗 Trips Endpoints
- `GET /api/trips` — Fetch all active rides.
- `GET /api/trips/{id}` — Get single trip details.
- `GET /api/trips/search?source={src}&destination={dest}` — Search by route.
- `POST /api/trips?userId={userId}` — Publish a new ride pool.

### 👥 Participants & Fares
- `POST /api/trips/{tripId}/participants?userId={userId}` — Join a ride.
- `GET /api/trips/{tripId}/participants` — List participants.
- `POST /api/trips/{tripId}/fares` — Record a trip expense.
- `GET /api/trips/{tripId}/fares/split` — Compute even split across riders.

### 💬 Messages
- `GET /api/trips/{tripId}/messages` — Fetch trip message history.
- `POST /api/trips/{tripId}/messages` — Send a message to co-riders.

---

## 8. Project Structure

```text
SplitGo/
├── .env.example                  # Environment configuration template
├── docker-compose.yml            # Docker orchestration (Postgres + Spring Boot)
├── README.md                     # Complete project documentation
├── start.ps1                     # One-click Windows startup script
├── stop.ps1                      # Process cleanup script
│
├── backend/                      # Spring Boot REST API (Java 25)
│   ├── Dockerfile                # Multi-stage container build
│   ├── pom.xml                   # Maven dependencies & build plugins
│   └── src/
│       ├── main/java/com/splitgo/
│       │   ├── SplitGoApplication.java
│       │   ├── config/           # CORS & GlobalExceptionHandler
│       │   ├── controller/       # Auth, Trips, Fares, Messages, Health
│       │   ├── dto/              # Request/Response payloads
│       │   ├── entity/           # User, Trip, TripParticipant, FareData, TripMessage
│       │   ├── repository/       # Spring Data JPA repositories
│       │   └── service/          # Business logic (OtpService, TripService, FareService)
│       └── main/resources/
│           ├── application.yml   # App configuration & datasource properties
│           └── db/migration/     # Flyway SQL schema migrations (V1__schema.sql)
│
└── mobile/                       # React Native Expo App (TypeScript)
    ├── App.tsx                   # Main tab navigator & theme provider
    ├── app.json                  # Expo project manifest
    ├── package.json              # Mobile dependencies & scripts
    └── src/
        ├── lib/                  # API client, Firebase, Contexts (Theme & Trips)
        └── screens/
            ├── AuthScreen.tsx    # Sign In, Sign Up & OTP Verification
            ├── HomeScreen.tsx    # Feed, 1-Tap SOS Alert & Quick Actions
            ├── BrowseTripsScreen.tsx # Search & filter open carpools
            ├── PostTripScreen.tsx    # Create a new ride pool
            ├── ChatScreen.tsx    # Real-time private trip messaging
            └── ProfileScreen.tsx # Student profile, UPI & safety management
```

---

## 9. Campus Safety & SOS System

Safety is a core pillar of SplitGo:
1. **Verified Student Trust Badge**: Automatically granted when logging in with recognized educational domains (`.edu`, `.ac.in`, `mitwpu.edu.in`).
2. **Emergency SOS Contact**: Configurable in Sign Up / Profile with parent/guardian contact numbers.
3. **1-Tap Ride SOS**: Directly accessible on the Home Screen. Dispatches location and simulated emergency alerts to campus security (`020-25431795`) and designated contacts.
4. **Private Chat Shield**: Group chats only unlock once a student is confirmed on a trip, protecting contact details from public exposure.

---

## 10. Cloud Deployment Guide

### Database (Neon Serverless Postgres)
1. Initialize Neon project via `npx neonctl@latest init`.
2. Copy the JDBC connection string:
   ```env
   SPRING_DATASOURCE_URL=jdbc:postgresql://<NEON_HOST>/neondb?sslmode=require
   SPRING_DATASOURCE_USERNAME=<NEON_USER>
   SPRING_DATASOURCE_PASSWORD=<NEON_PASSWORD>
   ```

### Backend (Render / Railway / Fly.io / AWS)
1. Link your GitHub repository.
2. Select **Docker** as the runtime environment using `backend/Dockerfile`.
3. Provide database environment variables and set `SERVER_PORT=8090`.

### Mobile App (Expo Application Services - EAS)
```bash
cd mobile
npm install -g eas-cli
eas build -p android --profile preview
```

---

## 11. Testing & Verification

- **Backend Tests:**
```bash
cd backend
mvn test
```
- **Mobile TypeScript Verification:**
```bash
cd mobile
npx tsc --noEmit
```

---

## 12. Troubleshooting

- **Port 8090 Already in Use:** Run `.\stop.ps1` or find and terminate the process using `netstat -ano | findstr :8090`.
- **OTP Verification in Offline/Demo Mode:** Use `123456` or the displayed code on screen for quick testing.
- **Physical Phone Connection:** Ensure both your PC and mobile device are connected to the same Wi-Fi network and `EXPO_PUBLIC_API_URL` uses your PC's IP address.

---

## 13. License

Distributed under the **MIT License**. See `LICENSE` for details.

*SplitGo — Built with ❤️ for MIT-WPU Students by Parth.*