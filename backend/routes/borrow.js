const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, isAdmin } = require('../middleware/auth');

// Borrow a book
router.post('/borrow/:bookId', authenticateToken, (req, res) => {
  const bookId = req.params.bookId;
  const userId = req.user.id;

  db.query('SELECT * FROM books WHERE id = ?', [bookId], (err, books) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    if (books.length === 0) return res.status(404).json({ message: 'Book not found' });

    const book = books[0];
    if (book.available_copies <= 0) {
      return res.status(400).json({ message: 'No copies available' });
    }

    // Check if user already has this book borrowed and not returned
    db.query(
      'SELECT * FROM borrow_records WHERE user_id = ? AND book_id = ? AND status = "borrowed"',
      [userId, bookId],
      (err, existing) => {
        if (err) return res.status(500).json({ message: 'Server error', error: err.message });
        if (existing.length > 0) {
          return res.status(400).json({ message: 'You already borrowed this book' });
        }

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14); // 14-day borrow period

        db.query(
          'INSERT INTO borrow_records (user_id, book_id, due_date, status) VALUES (?, ?, ?, "borrowed")',
          [userId, bookId, dueDate],
          (err) => {
            if (err) return res.status(500).json({ message: 'Server error', error: err.message });

            db.query(
              'UPDATE books SET available_copies = available_copies - 1 WHERE id = ?',
              [bookId],
              (err) => {
                if (err) return res.status(500).json({ message: 'Server error', error: err.message });
                res.json({ message: 'Book borrowed successfully', dueDate });
              }
            );
          }
        );
      }
    );
  });
});

// Return a book
router.post('/return/:recordId', authenticateToken, (req, res) => {
  const recordId = req.params.recordId;
  const userId = req.user.id;

  db.query(
    'SELECT * FROM borrow_records WHERE id = ? AND user_id = ? AND status = "borrowed"',
    [recordId, userId],
    (err, records) => {
      if (err) return res.status(500).json({ message: 'Server error', error: err.message });
      if (records.length === 0) return res.status(404).json({ message: 'Borrow record not found' });

      const record = records[0];

      db.query(
        'UPDATE borrow_records SET status = "returned", return_date = NOW() WHERE id = ?',
        [recordId],
        (err) => {
          if (err) return res.status(500).json({ message: 'Server error', error: err.message });

          db.query(
            'UPDATE books SET available_copies = available_copies + 1 WHERE id = ?',
            [record.book_id],
            (err) => {
              if (err) return res.status(500).json({ message: 'Server error', error: err.message });
              res.json({ message: 'Book returned successfully' });
            }
          );
        }
      );
    }
  );
});

// Get current user's borrow history
router.get('/my-history', authenticateToken, (req, res) => {
  const query = `
    SELECT br.*, b.title, b.author, b.cover_image
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    WHERE br.user_id = ?
    ORDER BY br.borrow_date DESC
  `;

  db.query(query, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    res.json(results);
  });
});

// Get all borrow records (admin only)
router.get('/all', authenticateToken, isAdmin, (req, res) => {
  const query = `
    SELECT br.*, b.title, b.author, u.name AS user_name, u.email
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    JOIN users u ON br.user_id = u.id
    ORDER BY br.borrow_date DESC
  `;

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    res.json(results);
  });
});

module.exports = router;