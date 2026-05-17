const express = require('express');
const router = express.Router();
const db = require('../database');
const path = require('path');
const fs = require('fs');

// Get all books with optional search/filter
router.get('/', (req, res) => {
    const { search, genre } = req.query;
    let sql = 'SELECT * FROM books';
    const params = [];

    if (search || genre) {
        sql += ' WHERE';
        if (search) {
            sql += ' (title LIKE ? OR author LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (genre) {
            if (search) sql += ' AND';
            sql += ' genre = ?';
            params.push(genre);
        }
    }

    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ books: rows });
    });
});

// Get single book details
router.get('/:id', (req, res) => {
    const sql = 'SELECT * FROM books WHERE id = ?';
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json({ book: row });
    });
});

// Serve book content (HTML)
// This assumes books are stored in ../books/{id}.html or similar
router.get('/:id/content', (req, res) => {
    // In a real scenario, we'd fetch the gutenberg_id to find the file
    const sql = 'SELECT gutenberg_id FROM books WHERE id = ?';
    db.get(sql, [req.params.id], (err, row) => {
        if (err || !row) {
            return res.status(404).json({ error: 'Book not found' });
        }

        // For this demo, we might serve a dummy file if the real one isn't there
        // Or we assume files are named by gutenberg_id.html
        const bookPath = path.join(__dirname, '..', 'books', `${row.gutenberg_id}.html`);

        if (fs.existsSync(bookPath)) {
            res.sendFile(bookPath);
        } else {
            // Fallback for demo purposes if files aren't downloaded yet
            const loremIpsum = "<p>" + "Lorem ipsum dolor sit amet, consectetur adipiscing elit. ".repeat(100) + "</p>";
            const longContent = Array(20).fill(loremIpsum).join("");
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: serif; line-height: 1.6; padding: 2rem; max-width: 800px; margin: 0 auto; }
                        p { margin-bottom: 1rem; }
                    </style>
                </head>
                <body>
                    <h1>${row.title}</h1>
                    <div class="content">${longContent}</div>
                </body>
                </html>
            `);
        }
    });
});

module.exports = router;
