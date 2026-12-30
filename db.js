const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'db.json');
if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, '{}');

const db = low(new FileSync(dbPath));

db.defaults({
  users: [],
  progress: [],
  mcq_results: [],
  lab_sessions: [],
  captured_flags: [],
  achievements: [],
  activity_logs: [],
  flag_submissions: [],
  daily_solves: [],
  scanner_history: [],
  vuln_users: [
    { id: 1, username: 'admin', password: 'admin123', email: 'admin@hackmonster.com', role: 'admin', credit_card: '4111-1111-1111-1111', ssn: '123-45-6789', secret_flag: 'FLAG{1D0R_4CC3SS_C0NTR0L_BR0K3N}' },
    { id: 2, username: 'alice', password: 'alice456', email: 'alice@example.com', role: 'user', credit_card: '4222-2222-2222-2222', ssn: '987-65-4321', secret_flag: '-' },
    { id: 3, username: 'bob', password: 'bob789', email: 'bob@example.com', role: 'user', credit_card: '4333-3333-3333-3333', ssn: '456-78-9012', secret_flag: '-' },
    { id: 4, username: 'charlie', password: 'charlie321', email: 'charlie@corp.com', role: 'moderator', credit_card: '4444-4444-4444-4444', ssn: '321-09-8765', secret_flag: '-' },
    { id: 5, username: 'diana', password: 'diana654', email: 'diana@corp.com', role: 'user', credit_card: '4555-5555-5555-5555', ssn: '654-32-1098', secret_flag: '-' }
  ],
  vuln_products: [
    { id: 1, name: 'HackTool Pro', price: 999, owner_id: 1, secret: 'ADMIN_SECRET_KEY_XYZ' },
    { id: 2, name: 'VPN Shield', price: 299, owner_id: 2, secret: 'USER_ALICE_PRIVATE_DATA' },
    { id: 3, name: 'Password Manager', price: 199, owner_id: 3, secret: 'BOB_CONFIDENTIAL_INFO' }
  ],
  vuln_comments: [],
  custom_tables: {}
}).write();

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

module.exports = { db, LAB_FLAGS };
