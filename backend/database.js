const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'readvoyage.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            bio TEXT DEFAULT ''
        )`);

        // Add bio column if it doesn't exist
        db.run(`ALTER TABLE users ADD COLUMN bio TEXT DEFAULT ''`, (err) => { });

        // Books table
        db.run(`CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            gutenberg_id TEXT,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            genre TEXT,
            pages INTEGER,
            public_domain BOOLEAN DEFAULT 1,
            cover_image TEXT
        )`);

        // Reading progress tracking
        db.run(`CREATE TABLE IF NOT EXISTS reading_progress (
            user_id INTEGER NOT NULL,
            book_id INTEGER NOT NULL,
            current_page INTEGER DEFAULT 0,
            status TEXT DEFAULT 'want_to_read',
            progress_percentage FLOAT DEFAULT 0,
            last_read TIMESTAMP,
            current_chapter INTEGER DEFAULT 0,
            bookmarks TEXT,
            time_spent INTEGER DEFAULT 0,
            PRIMARY KEY (user_id, book_id),
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (book_id) REFERENCES books(id)
        )`);

        // Update existing table if needed (simple migration for dev)
        db.run(`ALTER TABLE reading_progress ADD COLUMN current_chapter INTEGER DEFAULT 0`, (err) => { });
        db.run(`ALTER TABLE reading_progress ADD COLUMN bookmarks TEXT`, (err) => { });
        db.run(`ALTER TABLE reading_progress ADD COLUMN time_spent INTEGER DEFAULT 0`, (err) => { });
        db.run(`ALTER TABLE reading_progress ADD COLUMN pages_read INTEGER DEFAULT 0`, (err) => { });


        // Reviews table (added based on requirements)
        db.run(`CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            book_id INTEGER NOT NULL,
            rating INTEGER,
            comment TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (book_id) REFERENCES books(id)
        )`);

        console.log('Database tables initialized.');

        // Seed initial books if empty
        db.get("SELECT count(*) as count FROM books", [], (err, row) => {
            if (err) return console.error(err.message);
            if (row.count === 0) {
                console.log('Seeding initial books...');
                const seedBooks = [
                    { title: "Pride and Prejudice", author: "Jane Austen", genre: "Romance", gutenberg_id: "1342", cover_image: "https://www.gutenberg.org/cache/epub/1342/pg1342.cover.medium.jpg" },
                    { title: "Frankenstein", author: "Mary Shelley", genre: "Sci-Fi", gutenberg_id: "84", cover_image: "https://www.gutenberg.org/cache/epub/84/pg84.cover.medium.jpg" },
                    { title: "Alice's Adventures in Wonderland", author: "Lewis Carroll", genre: "Fantasy", gutenberg_id: "11", cover_image: "https://www.gutenberg.org/cache/epub/11/pg11.cover.medium.jpg" },
                    { title: "Sherlock Holmes", author: "Arthur Conan Doyle", genre: "Mystery", gutenberg_id: "1661", cover_image: "https://www.gutenberg.org/cache/epub/1661/pg1661.cover.medium.jpg" },
                    { title: "Dracula", author: "Bram Stoker", genre: "Horror", gutenberg_id: "345", cover_image: "https://www.gutenberg.org/cache/epub/345/pg345.cover.medium.jpg" },
                    { title: "The Time Machine", author: "H.G. Wells", genre: "Sci-Fi", gutenberg_id: "35", cover_image: "https://www.gutenberg.org/cache/epub/35/pg35.cover.medium.jpg" },
                    { title: "Treasure Island", author: "Robert Louis Stevenson", genre: "Adventure", gutenberg_id: "120", cover_image: "https://www.gutenberg.org/cache/epub/120/pg120.cover.medium.jpg" },
                    { title: "Jane Eyre", author: "Charlotte Bronte", genre: "Romance", gutenberg_id: "1260", cover_image: "https://www.gutenberg.org/cache/epub/1260/pg1260.cover.medium.jpg" },
                    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction", gutenberg_id: "64317", cover_image: "https://www.gutenberg.org/cache/epub/64317/pg64317.cover.medium.jpg" },
                    { title: "Moby Dick", author: "Herman Melville", genre: "Adventure", gutenberg_id: "2701", cover_image: "https://www.gutenberg.org/cache/epub/2701/pg2701.cover.medium.jpg" },
                    { title: "War of the Worlds", author: "H.G. Wells", genre: "Sci-Fi", gutenberg_id: "36", cover_image: "https://www.gutenberg.org/cache/epub/36/pg36.cover.medium.jpg" }
                ];

                const insert = db.prepare("INSERT INTO books (title, author, genre, gutenberg_id, cover_image) VALUES (?, ?, ?, ?, ?)");
                seedBooks.forEach((book) => {
                    insert.run(book.title, book.author, book.genre, book.gutenberg_id, book.cover_image);
                });
                insert.finalize();
                console.log('Seeding complete.');
            }
        });
    });
}

module.exports = db;
