const express = require('express');
const router = express.Router();
const { db } = require('../db');

router.get('/stats', (req, res) => {
  if (!req.session.user) return res.json({ error: 'unauthorized' });
  const userId = req.session.user.id;
  const progress = db.get('progress').filter({ userId }).value();
  const mcq = db.get('mcq_results').filter({ userId }).value();
  res.json({ progress, mcq });
});

router.get('/vuln-users', (req, res) => {
  const users = db.get('vuln_users').value();
  res.json(users);
});

module.exports = router;
