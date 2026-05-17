const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, 'readvoyage.db');
const db = new sqlite3.Database(dbPath);

const ethUsers = [
    { username: "Abebe_B", email: "abebe@example.com" },
    { username: "Tigist_M", email: "tigist@example.com" },
    { username: "Kebede_T", email: "kebede@example.com" },
    { username: "Almaz_G", email: "almaz@example.com" },
    { username: "Dawit_L", email: "dawit@example.com" }
];

const reviews = [
    { user: "Abebe_B", book: "Pride and Prejudice", rating: 5, comment: "A timeless classic! The social commentary is as relevant in Addis as it is in London." },
    { user: "Tigist_M", book: "The Great Gatsby", rating: 4, comment: "Beautifully written. The longing for the past is something we can all relate to." },
    { user: "Kebede_T", book: "Sherlock Holmes", rating: 5, comment: "Simply brilliant. Holmes' deduction skills never cease to amaze me." },
    { user: "Almaz_G", book: "The Time Machine", rating: 4, comment: "A fascinating look at the future. Wells was truly ahead of his time." },
    { user: "Dawit_L", book: "Dracula", rating: 5, comment: "Chilling and atmospheric. A perfect read for a rainy night in Bole." },
    { user: "Abebe_B", book: "Frankenstein", rating: 4, comment: "Deeply philosophical. Who is the real monster?" },
    { user: "Tigist_M", book: "Jane Eyre", rating: 5, comment: "Jane's resilience is inspiring. Loved every page." }
];

console.log("Seeding Ethiopian reviews...");

db.serialize(() => {
    // 1. Insert Users
    const userStmt = db.prepare("INSERT OR IGNORE INTO users (username, email, password_hash) VALUES (?, ?, ?)");
    const hash = bcrypt.hashSync("password123", 10);

    ethUsers.forEach(u => {
        userStmt.run(u.username, u.email, hash);
    });
    userStmt.finalize();

    // 2. Insert Reviews (need to fetch IDs first)
    setTimeout(() => {
        db.all("SELECT id, username FROM users WHERE username IN (?,?,?,?,?)",
            ethUsers.map(u => u.username),
            (err, userRows) => {
                if (err) { console.error(err); return; }

                db.all("SELECT id, title FROM books", [], (err, bookRows) => {
                    if (err) { console.error(err); return; }

                    const reviewStmt = db.prepare("INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)");

                    reviews.forEach(r => {
                        const uId = userRows.find(u => u.username === r.user)?.id;
                        const bId = bookRows.find(b => b.title.includes(r.book))?.id; // loose match or exact? Using includes for safety against subtle title diffs

                        if (uId && bId) {
                            reviewStmt.run(uId, bId, r.rating, r.comment);
                            console.log(`Added review by ${r.user} for ${r.book}`);
                        }
                    });

                    reviewStmt.finalize(() => {
                        console.log("Seeding complete.");
                        db.close();
                    });
                });
            }
        );
    }, 1000); // Small delay to ensure users are committed
});
