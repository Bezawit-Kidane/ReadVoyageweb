const express = require('express');
const router = express.Router();
const db = require('../database');

// Middleware to verify token would go here in production
// For now, we assume user_id is passed in body or header (simplified)

// Get reading progress for a user
router.get('/:userId', (req, res) => {
    const sql = `
        SELECT rp.*, b.title, b.author, b.cover_image 
        FROM reading_progress rp
        JOIN books b ON rp.book_id = b.id
        WHERE rp.user_id = ?
    `;
    db.all(sql, [req.params.userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ progress: rows });
    });
});

// Update or Insert reading progress
router.post('/', (req, res) => {
    const { user_id, book_id, current_page, status, progress_percentage, current_chapter, bookmarks, time_spent, pages_read } = req.body;

    // Upsert logic
    const sql = `
        INSERT INTO reading_progress (user_id, book_id, current_page, status, progress_percentage, last_read, current_chapter, bookmarks, time_spent, pages_read)
        VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?, ?, ?)
        ON CONFLICT(user_id, book_id) DO UPDATE SET
            current_page = excluded.current_page,
            status = excluded.status,
            progress_percentage = excluded.progress_percentage,
            last_read = CURRENT_TIMESTAMP,
            current_chapter = excluded.current_chapter,
            bookmarks = excluded.bookmarks,
            time_spent = excluded.time_spent,
            pages_read = excluded.pages_read
    `;

    // JSON stringify bookmarks if it's an array
    const bookmarksStr = typeof bookmarks === 'object' ? JSON.stringify(bookmarks) : bookmarks;

    db.run(sql, [user_id, book_id, current_page, status, progress_percentage, current_chapter || 0, bookmarksStr || '[]', time_spent || 0, pages_read || 0], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Progress updated successfully' });
    });
});

module.exports = router;
