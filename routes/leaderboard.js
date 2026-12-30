const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('leaderboard', { lang: req.session.lang || 'en', user: req.session.user || null });
});

module.exports = router;
