const express = require('express');
const router = express.Router();
const { db } = require('../db');

// Attack Simulator
router.get('/simulator', (req, res) => {
  res.render('simulator', { lang: req.session.lang || 'en', user: req.session.user });
});

// Vulnerability Scanner
router.get('/scanner', (req, res) => {
  res.render('scanner', { lang: req.session.lang || 'en', user: req.session.user });
});

// Scanner API — returns educational mock findings
router.post('/scanner/scan', (req, res) => {
  const { url } = req.body;
  if (!url) return res.json({ ok: false, msg: 'URL required' });

  // Save scan history
  if (req.session.user) {
    db.get('scanner_history').push({ userId: req.session.user.id, url, scannedAt: new Date().toISOString() }).write();
  }

  // Simulate scan delay with results
  const seed = url.length + url.charCodeAt(0);
  const findings = [
    { id: 1, severity: 'CRITICAL', cvss: 9.8, title: 'SQL Injection', param: 'id', description: 'Parameter "id" is not sanitized. Payload: \' OR 1=1-- returned all records.', remediation: 'Use parameterized queries / prepared statements.', owasp: 'A05' },
    { id: 2, severity: 'HIGH', cvss: 7.5, title: 'Missing X-Frame-Options Header', param: 'HTTP Header', description: 'No X-Frame-Options header. Site can be embedded in an attacker-controlled iframe (Clickjacking).', remediation: 'Add: X-Frame-Options: DENY or SAMEORIGIN', owasp: 'A02' },
    { id: 3, severity: 'HIGH', cvss: 7.2, title: 'Server Version Disclosure', param: 'Server Header', description: 'Server header reveals: Apache/2.4.49. Known CVE-2021-41773 Path Traversal vulnerability.', remediation: 'Remove or mask Server header in web server config.', owasp: 'A02' },
    { id: 4, severity: 'MEDIUM', cvss: 5.4, title: 'Missing Content-Security-Policy', param: 'HTTP Header', description: 'No CSP header. Allows inline script execution and XSS attacks.', remediation: 'Add Content-Security-Policy: default-src \'self\'', owasp: 'A02' },
    { id: 5, severity: 'MEDIUM', cvss: 5.0, title: 'Directory Listing Enabled', param: '/uploads/', description: 'GET /uploads/ returns 200 with file listing. Sensitive files exposed.', remediation: 'Disable directory listing in server config (Options -Indexes in Apache).', owasp: 'A01' },
    { id: 6, severity: 'MEDIUM', cvss: 4.8, title: 'Insecure Cookie (No HttpOnly)', param: 'Set-Cookie', description: 'Session cookie missing HttpOnly flag. Accessible via JavaScript — XSS can steal sessions.', remediation: 'Set HttpOnly and Secure flags on all session cookies.', owasp: 'A02' },
    { id: 7, severity: 'LOW', cvss: 3.1, title: 'HSTS Not Configured', param: 'HTTP Header', description: 'No Strict-Transport-Security header. Users can be downgraded to HTTP via MITM.', remediation: 'Add: Strict-Transport-Security: max-age=31536000; includeSubDomains', owasp: 'A02' },
    { id: 8, severity: 'INFO', cvss: 0, title: 'Open Port: 8080', param: 'Network', description: 'Port 8080 open — possibly dev/debug server exposed to public internet.', remediation: 'Close unnecessary ports. Use firewall rules.', owasp: 'A02' },
  ];

  // Pick subset based on URL to make it feel dynamic
  const subset = findings.filter((_, i) => (seed + i) % 3 !== 0);
  const critical = subset.filter(f => f.severity === 'CRITICAL').length;
  const high = subset.filter(f => f.severity === 'HIGH').length;
  const medium = subset.filter(f => f.severity === 'MEDIUM').length;
  const low = subset.filter(f => f.severity === 'LOW' || f.severity === 'INFO').length;

  res.json({ ok: true, url, findings: subset, summary: { critical, high, medium, low, total: subset.length }, scannedAt: new Date().toISOString() });
});

module.exports = router;
