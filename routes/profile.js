const express = require('express');
const router = express.Router();
const { db } = require('../db');

const LAB_IDS = ['a01','a02','a03','a04','a05','a06','a07','a08','a09','a10'];
const LAB_NAMES = { a01:'Broken Access Control', a02:'Security Misconfiguration', a03:'Supply Chain Failures', a04:'Cryptographic Failures', a05:'SQL Injection', a06:'Insecure Design', a07:'Auth Failures', a08:'Data Integrity Failures', a09:'Logging Failures', a10:'Error Handling' };

router.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/auth/login');
  res.redirect('/profile/' + req.session.user.username);
});

router.get('/:username', (req, res) => {
  const { username } = req.params;
  const targetUser = db.get('users').find({ username }).value();
  if (!targetUser) return res.status(404).send('<h1>User not found</h1>');

  const userId = targetUser.id;
  const progress = db.get('progress').filter({ userId }).value();
  const flagSubs = db.get('flag_submissions').filter({ userId }).value();
  const mcqResults = db.get('mcq_results').filter({ userId }).value();
  const dailySolves = db.get('daily_solves').filter({ userId }).value();

  const labStats = LAB_IDS.map(id => {
    const p = progress.find(p => p.labId === id);
    const flag = flagSubs.find(f => f.labId === id);
    return { id, name: LAB_NAMES[id], visited: !!p, completed: p && p.completed, flagCaptured: !!flag, completedAt: p && p.completedAt };
  });

  const totalMCQ = mcqResults.reduce((s, m) => s + m.total, 0);
  const totalMCQCorrect = mcqResults.reduce((s, m) => s + m.score, 0);
  const mcqPercent = totalMCQ > 0 ? Math.round((totalMCQCorrect / totalMCQ) * 100) : 0;

  // Calculate rank
  const allUsers = db.get('users').value();
  const allFlagCounts = allUsers.map(u => db.get('flag_submissions').filter({ userId: u.id }).size().value());
  allFlagCounts.sort((a, b) => b - a);
  const rank = allFlagCounts.indexOf(flagSubs.length) + 1;

  const xp = (flagSubs.length * 150) + (labStats.filter(l => l.completed).length * 50) + (totalMCQCorrect * 10) + (dailySolves.length * 75);

  // Recent activity: last 10 logs for this user
  const recentLogs = db.get('activity_logs').value().filter(l => l.user === username).slice(-10).reverse();

  const isOwner = req.session.user && req.session.user.username === username;

  res.render('profile', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    profile: { username: targetUser.username, email: isOwner ? targetUser.email : '***', joined: targetUser.createdAt },
    labStats,
    flagsCaptured: flagSubs.length,
    labsCompleted: labStats.filter(l => l.completed).length,
    mcqPercent,
    totalMCQCorrect,
    totalMCQ,
    dailySolves: dailySolves.length,
    rank,
    xp,
    recentLogs,
    isOwner
  });
});

module.exports = router;
