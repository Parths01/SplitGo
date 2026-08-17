# SplitGo - Build Process & Task Tracker

This document outlines the step-by-step process for building the **SplitGo** project. It serves as a checklist to track what has been completed and what is still remaining.

## Phase 1: Project Initialization & Setup
- [x] Initialize Git repository
- [x] Define project architecture and tech stack
- [x] Set up base directory structure (`backend/` and `mobile/`)
- [x] Create `docker-compose.yml` for local PostgreSQL database
- [x] Create environment variable templates (`.env.example`)
- [x] Write initial `README.md` with project specifications

## Phase 2: Backend Development (Spring Boot)
- [x] Initialize Spring Boot project with required dependencies (Web, JPA, PostgreSQL, etc.)
- [x] Configure database connection properties
- [x] Define database schema (Users, Trips, Participants, Fare Data)
- [x] Create entity classes and JPA repositories
- [x] Implement Health Check API endpoint (`GET /api/health`)
- [x] Implement Mock OTP Auth service (`POST /api/auth/request-otp`, `POST /api/auth/verify-otp`)
- [ ] Implement Core Trip APIs (Create Trip, Get Trips, Get Trip by ID)
- [ ] Implement Trip Participation APIs (Join Trip, Update Status)
- [ ] Implement Fare Splitting calculation logic in backend

## Phase 3: Mobile App Development (React Native / Expo)
- [x] Initialize Expo React Native project
- [x] Setup Firebase configuration placeholders (`mobile/src/lib/firebase.ts`)
- [x] Create basic demo UI structure
- [ ] Setup app navigation (React Navigation)
- [ ] Create Login & OTP Verification screens
- [ ] Integrate Mobile app with Backend Auth APIs
- [ ] Create "Post a Trip" screen and form
- [ ] Create "Browse Trips" feed/screen
- [ ] Create "Trip Details" screen
- [ ] Create "My Trips" dashboard (Posted vs. Joined trips)

## Phase 4: Chat & Coordination Integration
- [ ] Configure Firebase Realtime Database in Firebase Console
- [ ] Implement Realtime Chat UI component
- [ ] Link Chat sessions to specific trips
- [ ] Add system messages for trip status changes (e.g., "Trip is now full")

## Phase 5: Refinement, Polish & Demo Prep
- [ ] Apply consistent styling, colors, and branding across the app
- [ ] Add loading states and error handling for API calls
- [ ] Test end-to-end flow: User A creates trip -> User B joins -> Chat -> Complete
- [ ] Review and clean up codebase
- [ ] Finalize documentation for viva/presentation

---
*Note: Check off (`[x]`) items as they are completed during the development lifecycle.*
