const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db');

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('auth/login', { error: null, lang: req.session.lang || 'en' });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = db.get('users').find({ username }).value();
  if (!user) return res.render('auth/login', { error: 'User not found!', lang: req.session.lang || 'en' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.render('auth/login', { error: 'Wrong password!', lang: req.session.lang || 'en' });
  req.session.user = { id: user.id, username: user.username, email: user.email, isAdmin: user.isAdmin || false, isGuest: false };
  res.redirect('/');
});

router.get('/signup', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('auth/signup', { error: null, lang: req.session.lang || 'en' });
});

router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  const exists = db.get('users').find({ username }).value();
  if (exists) return res.render('auth/signup', { error: 'Username already taken!', lang: req.session.lang || 'en' });
  const hashed = await bcrypt.hash(password, 10);
  const newUser = { id: uuidv4(), username, email, password: hashed, isAdmin: username === 'admin', createdAt: new Date().toISOString() };
  db.get('users').push(newUser).write();
  req.session.user = { id: newUser.id, username, email, isAdmin: newUser.isAdmin || false, isGuest: false };
  res.redirect('/');
});

router.get('/guest', (req, res) => {
  const guestId = 'guest_' + uuidv4().slice(0, 8);
  req.session.user = { id: guestId, username: guestId, email: null, isGuest: true };
  res.redirect('/');
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
