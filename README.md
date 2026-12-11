# BLOGSPACE — Full-Stack MERN Blog Application

**BLOGSPACE** is a full-stack editorial publishing and blogging platform built with the **MERN** stack (MongoDB, Express.js, React.js, Node.js). Inspired by modern editorial publications like Medium, it combines clean typography, responsive layouts across desktop and mobile devices, secure JWT cookie authentication, Multer image uploads, rich-text authoring, comment moderation, author profiles, and dynamic search.

---

## Key Features

- **Editorial Design System**: Clean paper-white canvas, serif article typography (`Newsreader` & `Instrument Serif`), modern UI sans (`Plus Jakarta Sans`), subtle elevation, and mobile-first responsive layouts.
- **Authentication & Security**:
  - Registration with full name, username, email, password, confirm password, and optional profile image upload.
  - Login using either **email or username** with `bcryptjs` password hashing and `httpOnly` JWT cookies.
  - Protected routes (`Create Blog`, `Edit Blog`, `My Blogs`, `Profile`) guarded on both client and server.
  - Strict backend ownership verification on blog edits, blog deletions, and comment moderation.
  - HTML sanitization (`server/utils/sanitizeHtml.js`) on rich-text content and strict MIME/size limits (5 MB) on Multer uploads.
- **Blog Publishing & Management**:
  - Rich-text editor (`H2`, `H3`, paragraphs, bold, italic, underline, lists, blockquotes, code blocks, links).
  - Cover image upload with instant preview, replacement, and removal.
  - Category tagging, up to 10 tags per post, automatic reading-time calculation, view counter, and related posts.
  - Dedicated **My Blogs** management dashboard with View, Edit, and Delete (with confirmation dialog and cascading comment cleanup).
- **Comments & Moderation**:
  - Authenticated readers can post and delete their own comments.
  - Blog owners can moderate (delete) comments on their own posts.
- **Search & Discovery**:
  - Homepage featuring Hero, Featured Posts, Category filters, Latest Posts, and Load More pagination.
  - **Explore** page with category filters, tag filtering, sorting (`Latest`, `Most Popular`, `Oldest`), and numbered pagination.
  - Full MongoDB **Search** across titles, descriptions, content, categories, tags, and author names.
- **User Profiles**:
  - Private profile management (`/profile`) to update full name, username, biography, and profile picture.
  - Public author profile pages (`/author/:username`) displaying bio, join date, published blogs, and total posts without exposing private information such as email addresses.

---

## Project Structure

```text
proj 4/
├── client/                         # React + Vite frontend
│   ├── public/
│   │   ├── _redirects              # Netlify SPA fallback routing
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/             # Navbar, Footer, BlogCard, BlogList, BlogForm,
│   │   │                           # RichTextEditor, CommentSection, ProfileCard,
│   │   │                           # SearchBar, Pagination, ConfirmDialog, Loader,
│   │   │                           # EmptyState, ProtectedRoute, Avatar
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── hooks/                  # useDebounce
│   │   ├── pages/                  # Home, Explore, SearchResults, BlogDetails,
│   │   │                           # CreateBlog, EditBlog, MyBlogs, Profile,
│   │   │                           # AuthorProfile, Login, Register, About, NotFound
│   │   ├── services/               # Axios client & API service modules
│   │   ├── styles/                 # global.css, layout.css, components.css, pages.css
│   │   ├── utils/                  # constants, formatDate, mediaUrl
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                 # Vercel SPA fallback routing
│   └── vite.config.js
├── server/                         # Node.js + Express REST API
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection helper
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── blogController.js
│   │   ├── commentController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT cookie / Bearer verification
│   │   ├── errorMiddleware.js      # Multer, Mongoose & HTTP error handling
│   │   ├── uploadMiddleware.js     # Multer image validation (JPG/PNG/WEBP/GIF, 5 MB)
│   │   └── validateMiddleware.js   # express-validator error formatter
│   ├── models/
│   │   ├── Blog.js
│   │   ├── Comment.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── blogRoutes.js
│   │   ├── commentRoutes.js
│   │   └── userRoutes.js
│   ├── uploads/                    # Uploaded cover & profile images
│   ├── utils/
│   │   ├── fileHelper.js
│   │   ├── sanitizeHtml.js
│   │   └── token.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## MongoDB Atlas Setup (Beginner-Friendly Guide)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in or create a free account.
2. Click **Create** (or **Build a Database**) and select the **M0 Free** shared cluster tier.
3. Choose a cloud provider/region close to your users and click **Create Deployment**.
4. **Create a Database User**:
   - Under *Security Quickstart* (or **Database Access**), add a user with a username and strong password.
   - Save the username and password — you will put them in `MONGO_URI`.
5. **Allow Network Access**:
   - Under **Network Access**, click **Add IP Address**.
   - For local development, click **Add Current IP Address** (or `0.0.0.0/0` during testing/deployment on Render).
6. **Copy Your Connection String**:
   - Go to **Database** → click **Connect** → choose **Drivers** (Node.js).
   - Copy the SRV connection string, e.g.:
     ```text
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/blogspace?retryWrites=true&w=majority&appName=Blogspace
     ```
   - Replace `<username>` and `<password>` (URL-encode special characters in the password if any) and ensure `/blogspace` is in the path before `?`.

---

## Local Installation & Running

### Prerequisites
- **Node.js** v18+ (tested with Node v24)
- **npm** v9+
- A **MongoDB Atlas** connection string (or local MongoDB instance)

### 1. Configure Backend Environment
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and fill in your real credentials:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/blogspace?retryWrites=true&w=majority&appName=Blogspace
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Configure Frontend Environment
```bash
cd ../client
cp .env.example .env
```
`client/.env` for local development:
```env
VITE_API_URL=http://localhost:5000
```

### 3. Install Dependencies
```bash
# Backend dependencies
cd server
npm install

# Frontend dependencies
cd ../client
npm install
```

### 4. Run Locally (Two Terminals)
Terminal 1 — Backend API (`http://localhost:5000`):
```bash
cd server
npm run dev
```
Terminal 2 — React Frontend (`http://localhost:5173`):
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## API Endpoints Reference

| Group | Method | Endpoint | Access | Purpose |
|---|---|---|---|---|
| Health | `GET` | `/api/health` | Public | API health check |
| Auth | `POST` | `/api/auth/register` | Public | Register user (supports optional `profileImage`) |
| Auth | `POST` | `/api/auth/login` | Public | Sign in with email or username |
| Auth | `POST` | `/api/auth/logout` | Public | Clear session cookie |
| Auth | `GET` | `/api/auth/me` | Protected | Fetch authenticated user |
| Users | `GET` | `/api/users/profile` | Protected | Fetch own profile & post count |
| Users | `PUT` | `/api/users/profile` | Protected | Update name, username, bio, avatar |
| Users | `GET` | `/api/users/public/:username` | Public | Fetch public author profile (no email) |
| Users | `GET` | `/api/users/:id/blogs` | Public | Fetch blogs by author ID |
| Blogs | `GET` | `/api/blogs` | Public | List blogs with pagination, category, tag, sort |
| Blogs | `GET` | `/api/blogs/search` | Public | Search title, description, content, tags, category, author |
| Blogs | `GET` | `/api/blogs/:id` | Public | Fetch single blog, increment views, related posts |
| Blogs | `POST` | `/api/blogs` | Protected | Create blog post with optional `coverImage` |
| Blogs | `PUT` | `/api/blogs/:id` | Owner | Update blog post & cover image |
| Blogs | `DELETE` | `/api/blogs/:id` | Owner | Delete blog post, image, and comments |
| Comments | `GET` | `/api/comments/:blogId` | Public | List comments for a blog post |
| Comments | `POST` | `/api/comments` | Protected | Add a comment |
| Comments | `DELETE` | `/api/comments/:id` | Owner / Post Author | Delete own comment or moderate post comments |

---

## Online Deployment Guide

### 1. Deploy Backend on Render
1. Push this project to a GitHub repository.
2. In [Render](https://render.com/), create a **New Web Service** connected to your repo:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add the following **Environment Variables** in Render:
   - `NODE_ENV=production`
   - `PORT=5000` (Render also injects `PORT` automatically)
   - `MONGO_URI=<your-mongodb-atlas-connection-string>`
   - `JWT_SECRET=<your-64-char-random-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://<your-frontend-domain>.vercel.app`
4. **Persistent Image Storage Note**:
   - Render's free ephemeral filesystem resets on redeploys or restarts. For persistent uploaded images in production, either attach a **Render Persistent Disk** mounted at `/opt/render/project/src/server/uploads` (Starter plan+), or swap `server/middleware/uploadMiddleware.js` to store images in **Cloudinary** / **AWS S3**.

### 2. Deploy Frontend on Vercel (or Netlify)
1. In [Vercel](https://vercel.com/) (or Netlify), import the same repository:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. Add the Environment Variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com`
3. SPA routing is preconfigured via `client/vercel.json` (Vercel) and `client/public/_redirects` (Netlify).
4. After Vercel deploys, copy your live frontend URL and make sure it matches `CLIENT_URL` in Render's environment variables so CORS and `httpOnly` cookies work securely over HTTPS.

---

## Reference Attribution

- Functional reference: [snehasishdey333/youtube-2023 (`blog-app-mern` branch)](https://github.com/snehasishdey333/youtube-2023/tree/blog-app-mern) and [YouTube Tutorial](https://www.youtube.com/watch?v=zuye-dYSkS0).
- Recreated from scratch with modern ESM structure, input validation, HTML sanitization, ownership checks, responsive editorial styling, and clean component separation.
