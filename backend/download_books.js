const https = require('https');
const fs = require('fs');
const path = require('path');
const db = require('./database');

const booksDir = path.join(__dirname, 'books');
if (!fs.existsSync(booksDir)) {
    fs.mkdirSync(booksDir);
}

const booksToDownload = [
    { title: "Pride and Prejudice", id: "1342" },
    { title: "Frankenstein", id: "84" },
    { title: "Adventures of Sherlock Holmes", id: "1661" },
    { title: "Dracula", id: "345" },
    { title: "Alice's Adventures in Wonderland", id: "11" },
    { title: "The Time Machine", id: "35" },
    { title: "The War of the Worlds", id: "36" },
    { title: "Treasure Island", id: "120" },
    { title: "The Picture of Dorian Gray", id: "174" },
    { title: "The Autobiography of Benjamin Franklin", id: "20203" },
    { title: "Jane Eyre", id: "1260" },
    { title: "The Great Gatsby", id: "64317" },
    { title: "Moby Dick", id: "2701" },
    { title: "Peter Pan", id: "16" },
    { title: "The Prince", id: "1232" },
    { title: "The Yellow Wallpaper", id: "1952" },
    { title: "A Christmas Carol", id: "46" },
    { title: "A Doll's House", id: "2542" },
    { title: "Metamorphosis", id: "5200" },
    { title: "The Importance of Being Earnest", id: "844" },
    { title: "Ulysses", id: "4300" },
    { title: "The Odyssey", id: "1727" },
    { title: "Grimms' Fairy Tales", id: "2591" },
    { title: "The Prophet", id: "58585" },
    { title: "Beyond Good and Evil", id: "4363" },
    { title: "The Republic", id: "1497" },
    { title: "Heart of Darkness", id: "526" },
    { title: "Wuthering Heights", id: "768" },
    { title: "The Brothers Karamazov", id: "28054" },
    { title: "Anna Karenina", id: "1399" },
    { title: "Don Quixote", id: "996" },
    { title: "Oliver Twist", id: "730" },
    { title: "Gulliver's Travels", id: "829" },
    { title: "The Count of Monte Cristo", id: "1184" }
];

const downloadBook = (book) => {
    // Gutenberg often hosts files at https://www.gutenberg.org/files/<id>/<id>-h/<id>-h.htm
    // Or simplified txt: https://www.gutenberg.org/cache/epub/<id>/pg<id>.txt
    // We will try to fetch the HTML content. A reliable mirror or direct link is needed.
    // For reliability in this script, we'll use the gutenberg.org/cache/epub/ID/pgID-images.html if available, or just txt and wrap it.
    // Actually, widespread mirror: https://www.gutenberg.org/cache/epub/${book.id}/pg${book.id}-images.html

    const url = `https://www.gutenberg.org/cache/epub/${book.id}/pg${book.id}-images.html`;
    const filePath = path.join(booksDir, `${book.id}.html`);

    console.log(`Downloading ${book.title} (${book.id})...`);

    https.get(url, (res) => {
        if (res.statusCode !== 200) {
            console.error(`Failed to download ${book.title}: Status Code ${res.statusCode}`);
            // Fallback to text if HTML fails
            const txtUrl = `https://www.gutenberg.org/cache/epub/${book.id}/pg${book.id}.txt`;
            https.get(txtUrl, (txtRes) => {
                if (txtRes.statusCode === 200) {
                    let txtData = '';
                    txtRes.on('data', chunk => txtData += chunk);
                    txtRes.on('end', () => {
                        // Wrap text in HTML
                        const htmlContent = `<html><body><pre>${txtData}</pre></body></html>`;
                        fs.writeFileSync(filePath, htmlContent);
                        console.log(`Saved ${book.title} (Text version wrapped)`);
                        updateDb(book);
                    });
                }
            });
            return;
        }

        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            fs.writeFileSync(filePath, data);
            console.log(`Saved ${book.title}`);
            updateDb(book);
        });

    }).on('error', (err) => {
        console.error(`Error downloading ${book.title}: ${err.message}`);
    });
};

const updateDb = (book) => {
    // Check if book exists, if not insert
    db.get("SELECT id FROM books WHERE gutenberg_id = ?", [book.id], (err, row) => {
        if (!row) {
            const stmt = db.prepare("INSERT INTO books (title, author, genre, gutenberg_id, pages) VALUES (?, ?, ?, ?, ?)");
            // Dummy data for author/genre if not known, but we can try to guess or hardcode for the main ones
            let author = "Unknown";
            let genre = "Fiction";
            // Very basic mapping
            if (book.title.includes("Austen")) author = "Jane Austen";
            else if (book.title.includes("Shelley")) author = 'Mary Shelley';
            // ... We'll stick to generic for the bulk insert or let the existing seed handle duplicates

            // Actually, best to just ensure the gutenberg_id is set for the ones we downloaded
            stmt.run(book.title, "Public Domain Author", "Classic", book.id, 300); // 300 pages estimate
            stmt.finalize();
        }
    });
};

booksToDownload.forEach((book, index) => {
    setTimeout(() => {
        downloadBook(book);
    }, index * 1000); // Stagger downloads
});
