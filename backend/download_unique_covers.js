const axios = require('axios');
const { Jimp } = require('jimp');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.resolve(__dirname, 'readvoyage.db');
const COVERS_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'covers');

// Ensure directory exists
if (!fs.existsSync(COVERS_DIR)) {
    fs.mkdirSync(COVERS_DIR, { recursive: true });
}

const db = new sqlite3.Database(DB_PATH);

function query(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
}

async function downloadAndResize(url, filename) {
    try {
        console.log(`   Downloading: ${url}`);
        const response = await axios({
            url,
            responseType: 'arraybuffer',
            timeout: 10000
        });

        const image = await Jimp.read(Buffer.from(response.data));
        await image.resize({ w: 200, h: 300 }).getBuffer('image/jpeg', { quality: 90 }); // New Jimp API resize check
        // Wait, Jimp 1.x resize API: image.resize({ w, h }) or image.resize(w, h)
        // Let's use the most compatible one
        await image.resize({ w: 200, h: 300 });
        await image.write(path.join(COVERS_DIR, filename));
        return true;
    } catch (error) {
        console.error(`   ❌ Error processing ${url}:`, error.message);
        return false;
    }
}

async function getGutenbergCover(gutenbergId) {
    if (!gutenbergId) return null;
    return `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.cover.medium.jpg`;
}

async function getGoogleBooksCover(title, author) {
    try {
        const queryStr = encodeURIComponent(`${title} ${author}`);
        const url = `https://www.googleapis.com/books/v1/volumes?q=${queryStr}&maxResults=1`;
        const response = await axios.get(url, { timeout: 5000 });
        return response.data.items?.[0]?.volumeInfo?.imageLinks?.thumbnail || null;
    } catch (error) {
        return null;
    }
}

async function getOpenLibraryCover(title, author) {
    try {
        const queryStr = encodeURIComponent(`${title} ${author}`);
        const url = `https://openlibrary.org/search.json?q=${queryStr}&limit=1`;
        const response = await axios.get(url, { timeout: 8000 });
        const coverId = response.data.docs?.[0]?.cover_i;
        if (coverId) {
            return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
        }
        return null;
    } catch (error) {
        return null;
    }
}

const delay = ms => new Promise(res => setTimeout(res, ms));

async function processBooks() {
    try {
        const books = await query("SELECT * FROM books");
        console.log(`Processing ${books.length} books...`);

        for (const book of books) {
            console.log(`\n📖 Book [ID: ${book.id}]: "${book.title}" by ${book.author}`);

            const safeTitle = book.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const filename = `book_${book.id}_${safeTitle}.jpg`;

            let success = false;
            let sources = [];

            // Source 1: Gutenberg
            if (book.gutenberg_id) {
                sources.push({ name: 'Gutenberg', url: await getGutenbergCover(book.gutenberg_id) });
            }

            // Source 2: Google Books
            const googleUrl = await getGoogleBooksCover(book.title, book.author);
            if (googleUrl) sources.push({ name: 'Google Books', url: googleUrl });

            // Source 3: Open Library
            const olUrl = await getOpenLibraryCover(book.title, book.author);
            if (olUrl) sources.push({ name: 'Open Library', url: olUrl });

            for (const source of sources) {
                console.log(`   Trying ${source.name}...`);
                success = await downloadAndResize(source.url, filename);
                if (success) {
                    const dbPath = `/images/covers/${filename}`;
                    await run("UPDATE books SET cover_image = ? WHERE id = ?", [dbPath, book.id]);
                    console.log(`   ✅ Success! Saved as ${filename}`);
                    break;
                }
                await delay(500); // Small delay between failed sources
            }

            if (!success) {
                console.log(`   ❌ Could not find/download cover for ${book.title}`);
            }

            await delay(1000); // Throttle requests to APIs
        }

        console.log("\n✨ Finished processing all books.");
    } catch (error) {
        console.error("Fatal error:", error);
    } finally {
        db.close();
    }
}

processBooks();
