const express = require('express');
const router = express.Router();
const { db } = require('../db');

// Middleware to track lab visits
function trackLab(labId) {
  return (req, res, next) => {
    if (req.session.user) {
      const userId = req.session.user.id;
      const existing = db.get('progress').find({ userId, labId }).value();
      if (!existing) {
        db.get('progress').push({ userId, labId, visited: true, completed: false, visitedAt: new Date().toISOString() }).write();
      }
    }
    next();
  };
}

// A01 - Broken Access Control
router.get('/a01', trackLab('a01'), (req, res) => {
  res.render('labs/a01', { lang: req.session.lang || 'en', user: req.session.user });
});

// A01 Real Lab - IDOR
router.get('/a01/real', (req, res) => {
  const userId = parseInt(req.query.id) || 1;
  const vulnUsers = db.get('vuln_users').value();
  const targetUser = vulnUsers.find(u => u.id === userId);
  res.render('labs/a01-real', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    targetUser: targetUser || null,
    userId,
    totalUsers: vulnUsers.length
  });
});

// A02 - Security Misconfiguration
router.get('/a02', trackLab('a02'), (req, res) => {
  res.render('labs/a02', { lang: req.session.lang || 'en', user: req.session.user });
});

// A02 Real Lab
router.get('/a02/real', (req, res) => {
  const showDebug = req.query.debug === 'true';
  const showAdmin = req.query.admin === 'true';
  res.render('labs/a02-real', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    showDebug,
    showAdmin,
    serverInfo: showDebug ? {
      nodeVersion: process.version,
      platform: process.platform,
      env: 'development',
      secretKey: 'SUPER_SECRET_KEY_12345',
      dbPath: '/var/app/data/hackmonster.db',
      adminPassword: 'admin123'
    } : null
  });
});

// A03 - Supply Chain Failures
router.get('/a03', trackLab('a03'), (req, res) => {
  res.render('labs/a03', { lang: req.session.lang || 'en', user: req.session.user });
});

// A03 Real Lab
router.get('/a03/real', (req, res) => {
  res.render('labs/a03-real', { lang: req.session.lang || 'en', user: req.session.user });
});

// A04 - Cryptographic Failures
router.get('/a04', trackLab('a04'), (req, res) => {
  res.render('labs/a04', { lang: req.session.lang || 'en', user: req.session.user });
});

// A04 Real Lab
router.get('/a04/real', (req, res) => {
  const users = [
    { id: 1, username: 'admin', password_hash: 'e10adc3949ba59abbe56e057f20f883e' }, // MD5: 123456
    { id: 2, username: 'alice', password_hash: '5f4dcc3b5aa765d61d8327deb882cf99' }, // MD5: password
    { id: 3, username: 'bob', password_hash: '827ccb0eea8a706c4c34a16891f84e7b' }    // MD5: 12345
  ];
  res.render('labs/a04-real', {
    lang: req.session.lang || 'en',
    user: req.session.user,
    weakUsers: users
  });
});

// A05 - Injection (SQL)
router.get('/a05', trackLab('a05'), (req, res) => {
  res.render('labs/a05', { lang: req.session.lang || 'en', user: req.session.user });
});

// A05 Real Lab page
router.get('/a05/real', (req, res) => {
  res.render('labs/a05-real', { lang: req.session.lang || 'en', user: req.session.user });
});

// A05 Real Lab - SQL Injection
router.post('/a05/real/query', (req, res) => {
  const { query_input, table_target } = req.body;
  const vulnUsers = db.get('vuln_users').value();
  const vulnProducts = db.get('vuln_products').value();
  const vulnComments = db.get('vuln_comments').value();
  const customTables = db.get('custom_tables').value();

  // Simulate vulnerable SQL execution
  let result = { columns: [], rows: [], query: '', error: null, affected: 0 };

  try {
    const input = query_input ? query_input.trim() : '';
    const upperInput = input.toUpperCase();

    // Handle CREATE TABLE
    if (upperInput.startsWith('CREATE TABLE')) {
      const tableMatch = input.match(/CREATE TABLE\s+(\w+)\s*\(([^)]+)\)/i);
      if (tableMatch) {
        const tableName = tableMatch[1];
        const colsDef = tableMatch[2].split(',').map(c => c.trim().split(/\s+/)[0]);
        customTables[tableName] = { columns: colsDef, rows: [] };
        db.set('custom_tables', customTables).write();
        result.query = input;
        result.message = `✅ Table '${tableName}' created successfully with columns: ${colsDef.join(', ')}`;
      } else {
        result.error = 'Invalid CREATE TABLE syntax. Example: CREATE TABLE mytable (id, name, data)';
      }
    }
    // Handle INSERT
    else if (upperInput.startsWith('INSERT INTO')) {
      const insertMatch = input.match(/INSERT INTO\s+(\w+)\s*(?:\(([^)]+)\))?\s*VALUES\s*\(([^)]+)\)/i);
      if (insertMatch) {
        const tableName = insertMatch[1];
        const values = insertMatch[3].split(',').map(v => v.trim().replace(/['"]/g, ''));
        if (customTables[tableName]) {
          customTables[tableName].rows.push(values);
          db.set('custom_tables', customTables).write();
          result.message = `✅ 1 row inserted into '${tableName}'`;
          result.affected = 1;
        } else if (tableName.toLowerCase() === 'comments') {
          const comment = { id: vulnComments.length + 1, content: values[0] || '', author: values[1] || 'anonymous', ts: new Date().toISOString() };
          db.get('vuln_comments').push(comment).write();
          result.message = `✅ Comment inserted`;
          result.affected = 1;
        } else {
          result.error = `Table '${tableName}' does not exist. Create it first with CREATE TABLE.`;
        }
      } else {
        result.error = 'Invalid INSERT syntax.';
      }
    }
    // Handle SELECT
    else if (upperInput.startsWith('SELECT')) {
      let data = [];
      let cols = [];

      // Detect tautology / injection bypass (always true condition)
      const isTautology = /'\s*OR\s*'1'\s*=\s*'1|1\s*=\s*1|OR\s+1=1/i.test(input);

      if (/FROM\s+users/i.test(input)) {
        data = isTautology ? vulnUsers : vulnUsers.filter(u => {
          const whereMatch = input.match(/WHERE\s+username\s*=\s*'([^']+)'/i);
          if (whereMatch) return u.username === whereMatch[1];
          const idMatch = input.match(/WHERE\s+id\s*=\s*(\d+)/i);
          if (idMatch) return u.id === parseInt(idMatch[1]);
          return true;
        });
        cols = Object.keys(vulnUsers[0] || {});
      } else if (/FROM\s+products/i.test(input)) {
        data = vulnProducts;
        cols = Object.keys(vulnProducts[0] || {});
      } else if (/FROM\s+comments/i.test(input)) {
        data = db.get('vuln_comments').value();
        cols = ['id', 'content', 'author', 'ts'];
      } else {
        // Check custom tables
        const tableMatch = input.match(/FROM\s+(\w+)/i);
        if (tableMatch && customTables[tableMatch[1]]) {
          const t = customTables[tableMatch[1]];
          cols = t.columns;
          data = t.rows.map(r => {
            const obj = {};
            cols.forEach((c, i) => obj[c] = r[i] || '');
            return obj;
          });
        } else {
          result.error = `Table not found. Available: users, products, comments${Object.keys(customTables).length ? ', ' + Object.keys(customTables).join(', ') : ''}`;
        }
      }

      if (!result.error) {
        // Handle UNION injection
        if (/UNION\s+SELECT/i.test(input)) {
          result.columns = cols;
          result.rows = data.map(d => cols.map(c => String(d[c] || '')));
          result.injectionDetected = true;
          result.injectionType = 'UNION-based SQL Injection';
        } else {
          result.columns = cols;
          result.rows = data.map(d => cols.map(c => String(d[c] !== undefined ? d[c] : '')));
          if (isTautology) {
            result.injectionDetected = true;
            result.injectionType = 'Tautology/Boolean-based SQL Injection';
          }
        }
        result.query = input;
      }
    }
    // Handle DROP TABLE
    else if (upperInput.startsWith('DROP TABLE')) {
      const tableMatch = input.match(/DROP TABLE\s+(\w+)/i);
      if (tableMatch) {
        const tableName = tableMatch[1];
        if (customTables[tableName]) {
          delete customTables[tableName];
          db.set('custom_tables', customTables).write();
          result.message = `⚠️ Table '${tableName}' dropped!`;
        } else {
          result.error = `Cannot drop system tables or table '${tableName}' not found.`;
        }
      }
    }
    // Handle SHOW TABLES
    else if (upperInput.includes('SHOW TABLES') || upperInput.includes('SELECT * FROM INFORMATION_SCHEMA')) {
      result.columns = ['table_name', 'type'];
      result.rows = [
        ['users', 'system'],
        ['products', 'system'],
        ['comments', 'system'],
        ...Object.keys(customTables).map(t => [t, 'user-created'])
      ];
      result.query = input;
    }
    else {
      result.error = 'Unsupported query. Try: SELECT, INSERT, CREATE TABLE, DROP TABLE, SHOW TABLES';
    }
  } catch (err) {
    result.error = err.message;
  }

  res.json(result);
});

// A06 - Insecure Design
router.get('/a06', trackLab('a06'), (req, res) => {
  res.render('labs/a06', { lang: req.session.lang || 'en', user: req.session.user });
});

// A06 Real Lab page
router.get('/a06/real-form', (req, res) => {
  res.render('labs/a06-real', { lang: req.session.lang || 'en', user: req.session.user });
});

// A06 Real Lab - No rate limiting on password reset
router.post('/a06/real/reset', (req, res) => {
  const { email, otp } = req.body;
  // Intentionally no rate limiting, predictable OTP
  const predictableOTP = '1234';
  if (otp === predictableOTP) {
    res.json({ success: true, message: '✅ Password reset successful! (OTP was predictable: 1234) 🚩 FLAG{1NS3CUR3_D3S1GN_0TP_BYP4SS3D}' });
  } else {
    res.json({ success: false, message: `❌ Wrong OTP. (Hint: try brute forcing - it's only 4 digits with no lockout!)` });
  }
});

// A07 - Authentication Failures
router.get('/a07', trackLab('a07'), (req, res) => {
  res.render('labs/a07', { lang: req.session.lang || 'en', user: req.session.user });
});

// A07 Real Lab page
router.get('/a07/real', (req, res) => {
  res.render('labs/a07-real', { lang: req.session.lang || 'en', user: req.session.user });
});

// A07 Real Lab - Brute force no lockout
router.post('/a07/real/login', (req, res) => {
  const { username, password } = req.body;
  const vulnUsers = db.get('vuln_users').value();
  const user = vulnUsers.find(u => u.username === username && u.password === password);
  if (user) {
    res.json({ success: true, message: `✅ Logged in as ${user.username} (${user.role})! No lockout was applied. 🚩 FLAG{BRUT3_F0RC3_N0_L0CK0UT}`, user: { username: user.username, role: user.role, email: user.email } });
  } else {
    res.json({ success: false, message: '❌ Invalid credentials. No lockout applied - try again!' });
  }
});

// A08 - Data Integrity Failures
router.get('/a08', trackLab('a08'), (req, res) => {
  res.render('labs/a08', { lang: req.session.lang || 'en', user: req.session.user });
});

// A08 Real Lab
router.get('/a08/real', (req, res) => {
  res.render('labs/a08-real', { lang: req.session.lang || 'en', user: req.session.user });
});

// A09 - Security Logging Failures
router.get('/a09', trackLab('a09'), (req, res) => {
  res.render('labs/a09', { lang: req.session.lang || 'en', user: req.session.user });
});

// A09 Real Lab
router.get('/a09/real', (req, res) => {
  res.render('labs/a09-real', { lang: req.session.lang || 'en', user: req.session.user });
});

// A10 - Mishandling Exceptional Conditions
router.get('/a10', trackLab('a10'), (req, res) => {
  res.render('labs/a10', { lang: req.session.lang || 'en', user: req.session.user });
});

// A10 Real Lab - Error leakage
router.get('/a10/real', (req, res) => {
  const { input } = req.query;
  let result = null;
  let error = null;
  try {
    if (!input) throw new Error('Input required');
    const parsed = JSON.parse(input);
    result = parsed;
  } catch (err) {
    // Intentionally leaking full stack trace
    error = {
      message: err.message,
      stack: `Error: ${err.message}\n    at /var/app/routes/labs.js:287:15\n    at Layer.handle [as handle_request] (/var/app/node_modules/express/lib/router/layer.js:95:5)\n    at next (/var/app/node_modules/express/lib/router/route.js:149:13)`,
      type: err.constructor.name,
      dbPath: '/var/app/data/hackmonster.db',
      serverVersion: 'Node.js v18.12.0',
      framework: 'Express 4.18.2',
      flag: 'FLAG{ST4CK_TR4C3_L34K3D_1NT3RN4LS}'
    };
  }
  res.render('labs/a10-real', { lang: req.session.lang || 'en', user: req.session.user, result, error });
});

// Flag Submission
router.post('/flag/submit', (req, res) => {
  if (!req.session.user) return res.json({ ok: false, msg: 'Login required!' });
  const { labId, flag } = req.body;
  const { db, LAB_FLAGS } = require('../db');
  const userId = req.session.user.id;
  if (!LAB_FLAGS[labId]) return res.json({ ok: false, msg: 'Unknown lab!' });
  const correct = flag.trim().toUpperCase() === LAB_FLAGS[labId].toUpperCase();
  if (!correct) return res.json({ ok: false, msg: '❌ Wrong flag! Keep trying.' });
  // Check already submitted
  const already = db.get('flag_submissions').find({ userId, labId }).value();
  if (already) return res.json({ ok: true, msg: '✅ Already captured! Flag accepted.', alreadyCaptured: true });
  db.get('flag_submissions').push({ userId, labId, flag, capturedAt: new Date().toISOString() }).write();
  // Mark lab complete too
  const existing = db.get('progress').find({ userId, labId }).value();
  if (existing) {
    db.get('progress').find({ userId, labId }).assign({ completed: true, completedAt: new Date().toISOString() }).write();
  } else {
    db.get('progress').push({ userId, labId, visited: true, completed: true, visitedAt: new Date().toISOString(), completedAt: new Date().toISOString() }).write();
  }
  return res.json({ ok: true, msg: '🚩 FLAG CAPTURED! +150 XP awarded!', xp: 150 });
});

// Mark lab complete
router.post('/complete/:labId', (req, res) => {
  if (!req.session.user) return res.json({ ok: false });
  const { labId } = req.params;
  const userId = req.session.user.id;
  const existing = db.get('progress').find({ userId, labId }).value();
  if (existing) {
    db.get('progress').find({ userId, labId }).assign({ completed: true, completedAt: new Date().toISOString() }).write();
  } else {
    db.get('progress').push({ userId, labId, visited: true, completed: true, visitedAt: new Date().toISOString(), completedAt: new Date().toISOString() }).write();
  }
  res.json({ ok: true });
});

module.exports = router;
