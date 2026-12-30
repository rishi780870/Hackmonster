const express = require('express');
const router = express.Router();
const { db } = require('../db');

router.get('/', (req, res) => {
  const lang = req.session.lang || 'en';
  const user = req.session.user || null;

  let userProgress = null;
  if (user && !user.isGuest) {
    const progress = db.get('progress').filter({ userId: user.id }).value();
    const flags = db.get('captured_flags').filter({ userId: user.id }).value();
    const mcqResults = db.get('mcq_results').filter({ userId: user.id }).value();
    const totalScore = mcqResults.reduce((s, m) => s + (m.score || 0), 0);
    const completedLabs = progress.filter(p => p.completed).map(p => p.labId);
    userProgress = {
      labsDone: completedLabs.length,
      flagsCaptured: flags.length,
      mcqScore: totalScore,
      completedLabs
    };
  }

  res.render('index', { lang, user, userProgress });
});

router.post('/set-lang', (req, res) => {
  const { lang } = req.body;
  if (['en', 'hinglish'].includes(lang)) req.session.lang = lang;
  res.redirect(req.get('Referer') || '/');
});

module.exports = router;
