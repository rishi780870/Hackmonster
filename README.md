# 🔥 HackMonster — Interactive Cybersecurity Learning Platform

<p align="center">
  <strong>Learn. Practice. Exploit. Defend.</strong>
</p>

<p align="center">
  An interactive cybersecurity learning platform designed to help students and aspiring security professionals understand web application security through hands-on labs, practical simulations, and knowledge assessments.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-black?logo=express" />
  <img src="https://img.shields.io/badge/EJS-Templating-orange" />
  <img src="https://img.shields.io/badge/Status-Active-success" />
</p>

---

## 📌 About The Project

**HackMonster** is an interactive cybersecurity education platform focused on making security learning practical, engaging, and accessible.

Instead of relying only on theoretical concepts, HackMonster provides hands-on security labs, simulated vulnerabilities, real-world practice scenarios, quizzes, and progress tracking.

The platform is designed especially for students, beginners, ethical hacking enthusiasts, and aspiring penetration testers who want to develop practical cybersecurity skills.

## ✨ Key Features

### 🛡️ Interactive OWASP Security Labs
- 10 OWASP Top 10 security labs.
- Concept explanations and practical demonstrations.
- Interactive vulnerability simulations.
- Real practice environments for selected vulnerabilities.

### 💉 SQL Injection Lab
- Interactive SQL injection learning environment.
- Execute practice SQL queries.
- Understand how injection vulnerabilities work.

### 🔍 IDOR Vulnerability Lab
- Hands-on Insecure Direct Object Reference practice.
- Explore URL parameter manipulation.
- Understand access control vulnerabilities.

### 🧠 Cybersecurity MCQ System
- 500 MCQ questions across different categories.
- Test cybersecurity knowledge.
- Practice and improve security concepts.

### 📊 Progress Tracking
- Track learning progress.
- Monitor completed activities.
- View learning performance through the dashboard.

### 👤 Authentication System
- User registration and login.
- Guest access mode.
- Session-based authentication.

### 🌐 Bilingual Learning Experience
- English language support.
- Hinglish language support.
- Beginner-friendly learning experience.

### 🎮 Gamified Learning
- Leaderboard and competitive learning elements.
- Daily learning activities.
- Progress and achievement-oriented experience.

### 🌑 Interactive User Interface
- Dark hacker-themed interface.
- Responsive web design.
- Interactive visual elements and notifications.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | Web application framework |
| EJS | Dynamic frontend rendering |
| JavaScript | Application functionality |
| HTML5 | Web page structure |
| CSS3 | UI and styling |
| lowdb | JSON-based database |
| bcryptjs | Password hashing |
| express-session | Session management |

---

## 📂 Project Structure

```text
HackMonster/
│
├── app.js
├── db.js
├── package.json
├── package-lock.json
├── render.yaml
├── README.md
│
├── public/
│   ├── css/
│   ├── js/
│   └── images/
│
├── routes/
│   ├── admin.js
│   ├── api.js
│   ├── auth.js
│   ├── certificate.js
│   ├── daily.js
│   ├── gamify.js
│   ├── index.js
│   ├── labs.js
│   ├── leaderboard.js
│   ├── logs.js
│   ├── mcq.js
│   ├── profile.js
│   ├── progress.js
│   └── tools.js
│
└── views/
    ├── admin.ejs
    ├── auth/
    ├── labs/
    ├── mcq/
    └── partials/
```

---

## ⚙️ Installation & Setup

Follow these steps to run HackMonster locally.

### 1. Clone the Repository

```bash
git clone https://github.com/rishi780870/Hackmonster.git
```

### 2. Navigate to the Project Directory

```bash
cd Hackmonster
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file if required by your configuration.

Add the environment variables required by your application.

**Important:** Never upload your actual `.env` file, API keys, passwords, or database credentials to GitHub.

### 5. Start the Application

```bash
npm start
```

If you use `node app.js` as your startup command, you can also run:

```bash
node app.js
```

### 6. Open in Browser

```text
http://localhost:3000
```

Congratulations! 🎉 HackMonster is now running locally.

---

## 🚀 Deployment (Render)

HackMonster can be deployed using Render.

1. Push your project to GitHub.
2. Visit [Render](https://render.com/).
3. Select **New → Web Service**.
4. Connect your GitHub repository.
5. Configure the following:

| Setting | Value |
|---|---|
| Environment | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |

6. Configure required environment variables in Render.
7. Click **Deploy**.

Make sure your database storage is configured appropriately for your deployment environment.

---

## 🎯 Project Objectives

- Make cybersecurity education more practical and accessible.
- Help beginners understand common web application vulnerabilities.
- Provide a hands-on environment for learning ethical hacking.
- Encourage security awareness through interactive exercises.
- Combine theoretical knowledge with practical experience.

---

## 🔮 Future Enhancements

Potential areas for future development:

- More advanced vulnerability labs.
- Additional real-world security scenarios.
- Enhanced analytics and learning insights.
- More cybersecurity challenges and CTF-style exercises.
- Expanded learning paths for different skill levels.
- Improved security testing and reporting capabilities.

---

## 🔐 Security & Ethical Disclaimer

HackMonster is developed strictly for educational purposes and authorized cybersecurity training.

All practical exercises and vulnerable demonstrations are intended to be performed within controlled learning environments.

Users must not use the techniques learned through this platform against systems, applications, or networks without explicit authorization.

**Learn ethically. Practice responsibly. Hack legally.**

---

## 👨‍💻 Author

**Rishi Kumar**

Computer Science & Engineering | Cybersecurity Enthusiast

GitHub: [@rishi780870](https://github.com/rishi780870)

---

## ⭐ Support The Project

If you find HackMonster useful:

- Give this repository a ⭐ Star.
- Share it with fellow cybersecurity learners.
- Report bugs and suggest improvements.
- Contribute to making cybersecurity education better.

<p align="center">
  <strong>🔥 HackMonster — Learn Cybersecurity by Doing, Not Just Reading!</strong>
</p>