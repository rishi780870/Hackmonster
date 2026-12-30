const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { db, LAB_FLAGS } = require('./db');

const app = express();
app.locals.LAB_FLAGS = LAB_FLAGS;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use(helmet({
  contentSecurityPolicy: false // disabled for lab purposes
}));

app.use(session({
  secret: 'hackmonster-secret-2025',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Make db and user available to all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.lang = req.session.lang || 'en';
  app.locals.db = db;
  next();
});

// Activity logger — records every request like a terminal access log
const MAX_LOGS = 500;
app.use((req, res, next) => {
  if (req.path.startsWith('/css') || req.path.startsWith('/js') || req.path.startsWith('/images')) {
    return next();
  }
  res.on('finish', () => {
    const entry = {
      time: new Date().toISOString(),
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      user: (req.session && req.session.user) ? req.session.user.username : 'anonymous',
      ip: req.ip || req.connection.remoteAddress
    };
    const logs = db.get('activity_logs');
    logs.push(entry).write();
    if (logs.size().value() > MAX_LOGS) {
      logs.shift().write();
    }
  });
  next();
});

// Routes
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/labs', require('./routes/labs'));
app.use('/mcq', require('./routes/mcq'));
app.use('/progress', require('./routes/progress'));
app.use('/api', require('./routes/api'));
app.use('/gamify', require('./routes/gamify'));
app.use('/leaderboard', require('./routes/leaderboard'));
app.use('/certificate', require('./routes/certificate'));
app.use('/logs', require('./routes/logs'));
app.use('/admin', require('./routes/admin'));
app.use('/profile', require('./routes/profile'));
app.use('/daily', require('./routes/daily'));
app.use('/tools', require('./routes/tools'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🔥 HackMonster running on http://localhost:${PORT}`);
});

module.exports = { app, db };

// Cheatsheet route
app.get('/cheatsheet', (req, res) => {
  if (!req.session.user || !req.session.user.isAdmin) {
    return res.status(403).render('auth/login', {
      error: '🔒 Cheat Sheet is Admin-only! Complete the labs yourself 💪',
      lang: req.session.lang || 'en'
    });
  }
  res.render('cheatsheet', { lang: req.session.lang || 'en', user: req.session.user });
});
