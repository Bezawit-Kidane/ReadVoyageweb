const express = require('express');
const router = express.Router();
const db = require('../database');

// Get recent reviews
router.get('/recent', (req, res) => {
    const limit = req.query.limit || 5;
    const sql = `
        SELECT r.*, u.username, b.title as book_title, b.cover_image
        FROM reviews r 
        JOIN users u ON r.user_id = u.id 
        JOIN books b ON r.book_id = b.id
        ORDER BY r.created_at DESC 
        LIMIT ?
    `;
    db.all(sql, [limit], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ reviews: rows });
    });
});

// Get reviews for a book
router.get('/:bookId', (req, res) => {
    const { bookId } = req.params;
    const sql = `
        SELECT r.*, u.username 
        FROM reviews r 
        JOIN users u ON r.user_id = u.id 
        WHERE r.book_id = ? 
        ORDER BY r.created_at DESC
    `;
    db.all(sql, [bookId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ reviews: rows });
    });
});

// Add a review
router.post('/', (req, res) => {
    const { user_id, book_id, rating, comment } = req.body;

    // Check if subscription/purchase exists etc? No, just straightforward.
    const sql = `INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)`;

    db.run(sql, [user_id, book_id, rating, comment], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Review added successfully', id: this.lastID });
    });
});

module.exports = router;
