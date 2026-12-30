const express = require('express');
const router = express.Router();
const { db } = require('../db');

router.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/auth/login');
  const userId = req.session.user.id;
  const completedLabs = db.get('progress').filter({ userId, completed: true }).value();
  const flags = db.get('captured_flags').filter({ userId }).value();

  const allDone = completedLabs.length >= 10;

  res.render('certificate', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    allDone,
    completedCount: completedLabs.length,
    flagCount: flags.length,
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  });
});

module.exports = router;
