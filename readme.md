
# CSIR–SERC Recruitment Portal (Flask + React)

Modern, accessible recruitment portal for CSIR–SERC with **admin-managed job posts**, **form builder with live preview**, **applicant workflow**, **document uploads + OCR**, **eligibility checks**, and **admin review** (including **CSV export**).

> This repository contains a production-ready backend (Flask) and frontend (React + Vite) with a one‑shot **Rocky Linux 9 installer**. It is organized for easy deployment on-prem or on a cloud VM.

---

## Table of Contents

- Features
- Architecture
- Tech Stack
- Folder Structure
- Installation
  - Production: Rocky Linux 9
  - Local Development
- Configuration
- Running
- API Reference
  - Auth
  - Jobs
  - Forms
  - Applications
  - Admin
- Database Schema
- Security & Roles
- Accessibility
- CSV Export
- Form Builder Usage
- Admin Review Usage
- Deployment Notes
- Roadmap
- Contributing
- License

---

## Features

### Applicant
- Browse open positions and apply.
- Multi-step application form driven by admin-defined JSON.
- Upload documents (photo, signature, proofs). Stored on MinIO (S3-compatible).
- Automatic OCR for image uploads (Tesseract).
- Eligibility check (age on **crucial date** with category-wise relaxations).
- Receipt PDF with QR code after submission.
- Applicant dashboard (track status: `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `SELECTED`, `REJECTED`).

### Admin
- Create/Edit job posts; **filterable job list** (search, category, status).
- **Form Builder** with **live preview** (text, textarea, number, date, select, checkbox, file).
- Manage **Required Documents** per form (e.g., `PHOTO`, `SIGNATURE`, `ID_PROOF`).
- Review applications: view form data, documents (with OCR text), and update status.
- **CSV export** of filtered applications.
- Labs & Departments management.

### Platform
- JWT authentication with role-based access control.
- Flask + SQLAlchemy backend; React + Vite frontend.
- NGINX reverse proxy; Gunicorn (systemd service).
- MinIO for object storage; PostgreSQL for relational data.

---

## Architecture

- **Frontend** (React + Vite): SPA served by NGINX. Communicates with backend via `/api` proxy.
- **Backend** (Flask): REST APIs, JWT auth, business logic, PDF generation.
- **Storage**: MinIO (S3-compatible) for uploads and receipts.
- **Database**: PostgreSQL (via SQLAlchemy models).
- **OCR**: Tesseract used on image uploads when `ocr=true`.

### High-level Data Flow
1. Admin creates a job post and associates/creates a form (or relies on category fallback).
2. Applicant opens a job and starts an application (draft created).
3. Applicant fills steps, uploads required documents, and submits.
4. Backend generates a receipt PDF (with QR) and stores it on MinIO.
5. Admin reviews the application, verifies documents and updates status.
6. Admin can export filtered applications to CSV.

---

## Tech Stack

**Backend**
- Flask, SQLAlchemy, Flask-Migrate, Flask-Mail, Flask-CORS
- PyJWT
- ReportLab + qrcode (receipt PDF)
- boto3 (MinIO S3 client)
- pytesseract + Pillow (OCR)

**Frontend**
- React 18, React Router v6
- Vite 5
- Tailwind CSS
- Axios

**Infra**
- NGINX, Gunicorn, systemd
- PostgreSQL 15
- MinIO server
- Rocky Linux 9

---

## Folder Structure

