const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { authenticateToken, isAdmin } = require('../middleware/auth');

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Get all books (with optional search/filter)
router.get('/', (req, res) => {
  const { search, category } = req.query;
  let query = 'SELECT * FROM books WHERE 1=1';
  const params = [];

  if (search) {
    query += ' AND (title LIKE ? OR author LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  query += ' ORDER BY created_at DESC';

  db.query(query, params, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    res.json(results);
  });
});

// Get single book
router.get('/:id', (req, res) => {
  db.query('SELECT * FROM books WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Book not found' });
    res.json(results[0]);
  });
});

// Add a new book (admin only)
router.post('/', authenticateToken, isAdmin, upload.fields([
  { name: 'cover_image', maxCount: 1 },
  { name: 'file', maxCount: 1 }
]), (req, res) => {
  const { title, author, category, description, total_copies } = req.body;

  if (!title || !author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }

  const cover_image = req.files['cover_image'] ? req.files['cover_image'][0].filename : null;
  const file_path = req.files['file'] ? req.files['file'][0].filename : null;
  const copies = total_copies || 1;

  db.query(
    'INSERT INTO books (title, author, category, description, cover_image, file_path, total_copies, available_copies) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [title, author, category, description, cover_image, file_path, copies, copies],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error', error: err.message });
      res.status(201).json({ message: 'Book added successfully', bookId: result.insertId });
    }
  );
});

// Update a book (admin only)
router.put('/:id', authenticateToken, isAdmin, upload.fields([
  { name: 'cover_image', maxCount: 1 },
  { name: 'file', maxCount: 1 }
]), (req, res) => {
  const { title, author, category, description, total_copies } = req.body;
  const bookId = req.params.id;

  let query = 'UPDATE books SET title = ?, author = ?, category = ?, description = ?, total_copies = ?';
  const params = [title, author, category, description, total_copies];

  if (req.files['cover_image']) {
    query += ', cover_image = ?';
    params.push(req.files['cover_image'][0].filename);
  }

  if (req.files['file']) {
    query += ', file_path = ?';
    params.push(req.files['file'][0].filename);
  }

  query += ' WHERE id = ?';
  params.push(bookId);

  db.query(query, params, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    res.json({ message: 'Book updated successfully' });
  });
});

// Delete a book (admin only)
router.delete('/:id', authenticateToken, isAdmin, (req, res) => {
  db.query('DELETE FROM books WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    res.json({ message: 'Book deleted successfully' });
  });
});

module.exports = router;