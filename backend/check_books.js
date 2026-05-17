const db = require('./database');

console.log('Checking current books in database...\n');

db.all('SELECT id, title, author, cover_image FROM books ORDER BY id', [], (err, rows) => {
    if (err) {
        console.error('Error:', err.message);
        db.close();
        return;
    }

    console.log('Found', rows.length, 'books:\n');
    rows.forEach(book => {
        console.log(`ID: ${book.id}`);
        console.log(`Title: ${book.title}`);
        console.log(`Author: ${book.author}`);
        console.log(`Cover: ${book.cover_image}`);
        console.log('---');
    });

    db.close();
});
