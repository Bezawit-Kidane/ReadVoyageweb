const db = require('./database');

console.log('Updating book covers...');

const bookCovers = [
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
    { title: "War of the Worlds", cover: "https://www.gutenberg.org/cache/epub/36/pg36.cover.medium.jpg" },
    { title: "Ulysses", cover: "https://www.gutenberg.org/cache/epub/4300/pg4300.cover.medium.jpg" },
    { title: "The Prophet", cover: "https://www.gutenberg.org/cache/epub/58585/pg58585.cover.medium.jpg" },
    { title: "The Odyssey", cover: "https://www.gutenberg.org/cache/epub/1727/pg1727.cover.medium.jpg" },
    { title: "Grimms' Fairy Tales", cover: "https://www.gutenberg.org/cache/epub/2591/pg2591.cover.medium.jpg" },
    { title: "Beyond Good and Evil", cover: "https://www.gutenberg.org/cache/epub/4363/pg4363.cover.medium.jpg" }
];

let completed = 0;
bookCovers.forEach((book, index) => {
    db.run(
        'UPDATE books SET cover_image = ? WHERE title = ?',
        [book.cover, book.title],
        function (err) {
            if (err) {
                console.error(`Error updating ${book.title}:`, err.message);
            } else {
                console.log(`✓ Updated ${book.title} (${this.changes} rows)`);
            }
            completed++;
            if (completed === bookCovers.length) {
                console.log('\n✅ All book covers updated!');
                db.close();
            }
        }
    );
});
