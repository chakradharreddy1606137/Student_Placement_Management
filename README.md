# Platform 1 · Student Placement Management System

**Is your placement confirmed, RAC or waitlisted?**

![The home page with a departure board of campus jobs](frontend/public/share.png)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-brightgreen?style=for-the-badge&logo=github)](https://chakradharreddy1606137.github.io/Student_Placement_Management/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)

> 🌐 **Live Website Link:** **[https://chakradharreddy1606137.github.io/Student_Placement_Management/](https://chakradharreddy1606137.github.io/Student_Placement_Management/)**  
> *Click the link above to test the interactive Student, Company, and Admin portals live in your browser.*

---

A full-stack web application that streamlines the campus placement process by connecting **Students**, **Companies**, and **Administrators** through a secure, role-based platform.

---

## What makes it different

Students see campus jobs on a railway departure board, with the words of an Indian train ticket:

| Status | Meaning |
|---|---|
| **CNF** | You can apply now |
| **RAC** | You are one skill away |
| **WL 2** | Two skills are missing |
| **REGRET** | Your CGPA is below the minimum |

- **Next stop** names the one skill that opens the most jobs, and how much they pay.
- **What if I learned…** flips the board live when a student tries out a skill. Nothing is saved.
- **My ticket** is a picture to share. It holds no email address, phone number or CGPA.
- The result follows fixed rules, the same ones the server applies, so every status can be explained. No AI guesses.

---

## 📋 Table of Contents

- [🌐 Live Demo](https://chakradharreddy1606137.github.io/Student_Placement_Management/)

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [User Roles](#user-roles)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Security Model](#security-model)
- [Prerequisites](#prerequisites)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Running the Application](#running-the-application)
- [Testing Results](#testing-results)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [License](#license)

---

## Overview

The **Student Placement Management System** is a role-based web application that manages the end-to-end placement process:

- Students can browse jobs, apply, and track their application status
- Companies can post jobs, review applicants, and update application statuses
- Administrators have full management access to all entities in the system

Authentication is handled via **JWT (JSON Web Tokens)**, with every API endpoint protected by Spring Security role-based access control.

---

## Features

### 👨‍🎓 Student
- Register and maintain a profile (CGPA, college, degree, skills, resume)
- Browse available job listings
- Apply to jobs (with eligibility checks: CGPA threshold, deadline)
- Track all submitted applications and their statuses
- View own profile securely via `/api/students/me`

### 🏢 Company
- Register and maintain a company profile
- Post new job listings with requirements (CGPA threshold, deadline, job type)
- View all applications received for company's jobs
- Update application statuses: `PENDING → ACCEPTED / SELECTED / REJECTED`
- Ownership enforced — cannot access other companies' data

### 🔑 Admin
- View and manage all students, companies, jobs, and applications
- Placement office overview: totals, packages, placement rate by branch, and drives and selections month by month, all counted from the stored records
- Delete student/company/job records
- Update any application status
- Full access to all management endpoints

### 📊 The 2027 sample season
The live demo opens with one full made-up season: **800 students of the 2027 batch, 42 companies, 122 jobs and 1,431 applications**. The students, companies and colleges are invented; any match with a real one is by chance.

- In the browser it is built by `frontend/src/utils/seasonData.js`.
- The server can load the same season into an empty local database. Set `SAMPLE_SEASON=true` before the first start (`docker-compose` does this for you). It is off by default. Do not set it on a real database.
- After changing `seasonData.js`, run `npm run export-season` in `frontend` so both sides stay the same.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, React Router v7, Axios |
| **Build Tool** | Vite 8 |
| **Backend** | Spring Boot 3.3.3 |
| **Language** | Java 17 |
| **Security** | Spring Security + JWT (JJWT 0.12.6) |
| **ORM** | Spring Data JPA / Hibernate |
| **Database** | MySQL 8 |
| **API Style** | RESTful JSON API |

---

## System Architecture

```
┌─────────────────────────────────────────┐
│           Browser (React + Vite)        │
│         http://localhost:5174           │
│                                         │
│  ┌──────────┐  ┌──────────┐  ┌───────┐ │
│  │ Student  │  │ Company  │  │ Admin │ │
│  │  Pages   │  │  Pages   │  │ Pages │ │
│  └────┬─────┘  └────┬─────┘  └───┬───┘ │
│       └─────────────┴────────────┘      │
│              axiosInstance               │
│        (JWT injected via interceptor)   │
└──────────────────┬──────────────────────┘
                   │ HTTP REST
┌──────────────────▼──────────────────────┐
│       Spring Boot Backend               │
│       http://localhost:8083             │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │     JWT Authentication Filter   │    │
│  └────────────────┬────────────────┘    │
│  ┌────────────────▼────────────────┐    │
│  │     Spring Security (RBAC)      │    │
│  └────────────────┬────────────────┘    │
│  ┌────────────────▼────────────────┐    │
│  │  Controllers → Services →       │    │
│  │  Repositories (JPA)             │    │
│  └────────────────┬────────────────┘    │
└──────────────────┬──────────────────────┘
                   │ JDBC
┌──────────────────▼──────────────────────┐
│           MySQL Database                │
│       placement_management              │
└─────────────────────────────────────────┘
```

---

## User Roles & Built-in Accounts

| Role | Name | Email | Login Portal | Affiliation / Details |
|------|------|-------|--------------|-----------------------|
| `ADMIN` | Chakri (Admin) | `chakri@gmail.com` | `/login/admin` | System Administrator |
| `ADMIN` | Chakri (Admin) | `kcr1606137@gmail.com` | `/login/admin` | System Administrator |
| `COMPANY` | Ram | `ram_214@gmail.com` | `/login/company` | Quillbanyan (Hyderabad) |
| `COMPANY` | Venki | `venki_387@gmail.com` | `/login/company` | Tamarind Orbit (Nagpur) |
| `COMPANY` | Prasanna | `prasanna_562@gmail.com` | `/login/company` | Monsoonbyte (Bangalore) |
| `STUDENT` | Swati Rajput | `swatirajput@gmail.com` | `/login/student` | Neelakurinji Institute of Technology (B.Tech CSE, 2027) |
| `STUDENT` | Praval | `praval_635@gmail.com` | `/login/student` | Vennelapuram Engineering College (B.Tech ECE, 2027) |
| `STUDENT` | Abhinav | `abhinav_789@gmail.com` | `/login/student` | Suryatara College of Engineering (B.Tech ECE, 2027) |
| `STUDENT` | Srita | `srita_842@gmail.com` | `/login/student` | Chandravanka Institute of Engineering (B.Tech CSE, 2027) |
| `STUDENT` | Nitya | `nitya_123@gmail.com` | `/login/student` | Neelakurinji Institute of Technology (B.Tech CSE, 2027) |

> 🛡️ **Passwords are not stored in this repository.** The backend reads them from `ADMIN_PASSWORD` (admin accounts) and `DEMO_PASSWORD` (company and student accounts). Accounts stay locked until these are set.

### Account protection

- Sign-up needs a code sent by email (when an email server is set up). Codes work for 10 minutes, once, with 5 tries.
- 5 wrong passwords from one device, or 30 for one account, mean a 15-minute wait. All copies of the app share these counts.
- **Every login has two steps**, for students, companies and admins: the password, then a code from an authenticator app. The first login links the phone and shows 8 recovery codes. Until then the server gives only a 15-minute pass that cannot read or change anything.
- **Security** page (all roles): change password, or move the second step to a new phone.
- Changing or resetting a password logs out all other devices.
- An admin can reset the second step for a student who lost their phone (Manage Students). The next login links a new one. Admins should keep their recovery codes safe: if the only admin loses both, delete that admin's row in the `account_security` table.
>
> The [Live Demo](https://chakradharreddy1606137.github.io/Student_Placement_Management/) falls back to sample data in your browser when the backend is offline. In that mode every account uses the password `demo-only`, and the login page shows a sample code for the second step.

---

## Database Schema

```sql
users
  id, name, email, password (BCrypt), role (STUDENT/COMPANY/ADMIN)

students
  id, user_id (FK → users), college, degree, branch, graduation_year,
  cgpa, phone, resume_url

companies
  id, user_id (FK → users), company_name, description, website, location

jobs
  id, company_id (FK → companies), title, description, location, salary,
  job_type, minimum_cgpa, experience_required, deadline, created_at

applications
  id, student_id (FK → students), job_id (FK → jobs), status, applied_at

skills
  id, student_id (FK → students), name
```

### Entity Relationships

```
User 1──1 Student
User 1──1 Company
Company 1──* Job
Student 1──* Application
Job 1──* Application
Student 1──* Skill
```

---

## API Endpoints

### Authentication (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/register` | Student sign-up; emails a code when an email server is set up |
| POST | `/api/auth/register/confirm` | Finish sign-up with the emailed code |
| POST | `/api/auth/forgot-password` | Email a password reset code |
| POST | `/api/auth/reset-password` | Choose a new password with the code |

### Students
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/students/me` | STUDENT | Get own profile |
| PUT | `/api/students/me` | STUDENT | Edit own profile (CGPA locks after the first application) |
| GET | `/api/students` | ADMIN | List all students |
| GET | `/api/students/{id}` | ADMIN | Get student by ID |
| POST | `/api/students` | ADMIN | Create student profile |
| DELETE | `/api/students/{id}` | ADMIN | Delete student |

### Companies
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/companies/me` | COMPANY | Get own company profile |
| GET | `/api/companies` | ADMIN | List all companies |
| GET | `/api/companies/{id}` | ADMIN | Get company by ID |
| DELETE | `/api/companies/{id}` | ADMIN | Delete company |

### Jobs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/jobs` | STUDENT, COMPANY, ADMIN | List all jobs |
| GET | `/api/jobs/{id}` | STUDENT, COMPANY, ADMIN | Get job details |
| POST | `/api/jobs` | COMPANY, ADMIN | Create job posting |
| DELETE | `/api/jobs/{id}` | COMPANY (own), ADMIN | Delete job |

### Applications
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/applications/my` | STUDENT | View own applications |
| POST | `/api/applications` | STUDENT | Apply for a job |
| GET | `/api/applications` | COMPANY (own jobs), ADMIN | List applications |
| PATCH | `/api/applications/{id}/status` | COMPANY (own), ADMIN | Update status |
| DELETE | `/api/applications/{id}` | COMPANY (own), ADMIN | Delete application |

### Users
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | ADMIN | List all users |

---

## Security Model

### JWT Authentication Flow

```
1. POST /api/auth/login  { email, password }
2. Server validates BCrypt password
3. JWT issued (HS384, 1-hour expiry)
4. Frontend stores token in localStorage
5. Every request sends: Authorization: Bearer <token>
6. JwtAuthenticationFilter validates token on each request
7. Spring Security checks role-based access
```

### Role-Based Access Control (RBAC)

Enforced at **two layers**:

1. **Spring Security** (`SecurityConfig.java`) — URL path + HTTP method role matching
2. **Service/Controller layer** — ownership verification (e.g., Company A cannot modify Company B's applications)

### Key Security Behaviors

| Scenario | Result |
|----------|--------|
| No JWT token | `403 Forbidden` |
| Tampered/invalid JWT | `403 Forbidden` |
| Student → admin endpoint | `403 Forbidden` |
| Company → student endpoint | `403 Forbidden` |
| Company A → Company B's data | `403 Forbidden` |
| Admin → any endpoint | `200 OK` |

---

## Prerequisites

| Tool | Version |
|------|---------|
| Java JDK | 17+ |
| Maven | 3.9+ |
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.0+ |

---

## Database Setup

1. **Start MySQL server**

2. **Create the database:**

```sql
CREATE DATABASE placement_management;
```

3. **Create the tables:**

```sql
USE placement_management;

CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('STUDENT', 'COMPANY', 'ADMIN') NOT NULL
);

CREATE TABLE students (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNIQUE NOT NULL,
  college VARCHAR(255),
  degree VARCHAR(100),
  branch VARCHAR(100),
  graduation_year INT,
  cgpa DECIMAL(4,2),
  phone VARCHAR(20),
  resume_url VARCHAR(500),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE companies (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNIQUE NOT NULL,
  company_name VARCHAR(255),
  description TEXT,
  website VARCHAR(255),
  location VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE jobs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  company_id BIGINT NOT NULL,
  title VARCHAR(255),
  description TEXT,
  location VARCHAR(255),
  salary DECIMAL(12,2),
  job_type ENUM('FULL_TIME','PART_TIME','INTERNSHIP'),
  minimum_cgpa DECIMAL(4,2),
  experience_required VARCHAR(100),
  deadline DATE,
  created_at DATETIME,
  FOREIGN KEY (company_id) REFERENCES companies(id)
);

CREATE TABLE applications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  job_id BIGINT NOT NULL,
  status ENUM('PENDING','ACCEPTED','SELECTED','REJECTED') DEFAULT 'PENDING',
  applied_at DATETIME,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (job_id) REFERENCES jobs(id)
);

CREATE TABLE skills (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  name VARCHAR(100),
  FOREIGN KEY (student_id) REFERENCES students(id)
);
```

4. **Choose the account passwords** before starting the backend. The built-in accounts are created on first start:

```bash
export ADMIN_PASSWORD='choose-your-own'
export DEMO_PASSWORD='choose-another'
```

---

## Backend Setup

1. **Navigate to the backend directory:**

```bash
cd backend
```

2. **Configure** `src/main/resources/application.properties`:

All secrets use environment variables with local defaults:

```properties
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/placement_management}
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:root}
jwt.secret=${JWT_SECRET:}
app.admin-password=${ADMIN_PASSWORD:}
app.demo-password=${DEMO_PASSWORD:}
app.sample-season=${SAMPLE_SEASON:false}
cors.allowed-origins=${CORS_ORIGINS:http://localhost:5173,http://localhost:5174}
```

For production, set environment variables instead of editing the file.

3. **Build and run:**

```bash
mvn clean install
mvn spring-boot:run
```

Backend starts at: **http://localhost:8083**

---

## Frontend Setup

1. **Navigate to the frontend directory:**

```bash
cd frontend
```

2. **Install dependencies:**

```bash
npm install
```

3. **API base URL** is configured via environment variable in `src/utils/axiosInstance.js`:

```javascript
baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8083'
```

For production builds, set `VITE_API_URL` before running `npm run build`.

4. **Start the development server:**

```bash
npm run dev
```

Frontend starts at: **http://localhost:5174**

---

## Running the Application

Start all three services in order:

```bash
# 1. Ensure MySQL is running with placement_management database

# 2. Start Backend (Terminal 1)
cd backend
mvn spring-boot:run

# 3. Start Frontend (Terminal 2)
cd frontend
npm run dev
```

Open your browser: **http://localhost:5174**

### Login (Development)

Use the [built-in accounts](#user-roles--built-in-accounts) with the passwords you set in `ADMIN_PASSWORD` and `DEMO_PASSWORD`.

---

## Testing Results

### Security Testing — 49/49 PASS ✅

| Test Block | Tests | Result |
|------------|-------|--------|
| Unauthenticated access | 7 | ✅ All blocked (403) |
| Student → admin/company endpoints | 7 | ✅ All blocked (403) |
| Company → student/admin endpoints | 6 | ✅ All blocked (403) |
| Admin full access | 5 | ✅ All allowed (200) |
| Student profile isolation | 4 | ✅ Enforced |
| Company profile isolation | 3 | ✅ Enforced |
| Cross-company ownership | 8 | ✅ All blocked (403) |
| Invalid/tampered JWT | 3 | ✅ All rejected (403) |
| Student own application access | 2 | ✅ Correct |
| Job management ownership | 2 | ✅ All blocked (403) |
| Post-logout protection | 2 | ✅ All blocked (403) |

### Workflow Testing

| Workflow | Result |
|----------|--------|
| 15.2 Authentication (5 cases) | ✅ PASS |
| 15.3 Student Workflow (9 tests) | ✅ PASS |
| 15.4 Company Workflow | ✅ PASS |
| 15.5 Admin Workflow | ✅ PASS |
| 15.6 Security Testing (49 tests) | ✅ PASS |

---

## Project Structure

```
Student_Placement/
├── README.md
├── .gitignore
│
├── frontend/                            # React + Vite Frontend
│   ├── src/
│   │   ├── utils/
│   │   │   └── axiosInstance.js         # Axios with JWT interceptor
│   │   ├── pages/
│   │   │   ├── Home.jsx                 # Landing page
│   │   │   ├── Login.jsx                # Role-based login
│   │   │   ├── ProtectedRoute.jsx       # Route guard component
│   │   │   ├── StudentDashboard.jsx     # Student home
│   │   │   ├── StudentProfile.jsx       # Student profile view
│   │   │   ├── Jobs.jsx                 # Job listings
│   │   │   ├── JobDetails.jsx           # Single job view
│   │   │   ├── ApplyJob.jsx             # Job application form
│   │   │   ├── MyApplications.jsx       # Student's applications
│   │   │   ├── CompanyDashboard.jsx     # Company home
│   │   │   ├── CompanyProfile.jsx       # Company profile view
│   │   │   ├── PostJob.jsx              # Create job posting
│   │   │   ├── MyJobs.jsx               # Company's job listings
│   │   │   ├── JobApplications.jsx      # Applications for a job
│   │   │   ├── AdminDashboard.jsx       # Admin home
│   │   │   ├── ManageStudents.jsx       # Admin: student CRUD
│   │   │   ├── ManageCompanies.jsx      # Admin: company CRUD
│   │   │   ├── ManageJobs.jsx           # Admin: job management
│   │   │   └── ManageApplications.jsx   # Admin: application management
│   │   ├── App.jsx                      # Route definitions
│   │   └── main.jsx                     # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend/                             # Spring Boot Backend
│   ├── pom.xml
│   └── src/main/java/com/example/placement/
│       ├── PlacementManagementApplication.java
│       ├── config/
│       │   ├── SecurityConfig.java          # RBAC + CORS
│       │   └── JwtAuthenticationFilter.java # JWT filter
│       ├── controller/
│       │   ├── AuthController.java          # Login/Register
│       │   ├── StudentController.java
│       │   ├── CompanyController.java
│       │   ├── JobController.java
│       │   ├── ApplicationController.java
│       │   └── UserController.java
│       ├── dto/                             # Data Transfer Objects
│       ├── service/
│       │   ├── StudentService.java
│       │   ├── CompanyService.java
│       │   ├── JobService.java
│       │   ├── ApplicationService.java
│       │   ├── JwtService.java              # Token generation/validation
│       │   └── CustomUserDetailsService.java
│       ├── model/
│       │   ├── User.java
│       │   ├── Student.java
│       │   ├── Company.java
│       │   ├── Job.java
│       │   ├── Application.java
│       │   └── Skill.java
│       └── repository/
│           ├── UserRepository.java
│           ├── StudentRepository.java
│           ├── CompanyRepository.java
│           ├── JobRepository.java
│           └── ApplicationRepository.java
│
└── database/
    └── schema.sql                           # Database schema
```

---

## Deployment

### Backend (Spring Boot)

1. **Build the JAR:**

```bash
cd backend
mvn clean package -DskipTests
```

2. **Run on server with environment variables:**

```bash
DB_URL=jdbc:mysql://PROD_HOST:3306/placement_management \
DB_USERNAME=prod_user \
DB_PASSWORD=prod_pass \
JWT_SECRET=YOUR_STRONG_256_BIT_SECRET \
ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD \
DEMO_PASSWORD=YOUR_DEMO_PASSWORD \
CORS_ORIGINS=https://your-frontend.vercel.app \
SHOW_SQL=false \
java -jar target/placement-management-0.0.1-SNAPSHOT.jar
```

Deploy to: **Railway**, **Render**, **AWS Elastic Beanstalk**, or **Heroku**

### Frontend (React/Vite)

1. Set the production API URL via environment variable
2. Build the production bundle:

```bash
cd frontend
VITE_API_URL=https://your-backend.railway.app npm run build
```

3. Deploy the `dist/` folder to:
   - **GitHub Pages (Active)**: Automated via `.github/workflows/deploy.yml` → [Live Demo](https://chakradharreddy1606137.github.io/Student_Placement_Management/)
   - **Vercel** (recommended for Vite): `vercel --prod`
   - **Netlify**: drag-and-drop `dist/` folder
   - **AWS S3** + CloudFront

### Database (MySQL)

- Use **PlanetScale**, **Railway MySQL**, **AWS RDS**, or any managed MySQL service
- Run the schema SQL from the [Database Setup](#database-setup) section
- Update `application.properties` to point to the production database host

### Pre-Deployment Checklist

- [ ] Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` environment variables
- [ ] Set `JWT_SECRET` to a strong random 256-bit key
- [ ] Set `ADMIN_PASSWORD` and `DEMO_PASSWORD` to private values
- [ ] Set `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` and `MAIL_FROM`. **Without them new accounts are not verified by email and forgotten passwords cannot be reset**
- [ ] Set `CORS_ORIGINS` to your production frontend URL
- [ ] Set `SHOW_SQL=false` for production
- [ ] Set `VITE_API_URL` to your production backend URL before building frontend
- [ ] Enable HTTPS on both frontend and backend
- [ ] Verify `spring.jpa.hibernate.ddl-auto=validate` (never `create` in production)

---

## License

This project was developed as part of an academic placement management system.
