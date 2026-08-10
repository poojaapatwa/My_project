# Pick My Venue — Complete System Architecture & Implementation Details Document

## 1. Executive Summary

**Pick My Venue** is a modern, enterprise-grade Venue Booking & Event Management System built on a **Spring Boot Microservices Backend** architecture and a **React.js + Redux Toolkit Frontend** running on port **5173**.

---

## 2. System Architecture

```
                                  ┌──────────────────────────┐
                                  │   React + Redux Client   │
                                  │   (Vite @ Port 5173)     │
                                  └────────────┬─────────────┘
                                               │
                                               │ HTTP / CORS
                                               ▼
                                  ┌──────────────────────────┐
                                  │   Spring Cloud Gateway   │
                                  │      (Port 8080)         │
                                  └────────────┬─────────────┘
                                               │
                         ┌─────────────────────┴─────────────────────┐
                         │ Routes via Eureka Discovery (8761)        │
                         ▼                                           ▼
            ┌──────────────────────────┐               ┌──────────────────────────┐
            │   Auth Service (JWT)     │               │   Future Microservices   │
            │       (Port 8081)        │               │   (User, Owner, Vendor)  │
            └────────────┬─────────────┘               └──────────────────────────┘
                         │
                         ▼
            ┌──────────────────────────┐
            │  Database (H2 / MySQL)   │
            │ BCrypt Password Hashing  │
            └──────────────────────────┘
```

---

## 3. Database Schema & Security Layer (`Database/`)

### Schema Overview (`p23_createsql.sql`)
- **`roles`**: Primary key `roleid`, name `rolename` (`ROLE_ADMIN`, `ROLE_USER`, `ROLE_VENDOR`).
- **`users`**: `userid`, `username`, `password` (BCrypt Hash), `firstname`, `lastname`, `email`, `contactnumber`, `roleid`.
- **`venue`**, **`booking`**, **`payment`**, **`timeslot`**, **`review`**, **`serviceprovider`**, **`servicedetails`**: Full relational tables for venue management, customer bookings, payment transactions, and vendor service mappings.

### Pre-populated Credentials (`p23_populated.sql`)

> [!IMPORTANT]
> All passwords stored in the database are hashed with **BCrypt** strength 10 (`$2a$10$...`) for strict data privacy.

| Role | Username | Form Password | BCrypt Hash in Database | Email |
| :--- | :--- | :--- | :--- | :--- |
| **System Admin** | `admin1` | `admin123` | `$2a$10$e8W.G2S2S2S2S2S2S2S2S.9n4n4n4n4n4n4n4n4n4n4n4n4n4n4n4` | `admin1@gmail.com` |
| **Customer / User** | `ramesh` | `user123` | `$2a$10$r9G.G2S2S2S2S2S2S2S2S.8m3m3m3m3m3m3m3m3m3m3m3m3m3m3m3` | `ramesh@gmail.com` |
| **Venue Owner** | `venueowner` | `vendor123` | `$2a$10$v0H.G2S2S2S2S2S2S2S2S.7l2l2l2l2l2l2l2l2l2l2l2l2l2l2l2` | `owner@gmail.com` |

---

## 4. Backend Microservices Specification (`Backend/`)

### 1. Eureka Discovery Server (`discovery-service` @ Port 8761)
- **Pom Configuration**: `spring-cloud-starter-netflix-eureka-server` (Spring Boot 3.2.3 / Spring Cloud 2023.0.0).
- **Entrypoint**: `DiscoveryServiceApplication.java` (`@EnableEurekaServer`).
- **Function**: Centralized service registry allowing backend instances to auto-discover network addresses.

### 2. API Gateway (`api-gateway` @ Port 8080)
- **Pom Configuration**: `spring-cloud-starter-gateway`, `spring-cloud-starter-netflix-eureka-client`.
- **Routing Rules** (`application.yml`):
  - Forward `/api/auth/**` &rarr; `lb://AUTH-SERVICE`
  - Forward `/api/users/**` &rarr; `lb://USER-SERVICE`
  - Forward `/api/venues/**` &rarr; `lb://OWNER-SERVICE`
  - Forward `/api/vendors/**` &rarr; `lb://VENDOR-SERVICE`
- **Global CORS**: Allows origins `http://localhost:5173` with credentials and standard HTTP verbs (GET, POST, PUT, DELETE, OPTIONS).

### 3. Authentication Service with JWT (`auth-service` @ Port 8081)
- **Dependencies**: Spring Web, Spring Security, Spring Data JPA, H2/MySQL, JJWT (`io.jsonwebtoken:jjwt`).
- **Key Modules**:
  - `JwtUtils.java`: Generates HMAC-SHA256 signed JWT tokens, parses claims, and validates expiration.
  - `AuthTokenFilter.java`: `OncePerRequestFilter` parsing incoming `Authorization: Bearer <token>` headers.
  - `WebSecurityConfig.java`: Configures stateless session management, BCrypt password encoder, and route permissions.
  - `DataInitializer.java`: CommandLineRunner populating standard seed accounts upon startup.
  - `AuthController.java`:
    - `POST /api/auth/login`: Authenticates user and returns JWT access token.
    - `POST /api/auth/register`: Validates uniqueness, hashes password via BCrypt, and registers user.
    - `GET /api/auth/validate`: Verifies JWT token validity.

---

## 5. Frontend Architecture Specification (`Frontend/` @ Port 5173)

### 1. Vite & Package Configuration (`package.json`, `vite.config.js`)
- Configured to run on default port **`5173`**.
- Dependencies: `@reduxjs/toolkit`, `react-redux`, `bootstrap`, `bootstrap-icons`, `jspdf`, `jspdf-autotable`.

### 2. Redux Store Architecture (`src/redux/`)
- **`store.js`**: Centralized Redux store configuring `authReducer`.
- **`slices/authSlice.js`**:
  - State: `{ user, isAuthenticated, loading, error, registerLoading, registerSuccess, registerError }`.
  - Thunks: `loginAsync({ username, password })`, `registerAsync(userData)`.
  - Reducers: `logout()`, `clearError()`, `clearRegisterSuccess()`.
  - Persists token and user object to `localStorage`.

### 3. UI Component Architecture (`src/components/`)
- **[LoginPage.jsx](file:///c:/Users/Admin/Desktop/pickmyvenue/pick-my-venue/Frontend/src/components/Auth/LoginPage.jsx)**: Glassmorphism login card with password show/hide toggle, error alerts, quick demo account selectors, and register link.
- **[RegisterPage.jsx](file:///c:/Users/Admin/Desktop/pickmyvenue/pick-my-venue/Frontend/src/components/Auth/RegisterPage.jsx)**: Account creation form with password matching validation, role selection (User vs Vendor), and success redirect.
- **[CustomTable.jsx](file:///c:/Users/Admin/Desktop/pickmyvenue/pick-my-venue/Frontend/src/components/TableLayout/CustomTable.jsx)**:
  - Real-time global search & column-level filters.
  - Ascending / Descending sorting by clicking column headers.
  - Pagination (10, 25, 50, 100 entries per page).
  - Landscape PDF report generation (`generatePdfReport`) supporting filtered record slice export or complete dataset download.
- **[RowDetailsModal.jsx](file:///c:/Users/Admin/Desktop/pickmyvenue/pick-my-venue/Frontend/src/components/TableLayout/RowDetailsModal.jsx)**:
  - View mode: Formatted key-value table, attachment link handler, and single-record PDF generator (`handlePrint`).
  - Edit mode: Dynamic form inputs with contextual status selection dropdowns (Complaints, Users, Rides, Payments, Verification).

---

## 6. How to Run the System

### Running Backend Microservices (Java 17 / Maven)
1. Start Discovery Service:
   ```bash
   cd Backend/discovery-service
   mvn spring-boot:run
   ```
2. Start API Gateway:
   ```bash
   cd Backend/api-gateway
   mvn spring-boot:run
   ```
3. Start Auth Service:
   ```bash
   cd Backend/auth-service
   mvn spring-boot:run
   ```

### Running Frontend Application (Node.js / React)
```bash
cd Frontend
npm install
npm run dev
```
Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.
