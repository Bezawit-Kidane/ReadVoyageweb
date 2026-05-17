const db = require('./database');

console.log('Updating book covers with actual images...\n');

// Using reliable image URLs from Wikimedia Commons and other sources
const bookCovers = [
    {
        title: "Pride and Prejudice",
        cover: "https://covers.openlibrary.org/b/id/8235657-L.jpg"
    },
    {
        title: "Frankenstein",
        cover: "https://covers.openlibrary.org/b/id/8235847-L.jpg"
    },
    {
        title: "Alice's Adventures in Wonderland",
        cover: "https://covers.openlibrary.org/b/id/8231396-L.jpg"
    },
    {
        title: "Sherlock Holmes",
        cover: "https://covers.openlibrary.org/b/id/8236184-L.jpg"
    },
    {
        title: "Dracula",
        cover: "https://covers.openlibrary.org/b/id/8235841-L.jpg"
    },
    {
        title: "The Time Machine",
        cover: "https://covers.openlibrary.org/b/id/8235853-L.jpg"
    },
    {
        title: "Treasure Island",
        cover: "https://covers.openlibrary.org/b/id/8235850-L.jpg"
    },
    {
        title: "Jane Eyre",
        cover: "https://covers.openlibrary.org/b/id/8235844-L.jpg"
    },
    {
        title: "The Great Gatsby",
        cover: "https://covers.openlibrary.org/b/id/7895134-L.jpg"
    },
    {
        title: "Moby Dick",
        cover: "https://covers.openlibrary.org/b/id/8235846-L.jpg"
    },
    {
        title: "War of the Worlds",
        cover: "https://covers.openlibrary.org/b/id/8235854-L.jpg"
    },
    {
        title: "Ulysses",
        cover: "https://covers.openlibrary.org/b/id/8235852-L.jpg"
    },
    {
        title: "The Prophet",
        cover: "https://covers.openlibrary.org/b/id/8235848-L.jpg"
    },
    {
        title: "The Odyssey",
        cover: "https://covers.openlibrary.org/b/id/8235847-L.jpg"
    },
    {
        title: "Grimms' Fairy Tales",
        cover: "https://covers.openlibrary.org/b/id/8235842-L.jpg"
    },
    {
        title: "Beyond Good and Evil",
        cover: "https://covers.openlibrary.org/b/id/8235839-L.jpg"
    }
];

let completed = 0;
const total = bookCovers.length;

bookCovers.forEach((book) => {
    db.run(
        'UPDATE books SET cover_image = ? WHERE title LIKE ?',
        [book.cover, `%${book.title}%`],
        function (err) {
            if (err) {
                console.error(`❌ Error updating ${book.title}:`, err.message);
            } else if (this.changes > 0) {
                console.log(`✓ Updated ${book.title}`);
            } else {
                console.log(`⚠ No match found for ${book.title}`);
            }
            completed++;
            if (completed === total) {
                console.log(`\n✅ Finished! Updated ${completed} book covers.`);
                console.log('Please refresh your browser to see the changes.');
                db.close();
            }
        }
    );
});
