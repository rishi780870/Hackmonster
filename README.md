# 🔥 HackMonster — OWASP Top 10 Interactive Security Lab

Built by **Rishi Kumar** | CSE Student & Cybersecurity Intern @ CDAC

## Local Setup
```bash
npm install
npm start
```
Visit `http://localhost:3000`

## Deploy to Render (FREE)

1. Push this folder to a GitHub repo
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
   - **Plan:** Free
5. Click **Deploy**

That's it — Render auto-detects `package.json` and runs the app.

## Features
- 10 OWASP Top 10 labs (theory + simulation + real practice)
- Live SQL injection engine — run real SQL queries
- Real IDOR lab — manipulate URL parameters
- 500 MCQ questions across all categories
- Progress tracking dashboard
- Login / Signup / Guest mode
- Bilingual (English / Hinglish)
- Dark hacker-themed UI

## Tech Stack
Node.js, Express, EJS, lowdb (JSON file DB), bcryptjs, express-session

## Disclaimer
Educational purposes only. All vulnerable endpoints are sandboxed and intentional. Do not use these techniques on systems you don't own or have permission to test.
