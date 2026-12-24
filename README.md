# වඩු මඩුව (Vadu Maduwa) - Carpentry Workshop Management System

[![React](https://img.shields.io/badge/Frontend-React.js-blue.svg)](https://reactjs.org/)
[![Spring Boot](https://img.shields.io/badge/Backend-Java%20Spring%20Boot-green.svg)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/Database-MySQL-orange.svg)](https://www.mysql.com/)
[![Trilingual](https://img.shields.io/badge/Languages-EN%20%7C%20SI%20%7C%20TA-purple.svg)](#)

**Vadu Maduwa (වඩු මඩුව)** is a web-based Carpentry Workshop Management System developed to manage traditional woodworking shop operations, showcase custom solid-timber doors, windows, staircases, and pantry cupboards, handle trilingual customer inquiries, and coordinate bespoke carpentry orders without fixed pricing.

---

## Key Features

### Customer Web Portal
- **Trilingual Support**: Switch seamlessly between **English (EN)**, **සිංහල (SI)**, and **தமிழ் (TA)**.
- **Carpentry Catalog & Showcase Gallery**: Filterable workshop designs (Wooden Doors, Pantry Cupboards, Staircases, Windows) with live search and lightbox photo inspection.
- **Custom Order Submission**: Choose woodwork type, timber species, polish finish, and dimensions, upload reference sketches/photos, and submit directly to the workshop order desk and WhatsApp.
- **Client Reviews & Contact Desk**: Verified customer feedback moderation and inquiry submission backed by REST APIs.

### Admin Management Dashboard
- **Executive Overview**: Live KPI cards, 10-stage order pipeline tracking, overdue/due-soon alerts, and workload charts.
- **Custom Order Desk**: Table and Kanban views, sequential `WM-YYYY-XXXX` order tracking, verified workshop measurements, scheduling, attachments, internal notes, status history, CSV export, and printable workshop job cards.
- **Customer Directory, Inquiries, Catalog, Gallery & Feedback**: Full server-backed CRUD and moderation tools.
- **Security**: JWT authentication, BCrypt password hashing, and login attempt throttling.

---

## Technology Stack

- **Frontend**: React.js (Vite), TailwindCSS, Lucide Icons (`lucide-react`), Axios.
- **Backend**: Java 17 Spring Boot REST API, Spring Security, Spring Data JPA, JWT Authentication.
- **Database**: MySQL 8.x.

---

## Quick Start Guide

### 1. Frontend Development Setup
```bash
cd woodcraftpro-frontend
npm install
npm run dev
```

### 2. Backend Setup
Set environment variables (`SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `APP_JWT_SECRET`, and `APP_ADMIN_USERNAME`/`APP_ADMIN_PASSWORD` when initializing a fresh database), then run:
```bash
cd woodcraftpro-backend
mvnw spring-boot:run
```

---

## Author
Developed by **Dishmi Dahara**
