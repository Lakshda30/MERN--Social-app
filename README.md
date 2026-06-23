<div align="center">

# 🌐 DevConnect — MERN Social Media Platform

A full-stack social media application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js).  
Users can sign up, create posts with images, like, comment, follow other users, and receive real-time notifications.

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

</div>

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Database Schema](#-database-schema)
- [Deployment](#-deployment)
- [Architecture](#-architecture)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

---

## ✨ Features

| Category | Features |
|----------|----------|
| **Authentication** | JWT-based signup & login, protected routes, persistent sessions |
| **User Profiles** | Editable bio & avatar, follower/following counts, user search |
| **Posts** | Create text + image posts, image upload via Multer, feed sorted by newest |
| **Social** | Like/unlike posts, comment threads, follow/unfollow users |
| **Notifications** | Real-time notification bell, unread count badge, mark as read |
| **UI/UX** | Material UI components, responsive design, Google Fonts (Kalam) |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 | UI library |
| React Router v6 | Client-side routing |
| Material UI (MUI) v5 | Component library & theming |
| Axios | HTTP client with JWT interceptor |
| Vercel | Frontend deployment |

### Backend
| Technology | Purpose |
|-----------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| MongoDB + Mongoose | Database & ODM |
| JWT (jsonwebtoken) | Authentication tokens |
| bcryptjs | Password hashing |
| Multer | File upload handling |
| Render | Backend deployment |

---

## 📁 Project Structure

```
devconnect-social-app/
├── .gitignore                     # Git ignore rules
├── LICENSE                        # MIT License
├── README.md                      # Project documentation
├── ARCHITECTURE_V2.md             # Detailed architecture blueprint
├── MENTOR_GUIDE.md                # Mentor/evaluator walkthrough
│
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB Atlas connection
│   ├── controllers/
│   │   ├── authController.js      # Signup, login, getMe
│   │   ├── postController.js      # CRUD posts, likes, comments
│   │   ├── userController.js      # Profiles, follow/unfollow, search
│   │   └── notificationController.js  # Notification management
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification middleware
│   │   └── upload.js              # Multer config (disk storage)
│   ├── models/
│   │   ├── User.js                # User schema
│   │   ├── Post.js                # Post schema (embedded likes/comments)
│   │   └── Notification.js        # Notification schema
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth/*
│   │   ├── postRoutes.js          # /api/posts/*
│   │   ├── userRoutes.js          # /api/users/*
│   │   └── notificationRoutes.js  # /api/notifications/*
│   ├── uploads/                   # Uploaded images (gitignored)
│   │   └── .gitkeep
│   ├── utils/
│   │   └── createNotification.js  # Notification helper utility
│   ├── .env.example               # Environment variable template
│   ├── package.json
│   ├── package-lock.json
│   └── server.js                  # Express app entry point
│
└── frontend/
    ├── public/
    │   ├── index.html             # HTML template
    │   ├── manifest.json          # PWA manifest
    │   └── robots.txt             # Crawling rules
    ├── src/
    │   ├── api/
    │   │   └── axios.js           # Axios instance + JWT interceptor
    │   ├── components/
    │   │   ├── Navbar.jsx         # App bar with notifications
    │   │   ├── NotificationBell.jsx  # Notification dropdown
    │   │   ├── CreatePost.jsx     # Post creation form
    │   │   ├── PostCard.jsx       # Post display card
    │   │   ├── CommentList.jsx    # Comment list & input
    │   │   └── ProtectedRoute.jsx # Auth route guard
    │   ├── context/
    │   │   └── AuthContext.js     # Auth state management
    │   ├── pages/
    │   │   ├── Feed.jsx           # Main feed page
    │   │   ├── Profile.jsx        # User profile page
    │   │   ├── Login.jsx          # Login form
    │   │   └── Signup.jsx         # Registration form
    │   ├── theme.js               # MUI theme config
    │   ├── App.js                 # Router setup
    │   ├── index.js               # React entry point
    │   └── index.css              # Global styles
    ├── .env.example               # Environment variable template
    ├── vercel.json                # Vercel SPA rewrite config
    ├── package.json
    └── package-lock.json
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v14 or higher
- [MongoDB Atlas](https://www.mongodb.com/atlas) account (free tier works)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/devconnect-social-app.git
cd devconnect-social-app
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env        # Create environment file
# Edit .env with your MongoDB URI and JWT secret
npm install                  # Install dependencies
npm run dev                  # Start with nodemon → http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env        # Create environment file
# Edit .env if backend is not on localhost:5000
npm install                 # Install dependencies
npm start                   # Start dev server → http://localhost:3000
```

### 4. Open in Browser

Navigate to `http://localhost:3000` — the app is ready to use!

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/socialapp` |
| `JWT_SECRET` | Secret key for signing JWT tokens | Use a long random string (32+ chars) |
| `PORT` | Server port | `5000` |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:3000` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:5000/api` |

> **⚠️ Important:** Never commit `.env` files. Use `.env.example` as a template.

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/signup` | No | Register a new user |
| `POST` | `/api/auth/login` | No | Login, returns JWT token |
| `GET` | `/api/auth/me` | Yes | Get current authenticated user |

### Posts

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/posts` | No | Get all posts (newest first) |
| `POST` | `/api/posts` | Yes | Create post (multipart: `content`, `image`) |
| `PUT` | `/api/posts/:id/like` | Yes | Toggle like/unlike |
| `POST` | `/api/posts/:id/comment` | Yes | Add a comment |

### Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/users/search?q=` | No | Search users by username |
| `GET` | `/api/users/:username` | Yes | Get user profile |
| `GET` | `/api/users/:username/posts` | No | Get user's posts |
| `PUT` | `/api/users/me` | Yes | Update own profile |
| `POST` | `/api/users/:id/follow` | Yes | Toggle follow/unfollow |

### Notifications

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/notifications` | Yes | Get last 50 notifications |
| `GET` | `/api/notifications/unread-count` | Yes | Get unread count |
| `PUT` | `/api/notifications/:id/read` | Yes | Mark one as read |
| `PUT` | `/api/notifications/read-all` | Yes | Mark all as read |

> **Auth:** Send JWT as `Authorization: Bearer <token>` header.

---

## 🗄️ Database Schema

### Users Collection
| Field | Type | Details |
|-------|------|---------|
| `username` | String | Unique, 3–30 characters |
| `email` | String | Unique, lowercase |
| `password` | String | bcrypt hashed, min 6 chars |
| `bio` | String | Max 160 characters |
| `avatar` | String | Image path |
| `followers` | [ObjectId] | References to User |
| `following` | [ObjectId] | References to User |
| `timestamps` | Date | Auto-generated |

### Posts Collection
| Field | Type | Details |
|-------|------|---------|
| `user` | ObjectId | Ref → User |
| `username` | String | Denormalized for display |
| `content` | String | Post text |
| `image` | String | Upload path |
| `likes` | [String] | Array of usernames |
| `comments` | [Subdoc] | `{ username, text, createdAt }` |
| `timestamps` | Date | Auto-generated |

### Notifications Collection
| Field | Type | Details |
|-------|------|---------|
| `recipient` | ObjectId | Ref → User |
| `sender` | ObjectId | Ref → User |
| `type` | String | `like`, `comment`, or `follow` |
| `post` | ObjectId | Ref → Post (nullable) |
| `message` | String | Human-readable text |
| `isRead` | Boolean | Default: false |

---

## 🚢 Deployment

### MongoDB Atlas
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. **Database Access** → create a database user with username & password.
3. **Network Access** → add `0.0.0.0/0` to allow connections from any IP.
4. Click **Connect** → **Drivers** → copy the connection string.
5. Use it as `MONGO_URI` in your backend `.env`.

### Backend → Render
1. Create a **Web Service** on [Render](https://render.com).
2. Connect your GitHub repo.
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.
5. Deploy and note the URL (e.g., `https://devconnect-api.onrender.com`).

> **Note:** Uploaded images on Render's free tier are **ephemeral** (cleared on redeploy). For persistence, swap Multer disk storage for Cloudinary or AWS S3.

### Frontend → Vercel
1. Create a **New Project** on [Vercel](https://vercel.com).
2. Import your GitHub repo.
3. Configure:
   - **Framework Preset:** Create React App
   - **Root Directory:** `frontend`
4. Add environment variable: `REACT_APP_API_URL` → your Render backend URL + `/api`.
5. Deploy and note the URL (e.g., `https://devconnect.vercel.app`).
6. Go back to Render → update `CLIENT_URL` to match the Vercel URL.

---

## 🏗️ Architecture

For a detailed architecture breakdown including data flow diagrams, middleware pipeline, and security analysis, see:

- 📐 [ARCHITECTURE_V2.md](ARCHITECTURE_V2.md) — System design blueprint
- 📖 [MENTOR_GUIDE.md](MENTOR_GUIDE.md) — Comprehensive project walkthrough for evaluators

### High-Level Overview

```
┌─────────────┐     HTTP/REST      ┌──────────────┐     Mongoose     ┌──────────────┐
│   React 18  │ ◄──────────────► │  Express.js  │ ◄──────────────► │ MongoDB Atlas│
│   (Vercel)  │     Axios + JWT    │  (Render)    │                  │   (Cloud)    │
└─────────────┘                    └──────────────┘                  └──────────────┘
```

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'feat: add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Lakshda Sharma**

---

<div align="center">

⭐ **If you found this project helpful, please give it a star!** ⭐

</div>
