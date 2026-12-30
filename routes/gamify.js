const express = require('express');
const router = express.Router();
const { db } = require('../db');

const LAB_FLAGS = {
  a01: 'FLAG{1D0R_4CC3SS_C0NTR0L_BR0K3N}',
  a02: 'FLAG{M1SC0NF1G_D3BUG_M0D3_3XP0S3D}',
  a03: 'FLAG{SUPPLY_CH41N_D3P3ND3NCY_PWN3D}',
  a04: 'FLAG{MD5_W34K_H4SH_CR4CK3D}',
  a05: 'FLAG{SQL1_UN10N_1NJ3CT10N_OWN3D}',
  a06: 'FLAG{1NS3CUR3_D3S1GN_0TP_BYP4SS3D}',
  a07: 'FLAG{BRUT3_F0RC3_N0_L0CK0UT}',
  a08: 'FLAG{D3S3R14L1Z3_PR1V_3SC4L4T10N}',
  a09: 'FLAG{L0G_1NJ3CT10N_F0RG3D_3NTRY}',
  a10: 'FLAG{ST4CK_TR4C3_L34K3D_1NT3RN4LS}'
};

const ACHIEVEMENTS = {
  first_blood: { id: 'first_blood', name: 'First Blood', desc: 'Captured your first flag', icon: '🩸' },
  flag_5: { id: 'flag_5', name: 'Flag Hunter', desc: 'Captured 5 flags', icon: '🚩' },
  flag_10: { id: 'flag_10', name: 'Flag Master', desc: 'Captured all 10 flags', icon: '👑' },
  sql_master: { id: 'sql_master', name: 'SQL Master', desc: 'Ran 5+ SQL queries in the injection lab', icon: '💉' },
  idor_hunter: { id: 'idor_hunter', name: 'IDOR Hunter', desc: 'Accessed 3+ different user IDs via IDOR', icon: '🔓' },
  quiz_perfect: { id: 'quiz_perfect', name: 'Perfectionist', desc: 'Scored 100% on a 10+ question quiz', icon: '🎯' },
  quiz_100: { id: 'quiz_100', name: 'Quiz Grinder', desc: 'Answered 100+ MCQ questions total', icon: '📚' },
  all_labs: { id: 'all_labs', name: 'OWASP Champion', desc: 'Completed all 10 OWASP labs', icon: '🏆' },
  speed_runner: { id: 'speed_runner', name: 'Speed Runner', desc: 'Completed 3 labs in one session', icon: '⚡' }
};

function unlockAchievement(userId, achId) {
  const existing = db.get('achievements').find({ userId, achId }).value();
  if (!existing) {
    db.get('achievements').push({ userId, achId, unlockedAt: new Date().toISOString() }).write();
    return true;
  }
  return false;
}

// Capture a flag for a lab
router.post('/capture/:labId', (req, res) => {
  if (!req.session.user) return res.json({ ok: false, error: 'Login required to capture flags' });
  const { labId } = req.params;
  const { flag } = req.body;
  const userId = req.session.user.id;
  const correctFlag = LAB_FLAGS[labId];

  if (!correctFlag) return res.json({ ok: false, error: 'Invalid lab' });
  if (flag !== correctFlag) return res.json({ ok: false, error: '❌ Wrong flag! Keep exploiting...' });

  const already = db.get('captured_flags').find({ userId, labId }).value();
  const newUnlocks = [];

  if (!already) {
    db.get('captured_flags').push({ userId, labId, flag, capturedAt: new Date().toISOString() }).write();

    const totalFlags = db.get('captured_flags').filter({ userId }).value().length;
    if (totalFlags === 1 && unlockAchievement(userId, 'first_blood')) newUnlocks.push(ACHIEVEMENTS.first_blood);
    if (totalFlags === 5 && unlockAchievement(userId, 'flag_5')) newUnlocks.push(ACHIEVEMENTS.flag_5);
    if (totalFlags === 10 && unlockAchievement(userId, 'flag_10')) newUnlocks.push(ACHIEVEMENTS.flag_10);
  }

  res.json({ ok: true, message: '🚩 FLAG CAPTURED! ' + correctFlag, newUnlocks, alreadyCaptured: !!already });
});

// Track SQL queries for sql_master achievement
router.post('/track/sql-query', (req, res) => {
  if (!req.session.user) return res.json({ ok: false });
  const userId = req.session.user.id;
  const count = (req.session.sqlQueryCount || 0) + 1;
  req.session.sqlQueryCount = count;
  const newUnlocks = [];
  if (count >= 5 && unlockAchievement(userId, 'sql_master')) newUnlocks.push(ACHIEVEMENTS.sql_master);
  res.json({ ok: true, newUnlocks });
});

// Track IDOR attempts for idor_hunter achievement
router.post('/track/idor', (req, res) => {
  if (!req.session.user) return res.json({ ok: false });
  const userId = req.session.user.id;
  if (!req.session.idorIds) req.session.idorIds = [];
  const { id } = req.body;
  if (!req.session.idorIds.includes(id)) req.session.idorIds.push(id);
  const newUnlocks = [];
  if (req.session.idorIds.length >= 3 && unlockAchievement(userId, 'idor_hunter')) newUnlocks.push(ACHIEVEMENTS.idor_hunter);
  res.json({ ok: true, newUnlocks });
});

// Check achievements after lab completion / quiz (all_labs, quiz_perfect, quiz_100, speed_runner)
router.post('/check', (req, res) => {
  if (!req.session.user) return res.json({ ok: false });
  const userId = req.session.user.id;
  const newUnlocks = [];

  const completedLabs = db.get('progress').filter({ userId, completed: true }).value();
  if (completedLabs.length >= 10 && unlockAchievement(userId, 'all_labs')) newUnlocks.push(ACHIEVEMENTS.all_labs);

  // Speed runner: 3 labs completed within same session (rough heuristic: within last 30 min)
  if (completedLabs.length >= 3) {
    const sorted = completedLabs.map(l => new Date(l.completedAt)).sort((a,b)=>b-a);
    const span = sorted[0] - sorted[Math.min(2, sorted.length-1)];
    if (span < 30 * 60 * 1000 && unlockAchievement(userId, 'speed_runner')) newUnlocks.push(ACHIEVEMENTS.speed_runner);
  }

  const mcqResults = db.get('mcq_results').filter({ userId }).value();
  const totalQ = mcqResults.reduce((s,r)=>s+r.total,0);
  if (totalQ >= 100 && unlockAchievement(userId, 'quiz_100')) newUnlocks.push(ACHIEVEMENTS.quiz_100);
  const hasPerfect = mcqResults.some(r => r.total >= 10 && r.percentage === 100);
  if (hasPerfect && unlockAchievement(userId, 'quiz_perfect')) newUnlocks.push(ACHIEVEMENTS.quiz_perfect);

  res.json({ ok: true, newUnlocks });
});

// Get user's flags + achievements summary
router.get('/status', (req, res) => {
  if (!req.session.user) return res.json({ flags: [], achievements: [] });
  const userId = req.session.user.id;
  const flags = db.get('captured_flags').filter({ userId }).value();
  const achIds = db.get('achievements').filter({ userId }).value().map(a => a.achId);
  const achievements = achIds.map(id => ACHIEVEMENTS[id]).filter(Boolean);
  res.json({ flags: flags.map(f => f.labId), achievements, totalFlags: flags.length });
});

// Leaderboard
router.get('/leaderboard', (req, res) => {
  const allUsers = db.get('users').value();
  const allFlags = db.get('captured_flags').value();
  const allMcq = db.get('mcq_results').value();
  const allProgress = db.get('progress').value();

  const userIds = new Set([
    ...allFlags.map(f => f.userId),
    ...allMcq.map(m => m.userId),
    ...allProgress.map(p => p.userId)
  ]);

  const leaderboard = Array.from(userIds).map(userId => {
    const knownUser = allUsers.find(u => u.id === userId);
    const username = knownUser ? knownUser.username : (typeof userId === 'string' && userId.startsWith('guest_') ? userId : 'Anonymous');
    const flagCount = allFlags.filter(f => f.userId === userId).length;
    const completedLabs = allProgress.filter(p => p.userId === userId && p.completed).length;
    const mcqForUser = allMcq.filter(m => m.userId === userId);
    const totalCorrect = mcqForUser.reduce((s,r)=>s+r.score,0);
    const totalQuestions = mcqForUser.reduce((s,r)=>s+r.total,0);
    const score = (flagCount * 100) + (completedLabs * 50) + totalCorrect;
    return { username, flagCount, completedLabs, totalCorrect, totalQuestions, score };
  }).filter(u => u.score > 0)
    .sort((a,b) => b.score - a.score)
    .slice(0, 50);

  res.json(leaderboard);
});

module.exports = router;
