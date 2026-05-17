const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'readvoyage.db');
const db = new sqlite3.Database(dbPath);

console.log("Updating ALL book covers based on Gutenberg ID...");

db.all("SELECT id, title, gutenberg_id FROM books", [], (err, rows) => {
    if (err) {
        console.error("Error fetching books:", err);
        return;
    }

    const stmt = db.prepare("UPDATE books SET cover_image = ? WHERE id = ?");

    let updatedCount = 0;
    rows.forEach(book => {
        if (book.gutenberg_id) {
            const coverUrl = `https://www.gutenberg.org/cache/epub/${book.gutenberg_id}/pg${book.gutenberg_id}.cover.medium.jpg`;
            stmt.run(coverUrl, book.id, (err) => {
                if (err) console.error(`Failed to update ${book.title}`);
            });
            updatedCount++;
        }
    });

    stmt.finalize(() => {
        console.log(`Update process initiated for ${updatedCount} books.`);
        // Allow some time for async writes
        setTimeout(() => {
            console.log("Closing DB.");
            db.close();
        }, 1000);
    });
});
