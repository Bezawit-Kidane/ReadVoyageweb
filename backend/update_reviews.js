const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'readvoyage.db');
const db = new sqlite3.Database(dbPath);

const testimonials = [
    {
        username: "Abebe Bikila",
        comment: "ReadVoyage has completely transformed how I organize my library. The interface is stunning!",
        rating: 5
    },
    {
        username: "Tigist Mamo",
        comment: "A masterpiece of a platform for classic literature lovers. The progress tracking is seamless.",
        rating: 5
    },
    {
        username: "Kebede Tadesse",
        comment: "Finally, a place where I can keep track of all my public domain favorites in one beautiful app.",
        rating: 4
    },
    {
        username: "Almaz Gidey",
        comment: "I love the clean design and how easy it is to find classic Ethiopian literature alongside global classics.",
        rating: 5
    }
];

db.serialize(() => {
    // Delete existing reviews to start fresh for this request
    db.run("DELETE FROM reviews");

    // Check if the users exist, if not create them
    const insertUser = db.prepare("INSERT OR IGNORE INTO users (username, email, password_hash) VALUES (?, ?, ?)");
    testimonials.forEach(t => {
        insertUser.run(t.username, `${t.username.toLowerCase().replace(' ', '.')}@example.com`, 'hashed_password');
    });
    insertUser.finalize();

    // Insert reviews
    db.all("SELECT id, username FROM users", [], (err, rows) => {
        if (err) return console.error(err);

        const userMap = {};
        rows.forEach(row => { userMap[row.username] = row.id; });

        const stmt = db.prepare("INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)");
        testimonials.forEach(t => {
            const userId = userMap[t.username];
            if (userId) {
                // Assign reviews to book_id 1 for simplicity in demonstration
                stmt.run(userId, 1, t.rating, t.comment);
            }
        });
        stmt.finalize();
        console.log("Database updated with literary character testimonials.");
        db.close();
    });
});
