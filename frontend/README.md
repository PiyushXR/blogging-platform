# BlogSpace Frontend

React + Vite SPA for the BlogSpace blogging platform.

## Setup

```bash
cp .env.example .env
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # preview production build
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

## Folder Structure

```
src/
├── components/
│   ├── common/     Navbar, Footer, Spinner, Alert, Avatar, Pagination, SearchBar, ProtectedRoute
│   ├── blog/       BlogCard, BlogForm
│   └── comment/    CommentSection, CommentForm, CommentItem
├── context/        AuthContext (global auth state)
├── hooks/          useBlogs, useDebounce
├── layouts/        MainLayout
├── pages/          HomePage, BlogDetailsPage, CreateBlogPage, EditBlogPage, LoginPage, RegisterPage
├── services/       api.js (axios + interceptors), authService, blogService, commentService
└── utils/          helpers (formatDate, extractError, truncate, getInitials)
```
