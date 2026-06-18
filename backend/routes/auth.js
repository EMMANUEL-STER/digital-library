const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
require('dotenv').config();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, security_question, security_answer } = req.body;

    if (!name || !email || !password || !security_question || !security_answer) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error', error: err.message });

      if (results.length > 0) {
        return res.status(409).json({ message: 'Email already registered' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const hashedAnswer = await bcrypt.hash(security_answer.toLowerCase().trim(), 10);

      db.query(
        'INSERT INTO users (name, email, password, role, security_question, security_answer) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, hashedPassword, 'user', security_question, hashedAnswer],
        (err, result) => {
          if (err) return res.status(500).json({ message: 'Server error', error: err.message });
          res.status(201).json({ message: 'User registered successfully' });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });

    if (results.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = results[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  });
});

// Get current user
router.get('/me', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'No token provided' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    res.json({ user });
  });
});

// Forgot Password - Step 1: Find account by email
router.post('/forgot-password/find', (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: 'Email is required' });

  db.query('SELECT security_question FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });

    if (results.length === 0) {
      return res.status(404).json({ message: 'No account found with that email' });
    }

    if (!results[0].security_question) {
      return res.status(400).json({ message: 'This account has no security question set' });
    }

    res.json({ security_question: results[0].security_question });
  });
});

// Forgot Password - Step 2: Verify security answer
router.post('/forgot-password/verify', (req, res) => {
  const { email, security_answer } = req.body;

  if (!email || !security_answer) {
    return res.status(400).json({ message: 'Email and answer are required' });
  }

  db.query('SELECT security_answer FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });

    if (results.length === 0) {
      return res.status(404).json({ message: 'Account not found' });
    }

    const storedAnswer = results[0].security_answer;
    const isMatch = await bcrypt.compare(security_answer.toLowerCase().trim(), storedAnswer);

    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect answer. Please try again.' });
    }

    res.json({ message: 'Answer verified' });
  });
});

// Forgot Password - Step 3: Reset password
router.post('/forgot-password/reset', async (req, res) => {
  const { email, new_password } = req.body;

  if (!email || !new_password) {
    return res.status(400).json({ message: 'Email and new password are required' });
  }

  if (new_password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const hashedPassword = await bcrypt.hash(new_password, 10);

  db.query('UPDATE users SET password = ? WHERE email = ?', [hashedPassword, email], (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    res.json({ message: 'Password reset successfully' });
  });
});

module.exports = router;
