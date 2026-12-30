const express = require('express');
const router = express.Router();
const { db } = require('../db');

router.get('/', (req, res) => {
  const allLogs = db.get('activity_logs').value() || [];
  const logs = allLogs.slice().reverse().slice(0, 200);
  res.render('logs', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    logs,
    totalLogs: allLogs.length
  });
});

// Lightweight JSON feed, useful for auto-refresh / live tail
router.get('/feed', (req, res) => {
  const allLogs = db.get('activity_logs').value() || [];
  res.json(allLogs.slice().reverse().slice(0, 100));
});

module.exports = router;
