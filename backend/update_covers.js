const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'readvoyage.db');
const db = new sqlite3.Database(dbPath);

const updates = [
    { title: "Pride and Prejudice", cover: "https://www.gutenberg.org/cache/epub/1342/pg1342.cover.medium.jpg" },
    { title: "Frankenstein", cover: "https://www.gutenberg.org/cache/epub/84/pg84.cover.medium.jpg" },
    { title: "Alice's Adventures in Wonderland", cover: "https://www.gutenberg.org/cache/epub/11/pg11.cover.medium.jpg" },
    { title: "Sherlock Holmes", cover: "https://www.gutenberg.org/cache/epub/1661/pg1661.cover.medium.jpg" },
    { title: "Dracula", cover: "https://www.gutenberg.org/cache/epub/345/pg345.cover.medium.jpg" },
    { title: "The Time Machine", cover: "https://www.gutenberg.org/cache/epub/35/pg35.cover.medium.jpg" },
    { title: "Treasure Island", cover: "https://www.gutenberg.org/cache/epub/120/pg120.cover.medium.jpg" },
    { title: "Jane Eyre", cover: "https://www.gutenberg.org/cache/epub/1260/pg1260.cover.medium.jpg" },
    { title: "The Great Gatsby", cover: "https://www.gutenberg.org/cache/epub/64317/pg64317.cover.medium.jpg" },
    { title: "Moby Dick", cover: "https://www.gutenberg.org/cache/epub/2701/pg2701.cover.medium.jpg" },
    { title: "War of the Worlds", cover: "https://www.gutenberg.org/cache/epub/36/pg36.cover.medium.jpg" }
];

console.log("Updating book covers...");

db.serialize(() => {
    const stmt = db.prepare("UPDATE books SET cover_image = ? WHERE title = ?");
    updates.forEach(book => {
        stmt.run(book.cover, book.title, function (err) {
            if (err) console.error(`Error updating ${book.title}:`, err);
            else console.log(`Updated ${book.title}: ${this.changes} rows affected`);
        });
    });
    stmt.finalize(() => {
        console.log("Update complete.");
        db.close();
    });
});
