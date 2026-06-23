# PlanetFeed (MERN Social Feed) — Mentor's Project Walkthrough

A senior-mentor-style breakdown of the project: what it is, how it works, what you personally
need to do, and how to talk about it in an interview.

---

## 1. What is your role as a developer in this project?

The AI generated a **correct, working first draft**. That is maybe 30% of the job. Your role as
the developer who owns this project is everything around that draft:

- **Understand every file** well enough to explain *why* it exists, not just *that* it exists.
  If you can't explain why `authMiddleware.js` is separate from `authController.js`, you don't
  own the code yet — you're just hosting it.
- **Configure the real-world values** the AI could never know: your actual MongoDB Atlas
  credentials, your actual JWT secret, your actual deployed URLs. Nothing runs until you do this
  (see sections 7 and 8).
- **Test the flows yourself**, manually, end to end — signup, login, post, like, comment — before
  you trust any of it. AI-generated code is "probably right," not "verified."
- **Make the trade-off calls.** E.g. this project stores uploaded images on local disk
  (`backend/uploads`). That's fine for learning, but on Render's free tier that folder gets wiped
  on every redeploy. Deciding whether to live with that or swap in Cloudinary/S3 is *your* call,
  not the AI's.
- **Harden and extend it.** Add validation, rate limiting, pagination, tests — whatever the next
  version needs. The AI wrote v1. You are the maintainer of v2 onward.
- **Be able to defend it.** In a code review or an interview, "an AI wrote this" is not an answer.
  "Here's why I structured auth this way, here's the trade-off I made with image storage" is.

Think of the AI as a fast junior developer who handed you a pull request. Your job is to review
it, understand it deeply, and be the one who signs off.

---

## 2. Which files are frontend vs backend?

```
backend/   →  Node.js + Express + MongoDB (the API server)
frontend/  →  React + Material UI (what the user sees in the browser)
```

| Backend (`backend/`) | Frontend (`frontend/`) |
|---|---|
| `server.js` | `src/index.js` |
| `config/db.js` | `src/App.js` |
| `models/User.js`, `models/Post.js` | `src/theme.js` |
| `middleware/authMiddleware.js`, `middleware/upload.js` | `src/api/axios.js` |
| `controllers/authController.js`, `controllers/postController.js` | `src/context/AuthContext.js` |
| `routes/authRoutes.js`, `routes/postRoutes.js` | `src/components/*.jsx` |
| `uploads/` (stored images) | `src/pages/*.jsx` |
| `.env` (Mongo URI, JWT secret) | `.env` (API URL) |

**Rule of thumb:** if the file talks to MongoDB or signs a JWT, it's backend. If the file renders
something with JSX or imports from `@mui/material`, it's frontend. Nothing in `frontend/` ever
touches the database directly — it only ever talks to `backend/` over HTTP.

---

## 3. The architecture, in plain English

This is a classic **3-tier app** (see the architecture diagram above):

1. **The browser (frontend)** — React renders the UI. It has zero knowledge of MongoDB. All it
   knows how to do is render components and call a fixed set of URLs (`/api/auth/login`,
   `/api/posts`, etc.).
2. **The server (backend)** — Express listens for those URL calls, decides if the request is
   allowed (is there a valid login token?), and is the *only* part of the system allowed to talk
   to the database.
3. **The database (MongoDB Atlas)** — a cloud-hosted MongoDB cluster with exactly two
   collections: `users` and `posts`. It doesn't know or care about React, JWTs, or HTTP — it just
   stores and returns documents when Mongoose asks.

The key idea that trips people up: **the frontend never has a "session."** Instead, after login,
the server hands the browser a signed token (JWT). The browser stores that token and shows it
again on every future request, like a wristband at a festival — the server just checks the
wristband is valid instead of remembering who you are.

---

## 4. The complete flow: Signup → Login → Create Post → Like → Comment → Feed

(See the second diagram above for the visual map. Here's what's actually happening in the code
at each step.)

**Signup**
`Signup.jsx` → `AuthContext.signup()` → `axios.post('/auth/signup')` → `authRoutes.js` →
`authController.signup` → bcrypt hashes the password → `User.create()` writes to the `users`
collection → a JWT is signed and returned → the frontend saves `{ token, user }` to
`localStorage` and to `AuthContext` state → React Router redirects to the feed.

**Login**
Same path, but `authController.login` looks the user up by email and uses
`bcrypt.compare()` to check the password against the stored hash. No password is ever stored or
compared in plain text.

**Create Post**
`CreatePost.jsx` builds a `FormData` (because there might be an image file) and calls
`axios.post('/posts', formData)`. The axios interceptor in `api/axios.js` automatically attaches
`Authorization: Bearer <token>` — you never write that header by hand in a component.
On the backend: `postRoutes.js` runs `protect` (verifies the JWT) then `upload.single('image')`
(multer saves the file to `backend/uploads` and adds `req.file`), then
`postController.createPost` checks that text or an image is present and writes a new document to
the `posts` collection. The new post comes back as JSON and gets added to the top of the feed in
React state — no page reload needed.

**Like**
Clicking the heart in `PostCard.jsx` calls `axios.put('/posts/:id/like')`. `protect` verifies the
token, then `postController.toggleLikePost` checks if `req.user.username` is already in that
post's `likes` array — if yes, it removes it (unlike); if no, it adds it (like). The updated
array is saved back onto the *same* post document — there's no separate "likes" collection.

**Comment**
`CommentList.jsx` calls `axios.post('/posts/:id/comment', { text })`. `addComment` pushes
`{ username, text }` into that post's `comments` array and saves. Again — embedded in the post
document, not a third collection.

**Feed**
`Feed.jsx` calls `axios.get('/posts')` on page load. This route has **no `protect` middleware** —
anyone can view the feed, logged in or not, which matches "Public Feed" in the spec.
`getAllPosts` returns every post sorted newest-first, and React maps over them rendering one
`PostCard` per post.

---

## 5. How the frontend connects to backend APIs

Three pieces make this work:

1. **`src/api/axios.js`** creates one shared axios instance with `baseURL` set from
   `REACT_APP_API_URL`. Every component imports this instead of calling `fetch` directly — so if
   the API URL ever changes, you edit one `.env` value, not twenty files.
2. **The interceptor.** Before any request leaves the browser, axios reads the JWT out of
   `localStorage` and attaches it as an `Authorization` header. This is why components like
   `PostCard.jsx` can just write `api.put(...)` with no auth logic in sight.
3. **CORS on the backend.** By default, a browser blocks JavaScript from calling a different
   origin (different domain/port) than the one it was served from. `server.js` explicitly allows
   your frontend's origin via `cors({ origin: process.env.CLIENT_URL })`. If `CLIENT_URL` doesn't
   exactly match your deployed frontend URL, every request will fail with a CORS error in the
   browser console — this is the single most common deployment bug.

---

## 6. How MongoDB Atlas connects to the backend

- `config/db.js` calls `mongoose.connect(process.env.MONGO_URI)` once, when `server.js` starts.
- The `MONGO_URI` is a connection string that encodes your database username, password, cluster
  address, and database name — Atlas gives you this string when you create a cluster.
- Mongoose keeps that connection open as a pool for the life of the server process. Every
  `User.create()`, `Post.find()`, etc. reuses this pool — you don't reconnect per-request.
- Atlas also enforces a **network allow-list**: by default nothing can reach your cluster. You
  must explicitly allow IP addresses (or `0.0.0.0/0` for "any IP," which is what you'll use since
  Render doesn't have a fixed IP on the free tier).

---

## 7. Every environment variable, explained

**`backend/.env`**

| Variable | What it's for | Example |
|---|---|---|
| `MONGO_URI` | Tells Mongoose which Atlas cluster/database to connect to, with credentials baked in | `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/social-feed` |
| `JWT_SECRET` | A private string used to *sign* and *verify* tokens. If someone else knew this, they could forge valid login tokens for any user — keep it secret, never commit it | a long random string, e.g. generated with `openssl rand -hex 32` |
| `PORT` | Which port Express listens on locally. Render sets its own `PORT` automatically in production, so this only matters when running on your own machine | `5000` |
| `CLIENT_URL` | The exact frontend origin allowed by CORS | `http://localhost:3000` locally, your Vercel URL in production |

**`frontend/.env`**

| Variable | What it's for | Example |
|---|---|---|
| `REACT_APP_API_URL` | The base URL the frontend sends every API call to | `http://localhost:5000/api` locally, `https://your-app.onrender.com/api` in production |

A detail worth knowing: Create React App **only** exposes environment variables prefixed with
`REACT_APP_`. That's why the frontend variable has that prefix and the backend ones don't need
it — different tooling, different rule.

---

## 8. What you need to configure manually (nothing here is automatic)

1. **Create a MongoDB Atlas cluster** (free tier is fine), create a database user with a
   password, and copy the connection string into `backend/.env` as `MONGO_URI`.
2. **Whitelist an IP range in Atlas** — add `0.0.0.0/0` under Network Access, or your requests
   will be silently rejected.
3. **Generate your own `JWT_SECRET`** — don't ship the placeholder from `.env.example`.
4. **Run `npm install`** in both `backend/` and `frontend/` — node_modules is never included in
   what I gave you.
5. **Copy `.env.example` → `.env`** in both folders and fill in real values — the app reads
   `.env`, not `.env.example`.
6. **Decide on image storage for production.** As shipped, uploaded images live in
   `backend/uploads` on local disk. That's fine for local dev and demos, but ephemeral on
   Render's free tier. If you need images to survive redeploys, that's a deliberate upgrade you
   make later (Cloudinary or S3), not something broken today.
7. **After deploying**, go back and set `CLIENT_URL` (backend) and `REACT_APP_API_URL` (frontend)
   to each other's *real* deployed URLs — this is the step people forget, and it's the #1 cause
   of "it works locally but not in production."

---

## 9. Running the project locally

Two terminals, backend first:

```bash
# Terminal 1 — backend
cd backend
cp .env.example .env        # then edit .env with your real Mongo URI + JWT secret
npm install
npm run dev                  # nodemon, http://localhost:5000

# Terminal 2 — frontend
cd frontend
cp .env.example .env        # REACT_APP_API_URL=http://localhost:5000/api
npm install
npm start                    # http://localhost:3000
```

Open `http://localhost:3000`, sign up, and you should land on the feed. If you see a CORS error
in the browser console, check that `backend/.env`'s `CLIENT_URL` is exactly
`http://localhost:3000` (no trailing slash, matching protocol).

---

## 10. Deploying — backend on Render, frontend on Vercel

**Order matters: deploy the backend first**, because the frontend needs its real URL.

**Backend → Render**
1. Push the repo to GitHub.
2. Render → New → Web Service → connect the repo.
3. Root directory: `backend`. Build command: `npm install`. Start command: `node server.js`.
4. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (you'll update this again
   after step 2 below — for now you can leave it blank or set to a placeholder).
5. Deploy. Copy the resulting URL, e.g. `https://planetfeed-api.onrender.com`.

**Frontend → Vercel**
1. Vercel → New Project → import the repo, root directory `frontend`.
2. Framework preset: Create React App. Build command: `npm run build`. Output: `build`.
3. Environment variable: `REACT_APP_API_URL` = `https://planetfeed-api.onrender.com/api`
   (the URL you copied above, with `/api` appended).
4. Deploy. Copy the resulting URL, e.g. `https://planetfeed.vercel.app`.

**Close the loop**
5. Go back to Render → set `CLIENT_URL` to `https://planetfeed.vercel.app` (exact match, no
   trailing slash) → redeploy the backend so CORS picks up the change.

If login/signup work locally but fail silently in production, this last step is almost always
the cause.

---

## 11. Every important file, one by one

**Backend**

- **`server.js`** — the entry point. Loads env vars, connects to MongoDB, sets up CORS and JSON
  parsing, serves `/uploads` as static files, and wires in the two route groups.
- **`config/db.js`** — a single function that opens the Mongoose connection to Atlas.
- **`models/User.js`** — the schema for the `users` collection: username, email, hashed password.
- **`models/Post.js`** — the schema for the `posts` collection. Notice `likes` is just an array
  of strings and `comments` is an array of sub-documents — this is how the project satisfies
  "only two collections" without a separate Likes or Comments table.
- **`middleware/authMiddleware.js`** — the gatekeeper. Reads the `Authorization` header, verifies
  the JWT, and attaches `req.user` so controllers know who's making the request.
- **`middleware/upload.js`** — configures multer to save uploaded images to disk with unique
  filenames and reject non-image file types.
- **`controllers/authController.js`** — the actual signup/login logic: hashing, comparing,
  issuing tokens.
- **`controllers/postController.js`** — create/read posts, toggle likes, add comments. This is
  where most of the app's *business logic* lives.
- **`routes/authRoutes.js` / `routes/postRoutes.js`** — map URLs to controller functions, and
  decide which routes need `protect` (login required) and which don't.

**Frontend**

- **`src/index.js`** — boots React, wraps the app in the MUI theme and `AuthProvider`.
- **`src/App.js`** — defines the routes (`/`, `/login`, `/signup`) and which ones are protected.
- **`src/theme.js`** — the MUI design tokens (colors, fonts) used everywhere.
- **`src/api/axios.js`** — the shared HTTP client with the auth-token interceptor.
- **`src/context/AuthContext.js`** — the single source of truth for "who's logged in," shared
  across the whole app via React Context so you don't pass `user`/`token` through every prop.
- **`src/components/Navbar.jsx`** — top bar; shows login/signup buttons or the user's avatar menu.
- **`src/components/CreatePost.jsx`** — the post composer (text + optional image).
- **`src/components/PostCard.jsx`** — renders one post: author, text, image, like button,
  comment toggle.
- **`src/components/CommentList.jsx`** — renders a post's comments and the "add comment" input.
- **`src/components/ProtectedRoute.jsx`** — a wrapper that redirects to `/login` if there's no
  valid token, used to guard the feed page.
- **`src/pages/Login.jsx` / `Signup.jsx` / `Feed.jsx`** — the three screens of the app.

---

## 12. The interview-ready explanation

**The 30-second pitch:**
"It's a MERN-stack social feed — React with Material UI on the frontend, Node/Express on the
backend, MongoDB Atlas for storage, and JWT for authentication. Users can sign up, log in, post
text and images, like posts, and comment — all backed by just two MongoDB collections, with
likes and comments embedded directly in each post document instead of separate tables."

**Questions you should be ready for, and short answers:**

- *"Why only two collections?"* — Likes and comments belong to a post and are always read
  together with it, so embedding them avoids extra queries (no `JOIN` in MongoDB) and keeps the
  data model simple. The trade-off: if a single post got an enormous number of comments, the
  document could get large — for this app's scale that's not a real concern.
- *"How does authentication work?"* — Passwords are hashed with bcrypt before storage, never
  stored or logged in plain text. On login, the server issues a JWT signed with a secret key.
  The frontend stores it and sends it on every request; the backend's `protect` middleware
  verifies the signature on each protected route. It's stateless — the server doesn't need to
  remember sessions.
- *"What's CORS and why do you need it?"* — Browsers block cross-origin requests by default.
  Since the frontend and backend are deployed on different domains (Vercel and Render), the
  backend must explicitly allow the frontend's origin via the `cors` middleware.
- *"How do you handle image uploads?"* — Multer middleware intercepts `multipart/form-data`,
  saves the file to disk with a unique name, and the post document stores just the file's URL
  path. I'd flag that disk storage doesn't survive redeploys on free hosting tiers, and that I'd
  swap it for Cloudinary or S3 for a production version — the rest of the app wouldn't need to
  change since it only ever deals with a URL string.
- *"How would you scale this?"* — Add pagination to the feed instead of returning every post,
  add indexes on `username` and `createdAt`, move images to object storage, and consider
  splitting comments into their own collection once a single post's comment count gets large
  enough that document size becomes a problem.

That last question — knowing the limits of your own design and what you'd change — is usually
what separates "I copied this" from "I understand this."
