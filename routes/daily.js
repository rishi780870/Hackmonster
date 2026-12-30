const express = require('express');
const router = express.Router();
const { db } = require('../db');

const DAILY_CHALLENGES = [
  { id: 'dc01', title: 'IDOR Attack', category: 'A01', difficulty: 'Easy', xp: 75,
    story: 'You are testing a banking app. The profile URL is /api/user?id=1042. The developer forgot server-side checks.', 
    question: 'What type of vulnerability lets attacker access /api/user?id=1043 to see another user\'s data?',
    hint: 'Think about "Insecure Direct Object Reference" — accessing objects by ID without authorization.',
    flag: 'FLAG{DAILY_IDOR_ACCESS_BYPASS}',
    options: ['SQL Injection', 'IDOR', 'XSS', 'CSRF'], answer: 1 },
  { id: 'dc02', title: 'Weak Crypto', category: 'A04', difficulty: 'Easy', xp: 75,
    story: 'You found a leaked database dump. Passwords are hashed: 5f4dcc3b5aa765d61d8327deb882cf99',
    question: 'Which algorithm produced this hash and what is the plaintext password?',
    hint: 'MD5 is only 32 hex chars. Common passwords are rainbow-table crackable. The hash above = "password"',
    flag: 'FLAG{DAILY_MD5_RAINBOW_CRACKED}',
    options: ['SHA256 → unknown', 'MD5 → password', 'bcrypt → password', 'SHA1 → password'], answer: 1 },
  { id: 'dc03', title: 'SQL Injection', category: 'A05', difficulty: 'Medium', xp: 100,
    story: 'Login form sends: SELECT * FROM users WHERE username=\'{input}\' AND password=\'{pass}\'',
    question: 'Which payload bypasses this login without knowing the password?',
    hint: 'Tautology attack — make the WHERE clause always true using OR',
    flag: 'FLAG{DAILY_SQLi_TAUTOLOGY_WIN}',
    options: ["admin'--", "admin' OR '1'='1'--", "1=1", "DROP TABLE users"], answer: 1 },
  { id: 'dc04', title: 'Security Headers', category: 'A02', difficulty: 'Easy', xp: 75,
    story: 'You ran curl -I on a target site. No X-Frame-Options header is present in the response.',
    question: 'What attack does missing X-Frame-Options enable?',
    hint: 'Attacker can embed the target site in an invisible iframe to trick users into clicking.',
    flag: 'FLAG{DAILY_CLICKJACK_HEADER_MISS}',
    options: ['SQL Injection', 'Clickjacking', 'Brute Force', 'XSS'], answer: 1 },
  { id: 'dc05', title: 'Brute Force', category: 'A07', difficulty: 'Medium', xp: 100,
    story: 'A login endpoint has no rate limiting, no CAPTCHA, and no lockout after failed attempts.',
    question: 'Which OWASP category covers this Authentication failure?',
    hint: 'Look at OWASP A07 — Identification and Authentication Failures.',
    flag: 'FLAG{DAILY_BRUTE_FORCE_A07}',
    options: ['A01 Access Control', 'A05 Injection', 'A07 Auth Failures', 'A09 Logging'], answer: 2 },
  { id: 'dc06', title: 'Log Injection', category: 'A09', difficulty: 'Hard', xp: 150,
    story: 'App logs: "User logged in: [username]". Attacker inputs: admin\nINFO: Password changed successfully',
    question: 'What vulnerability is the attacker exploiting by injecting newlines into logs?',
    hint: 'Attacker is forging log entries to hide malicious activity or confuse admins.',
    flag: 'FLAG{DAILY_LOG_INJECT_FORGE}',
    options: ['XSS', 'CSRF', 'Log Injection', 'Buffer Overflow'], answer: 2 },
  { id: 'dc07', title: 'Supply Chain', category: 'A03', difficulty: 'Hard', xp: 150,
    story: 'A popular npm package "event-stream" was compromised to steal crypto wallets. 8 million downloads/week affected.',
    question: 'What OWASP category covers this type of attack?',
    hint: 'Attacker targets a dependency used by thousands of apps — not the app itself.',
    flag: 'FLAG{DAILY_SUPPLY_CHAIN_A03}',
    options: ['A01 Access Control', 'A02 Misconfiguration', 'A03 Software Integrity', 'A05 Injection'], answer: 2 },
];

function getTodayChallenge() {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
  return DAILY_CHALLENGES[dayOfYear % DAILY_CHALLENGES.length];
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

router.get('/', (req, res) => {
  const challenge = getTodayChallenge();
  const todayKey = getTodayKey();
  let solved = false;
  if (req.session.user) {
    const userId = req.session.user.id;
    solved = !!db.get('daily_solves').find({ userId, challengeId: challenge.id, dateKey: todayKey }).value();
  }
  res.render('daily', { lang: req.session.lang || 'en', user: req.session.user, challenge, solved, todayKey });
});

router.post('/submit', (req, res) => {
  if (!req.session.user) return res.json({ ok: false, msg: 'Login required!' });
  const { challengeId, answer, flag } = req.body;
  const challenge = DAILY_CHALLENGES.find(c => c.id === challengeId);
  if (!challenge) return res.json({ ok: false, msg: 'Invalid challenge' });

  const todayKey = getTodayKey();
  const userId = req.session.user.id;
  const already = db.get('daily_solves').find({ userId, challengeId, dateKey: todayKey }).value();
  if (already) return res.json({ ok: true, msg: '✅ Already solved today! Come back tomorrow.', alreadySolved: true, flag: challenge.flag });

  // Check MCQ answer first
  const answerIdx = parseInt(answer);
  if (isNaN(answerIdx) || answerIdx !== challenge.answer) {
    return res.json({ ok: false, msg: `❌ Wrong answer! Hint: ${challenge.hint}` });
  }

  // Correct — record and return flag
  db.get('daily_solves').push({ userId, challengeId, dateKey: todayKey, solvedAt: new Date().toISOString() }).write();
  return res.json({ ok: true, msg: `🎯 Correct! Here's your daily flag:`, flag: challenge.flag, xp: challenge.xp });
});

module.exports = router;
