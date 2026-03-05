# AI Chat

A full-featured AI chat app with user accounts, Pro tiers, and a master admin panel.

## Project Structure

```
ai-chat/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── src/
    ├── main.jsx
    └── App.jsx
```

## Deploying to DigitalOcean App Platform

### Step 1 — Push to GitHub
1. Create a new repository on github.com
2. Upload all these files (maintain the folder structure)
3. Commit and push

### Step 2 — Connect to DigitalOcean
1. Go to cloud.digitalocean.com
2. Click **App Platform** → **Create App**
3. Connect your GitHub account and select this repo
4. DigitalOcean will auto-detect it as a Vite/React app

### Step 3 — Configure Build Settings
If not auto-detected, set manually:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### Step 4 — Deploy
Click **Deploy** — you'll get a free `.ondigitalocean.app` URL.

---

## Running Locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Master Account
- **Username:** kosbat
- **Password:** Aiden123!

## Notes
- User data is stored in the browser's localStorage
- Each browser/device has its own isolated user storage
- The 1-hour registration cooldown is also stored in localStorage
