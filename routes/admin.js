const express = require('express');
const router = express.Router();
const { db } = require('../db');

function requireAdmin(req, res, next) {
  if (!req.session.user || !req.session.user.isAdmin) {
    return res.status(403).render('auth/login', { error: '🔒 Admin access only!', lang: req.session.lang || 'en' });
  }
  next();
}

router.get('/', requireAdmin, (req, res) => {
  const users = db.get('users').value();
  const progress = db.get('progress').value();
  const flagSubs = db.get('flag_submissions').value();
  const mcqResults = db.get('mcq_results').value();
  const logs = db.get('activity_logs').value().slice().reverse().slice(0, 50);

  // Per-lab stats
  const labIds = ['a01','a02','a03','a04','a05','a06','a07','a08','a09','a10'];
  const labStats = labIds.map(id => ({
    id,
    visited: progress.filter(p => p.labId === id).length,
    completed: progress.filter(p => p.labId === id && p.completed).length,
    flagsCaptured: flagSubs.filter(f => f.labId === id).length
  }));

  // Per-user stats
  const userStats = users.map(u => {
    const uProgress = progress.filter(p => p.userId === u.id);
    const uFlags = flagSubs.filter(f => f.userId === u.id);
    const uMcq = mcqResults.filter(m => m.userId === u.id);
    const totalScore = uMcq.reduce((s, m) => s + m.score, 0);
    return {
      username: u.username,
      email: u.email,
      joined: u.createdAt,
      labsCompleted: uProgress.filter(p => p.completed).length,
      flagsCaptured: uFlags.length,
      mcqScore: totalScore
    };
  }).sort((a, b) => b.flagsCaptured - a.flagsCaptured);

  res.render('admin', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    totalUsers: users.length,
    totalFlags: flagSubs.length,
    totalCompleted: progress.filter(p => p.completed).length,
    totalMCQ: mcqResults.length,
    labStats,
    userStats,
    logs
  });
});

// Delete a user (admin action)
router.post('/delete-user', requireAdmin, (req, res) => {
  const { username } = req.body;
  if (username === 'admin') return res.json({ ok: false, msg: 'Cannot delete admin!' });
  const user = db.get('users').find({ username }).value();
  if (!user) return res.json({ ok: false, msg: 'User not found' });
  db.get('users').remove({ username }).write();
  db.get('progress').remove({ userId: user.id }).write();
  db.get('flag_submissions').remove({ userId: user.id }).write();
  res.json({ ok: true, msg: `User ${username} deleted.` });
});

module.exports = router;
