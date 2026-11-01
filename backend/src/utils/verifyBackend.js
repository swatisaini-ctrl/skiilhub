import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from '../app.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Semester from '../models/Semester.js';
import Subject from '../models/Subject.js';
import Material from '../models/Material.js';
import VideoLecture from '../models/VideoLecture.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Announcement from '../models/Announcement.js';
import { generateToken } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const PORT = 5099; // Test port to avoid conflicting with any running server

async function runTests() {
  console.log('🧪 Starting SKILLHUB Phase 2 Backend Verification Suite...\n');

  let testsPassed = 0;
  let testsFailed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      testsPassed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      testsFailed++;
    }
  }

  // TEST 1: Model definitions check
  console.log('📋 Test Group 1: Mongoose Models Integrity');
  try {
    assert(typeof User === 'function', 'User model is properly defined');
    assert(typeof Department === 'function', 'Department model is properly defined');
    assert(typeof Semester === 'function', 'Semester model is properly defined');
    assert(typeof Subject === 'function', 'Subject model is properly defined');
    assert(typeof Material === 'function', 'Material model is properly defined');
    assert(typeof VideoLecture === 'function', 'VideoLecture model is properly defined');
    assert(typeof Assignment === 'function', 'Assignment model is properly defined');
    assert(typeof Submission === 'function', 'Submission model is properly defined');
    assert(typeof Announcement === 'function', 'Announcement model is properly defined');
  } catch (err) {
    assert(false, `Model check error: ${err.message}`);
  }

  // TEST 2: Password hashing & verification
  console.log('\n🔒 Test Group 2: Password Hashing & Encryption');
  try {
    const rawPassword = 'StudentSecret@2026';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPassword, salt);

    assert(hash !== rawPassword, 'Password is securely hashed (not plain-text)');
    assert(hash.startsWith('$2'), 'Bcrypt hash format is valid ($2a/b)');

    const isMatch = await bcrypt.compare(rawPassword, hash);
    assert(isMatch === true, 'Bcrypt correctly verifies candidate password against hash');

    const wrongMatch = await bcrypt.compare('WrongPassword', hash);
    assert(wrongMatch === false, 'Bcrypt rejects incorrect candidate password');
  } catch (err) {
    assert(false, `Password hashing test error: ${err.message}`);
  }

  // TEST 3: JWT Token generation & verification
  console.log('\n🔑 Test Group 3: JWT Token Generation & Role Claims');
  try {
    const sampleUserId = '654321654321654321654321';
    const sampleRole = 'faculty';
    const token = generateToken(sampleUserId, sampleRole);

    assert(typeof token === 'string' && token.split('.').length === 3, 'JWT token generated with 3 segments');

    const secret = process.env.JWT_SECRET || 'skillhub_jwt_super_secret_key_sdiet_2026';
    const decoded = jwt.verify(token, secret);

    assert(decoded.id === sampleUserId, 'JWT payload contains correct user ID');
    assert(decoded.role === sampleRole, 'JWT payload contains correct role claim');
  } catch (err) {
    assert(false, `JWT test error: ${err.message}`);
  }

  // TEST 4: Live HTTP Server Startup & Health Check
  console.log('\n🌐 Test Group 4: Live HTTP Server & Health Endpoint');
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log(`  🚀 Test server running on http://127.0.0.1:${PORT}`);

  try {
    // 4.1 Health Check
    const healthRes = await fetch(`http://127.0.0.1:${PORT}/api/health`);
    const healthJson = await healthRes.json();

    assert(healthRes.status === 200, 'GET /api/health returns HTTP 200');
    assert(healthJson.status === 'ok', 'Health response status is "ok"');
    assert(typeof healthJson.database === 'object', 'Health response includes database diagnostics object');
    assert(typeof healthJson.database.state === 'string', `Database state reported: "${healthJson.database.state}"`);

    // 4.2 Unauthorized access check
    const protectedRes = await fetch(`http://127.0.0.1:${PORT}/api/subjects`);
    const protectedJson = await protectedRes.json();

    assert(protectedRes.status === 401, 'Protected route /api/subjects returns HTTP 401 without token');
    assert(protectedJson.success === false, 'Protected route returns success: false for unauthenticated requests');

    // 4.3 404 handler check
    const notFoundRes = await fetch(`http://127.0.0.1:${PORT}/api/nonexistent-route-xyz`);
    assert(notFoundRes.status === 404, 'Undefined API route returns HTTP 404');
  } catch (err) {
    assert(false, `HTTP test error: ${err.message}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    console.log('  🛑 Test server closed cleanly.');
  }

  console.log('\n==============================================');
  console.log(`📊 Verification Result: ${testsPassed} Passed, ${testsFailed} Failed`);
  console.log('==============================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
