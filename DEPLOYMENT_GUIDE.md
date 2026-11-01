# 🚀 SKILLHUB — Production Deployment Guide
**Satyug Darshan Institute of Engineering & Technology (SDIET)**  
*Complete Step-by-Step Instructions to Deploy Live for Free*

---

## 🏗️ Architecture Overview

- **Frontend:** React 19 + Vite 6 SPA ➔ Deployed on **Vercel** (or Netlify)
- **Backend:** Node.js + Express REST API ➔ Deployed on **Render** (or Railway)
- **Database:** MongoDB Atlas Cloud Cluster ➔ Already live on cloud!

---

## 📋 PRE-DEPLOYMENT: MongoDB Atlas Configuration (1 Minute)

Your database is already on MongoDB Atlas (`cluster0.8zlag5u.mongodb.net/skillhub`).  
You just need to ensure the cloud servers (Render/Vercel) are allowed to connect:

1. Open [MongoDB Atlas Console](https://cloud.mongodb.com/) and sign in.
2. In the left navigation, click **Network Access** under *Security*.
3. Click the green **+ Add IP Address** button.
4. Click **ALLOW ACCESS FROM ANYWHERE** (sets `0.0.0.0/0`).
5. Click **Confirm**. (Status will show *Active* in ~30 seconds).

---

## 📦 STEP 1: Push Project to GitHub (2 Minutes)

1. Open your terminal in the project directory (`/Users/avi/Downloads/skiilhub`).
2. Initialize and commit your clean repository:
   ```bash
   git init
   git add .
   git commit -m "SKILLHUB Official SDIET LMS Release"
   ```
3. Go to [GitHub](https://github.com/new) and create a **New Repository**:
   - Repository name: `skillhub-lms`
   - Privacy: **Public** or **Private**
4. Link and push your code:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/skillhub-lms.git
   git push -u origin main
   ```

---

## ⚙️ STEP 2: Deploy Backend on Render (3 Minutes)

1. Go to [Render.com](https://render.com/) and click **Sign In** (choose **Sign in with GitHub**).
2. Click the blue **New +** button at the top right and select **Web Service**.
3. Choose **Build and deploy from a Git repository** ➔ Select your `skillhub-lms` repository.
4. Fill in the service configuration:
   - **Name:** `skillhub-backend` (or `skillhub-api`)
   - **Region:** *Singapore* or *Frankfurt* (whichever is closest to your MongoDB region)
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. Scroll down to **Environment Variables** and add these 5 variables:

| Key | Value |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `5001` |
| `MONGODB_URI` | `mongodb+srv://skillhub_user:swati@cluster0.8zlag5u.mongodb.net/skillhub?retryWrites=true&w=majority` |
| `JWT_SECRET` | `skillhub_jwt_super_secret_key_sdiet_2026` |
| `CLIENT_URL` | `https://skillhub-sdiet.vercel.app` *(or `*` during initial testing)* |

6. Click **Create Web Service**.
7. Wait 2 minutes while Render installs packages and boots Express. Once deployed, note down your backend URL:
   `https://skillhub-backend-xxxx.onrender.com`

---

## 💻 STEP 3: Deploy Frontend on Vercel (2 Minutes)

1. Go to [Vercel.com](https://vercel.com/) and click **Continue with GitHub**.
2. Click **Add New...** ➔ **Project**.
3. Find your `skillhub-lms` repository and click **Import**.
4. Configure the build settings:
   - **Framework Preset:** `Vite` *(Auto-detected)*
   - **Root Directory:** Click **Edit** and set it to: `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Expand **Environment Variables** and add:

| Key | Value |
| :--- | :--- |
| `VITE_API_URL` | `https://skillhub-backend-xxxx.onrender.com/api` *(Your Render URL + `/api`)* |

6. Click **Deploy**.
7. Vercel will compile the React app in ~45 seconds and give you a live domain:  
   `https://skillhub-lms.vercel.app`

---

## 🔄 STEP 4: Connect Backend CORS to your Vercel Domain

1. Go back to your **Render Dashboard** ➔ `skillhub-backend` ➔ **Environment**.
2. Update `CLIENT_URL` with your actual Vercel domain (e.g. `https://skillhub-lms.vercel.app`).
3. Click **Save Changes** (Render will automatically redeploy with the updated domain).

---

## ✅ STEP 5: Verification & Testing Checklist

Open your live Vercel URL in your browser:
1. **Public Login Page:** Verify official SDIET logo and unified login portal.
2. **Student Login:**
   - Email: `swatisaini0102@gmail.com`
   - Password: `swati123`
   - Check that enrolled subjects (`BSC-01`, `BSC-02`, etc.) and campus notices load.
3. **Faculty Login:**
   - Email: `saniya1sdiet@ac.in`
   - Password: `saniya`
   - Check that allocated subjects load.
4. **Admin Login:**
   - Email: `admin@sdiet.ac.in`
   - Password: `AdminPassword@123`
   - Check that all 5 departments, 51 faculty members, 28 courses, and campus notices load.

---

## 💡 Viva / Project Demonstration Tip

If using Render's free tier, the backend may "sleep" after 15 minutes of inactivity. When demonstrating to your faculty evaluation committee, open your live URL 1 minute before your presentation so the server wakes up!
