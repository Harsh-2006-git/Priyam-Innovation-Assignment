# Full-Stack JSONPlaceholder App

This is a full-stack web application with a React frontend and a Node.js + Express backend. The application fetches posts from the public JSONPlaceholder API, stores them in MongoDB, and presents a real-time search interface using WebSockets.

## Features

- **Frontend**: React (Vite), Material UI, styled from scratch to be responsive and clean.
- **Backend**: Node.js, Express, MongoDB.
- **Database**: Mongoose integration for scaling and fast storage.
- **Real-Time Search**: Uses `ws` (WebSockets) to dynamically search posts from the database with low latency.

## Directory Structure

This is a monorepo setup containing both frontend and backend.
- `/frontend`: The Vite + React single-page application.
- `/backend`: The Express server and WebSocket implementation.

---

## 🛠 How to Run Locally

### 1. Database Setup
1. Create a free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Create a cluster, get your connection string (`MONGO_URI`).

### 2. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_atlas_connection_string_here
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *(Node will start on `http://localhost:5000`)*

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `frontend/` directory (optional: it defaults to localhost:5000):
   ```env
   VITE_BACKEND_URL=http://localhost:5000
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```
   *(Vite will serve the app on `http://localhost:5173`)*

### 4. Fetch the Data
- Upon opening the frontend, click **Sync Posts from API**.
- This makes a REST call to your backend, fetching posts from `jsonplaceholder.typicode.com/posts` and saving them locally in your connected MongoDB database.
- You can now type in the search bar and see WebSocket-based real-time search!

---

## 🚀 Deployment Instructions

### Frontend Deployment (Vercel)
1. Push this repository to GitHub.
2. Go to [Vercel](https://vercel.com/) and create a new project.
3. Import the repository.
4. **Important**: Under **Framework Preset**, Vercel should auto-detect Vite. For the **Root Directory**, click `Edit` and select `frontend`.
5. Add any environment variables (e.g. `VITE_BACKEND_URL` pointing to your deployed backend URL).
6. Click **Deploy**.

### Backend Deployment (Render or Railway)
> **Note on Vercel**: Vercel utilizes serverless edge functions. Persistent connections like WebSockets are **not supported** natively by Vercel serverless.
> To ensure the real-time search works correctly, you should deploy the Node.js backend on a provider that supports long-running processes (like Render, Railway, or Heroku).

#### Using Render.com (Free Tier)
1. Create an account on [Render](https://render.com/).
2. Create a new **Web Service**.
3. Connect your GitHub repository.
4. For the **Root Directory**, enter `backend`.
5. **Build Command**: `npm install`
6. **Start Command**: `node index.js`
7. In the **Environment Variables** section, add your `MONGO_URI`.
8. Click **Create Web Service**. After deployment, grab your generated URL (e.g., `https://your-backend.onrender.com`), change `http` to `ws` to ensure you know your websocket url, and add that as `VITE_BACKEND_URL` back in Vercel for the frontend.

## Submission Information
1. **GitHub Repository URL**: *(You can share your repo link here once pushed)*
2. **Live Vercel Frontend URL**: *(You can share your Vercel URL here once deployed)*
