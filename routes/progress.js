const express = require('express');
const router = express.Router();
const { db } = require('../db');

const LAB_IDS = ['a01','a02','a03','a04','a05','a06','a07','a08','a09','a10'];

router.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/auth/login');
  const userId = req.session.user.id;
  const userProgress = db.get('progress').filter({ userId }).value();
  const mcqResults = db.get('mcq_results').filter({ userId }).value();

  const labStats = LAB_IDS.map(id => {
    const p = userProgress.find(p => p.labId === id);
    return { id, visited: p ? p.visited : false, completed: p ? p.completed : false };
  });

  const totalCompleted = labStats.filter(l => l.completed).length;
  const totalVisited = labStats.filter(l => l.visited).length;
  const completionPercent = Math.round((totalCompleted / 10) * 100);

  const totalMCQ = mcqResults.reduce((sum, r) => sum + r.total, 0);
  const totalMCQCorrect = mcqResults.reduce((sum, r) => sum + r.score, 0);
  const mcqPercent = totalMCQ > 0 ? Math.round((totalMCQCorrect / totalMCQ) * 100) : 0;

  res.render('progress', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    labStats,
    totalCompleted,
    totalVisited,
    completionPercent,
    mcqResults: mcqResults.slice(-10).reverse(),
    totalMCQ,
    totalMCQCorrect,
    mcqPercent
  });
});

module.exports = router;
