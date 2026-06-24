# 📝 BlogSpace — Full-Stack Blogging Platform

A production-ready blogging platform built with **React + Vite** (frontend) and **Node.js + Express + MongoDB** (backend).

---

## 🗂 Project Structure

```
blogging-platform/
├── backend/          ← Node.js REST API
└── frontend/         ← React + Vite SPA
```

---

## ✨ Features

- **Authentication** — Register, login, logout, JWT access/refresh tokens with auto-refresh
- **Blogs** — Create, read, update, delete with slugs, categories, tags, cover images
- **Comments** — Add, edit, delete with ownership checks
- **Search** — Debounced full-text blog search
- **Pagination** — Server-side with result counts
- **Protected Routes** — Auth-gated pages with redirect-back
- **Responsive UI** — Mobile-first Tailwind CSS design

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env       # fill in your values
npm install
npm run dev                # runs on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env       # set VITE_API_URL if needed
npm install
npm run dev                # runs on http://localhost:5173
```

---

## 🔌 API Endpoints

### Auth — `/api/v1/auth`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login, returns tokens |
| POST | `/logout` | Logout |
| GET | `/me` | Get current user |
| POST | `/refresh-token` | Refresh access token |

### Blogs — `/api/v1/blogs`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List blogs (search, category, pagination) |
| POST | `/` | Create blog 🔒 |
| GET | `/:identifier` | Get by id or slug |
| PATCH | `/:id` | Update blog 🔒 |
| DELETE | `/:id` | Delete blog 🔒 |
| GET | `/:blogId/comments` | List comments |
| POST | `/:blogId/comments` | Add comment 🔒 |

### Comments — `/api/v1/comments`
| Method | Path | Description |
|--------|------|-------------|
| PATCH | `/:id` | Edit comment 🔒 (owner) |
| DELETE | `/:id` | Delete comment 🔒 (owner/admin) |

🔒 = requires Bearer token

---

## 🛠 Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Joi, Helmet, Morgan  
**Frontend:** React 18, Vite, React Router v6, Axios, Tailwind CSS  
