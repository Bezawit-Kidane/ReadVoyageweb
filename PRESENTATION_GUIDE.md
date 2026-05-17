# ReadVoyage - Final Semester Project Presentation Guide

## Project Overview
**ReadVoyage** is a full-stack book tracking and reading application built with modern web technologies. It allows users to discover, read, and track their reading progress for public domain books.

---

## Technology Stack

### Frontend
- **React** - Component-based UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **CSS3** - Responsive styling with mobile-first approach

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **SQLite** - Lightweight relational database
- **bcrypt** - Password hashing
- **JWT** - Token-based authentication

### Architecture
- **Frontend**: React SPA running on `http://localhost:3000`
- **Backend**: Express API running on `http://localhost:5000`
- **Database**: SQLite file-based database (`readvoyage.db`)

---

## Key Features Demonstration

### 1. User Authentication Flow
**Demonstrate the complete registration and login cycle:**

#### Registration (SignUp)
- Navigate to `/signup`
- Show the registration form with validation
- Create a new account
- Explain the flow:
  ```
  User Input → React Form → POST /api/auth/register → 
  bcrypt hashing → SQLite INSERT → Success Response
  ```

#### Login
- Navigate to `/login` (separate page now)
- Login with created credentials
- Explain JWT token generation and storage:
  ```
  Credentials → POST /api/auth/login → 
  bcrypt.compare() → JWT sign → Token stored in localStorage
  ```

**Key Code to Highlight:**

**Frontend (Login.jsx):**
```javascript
const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) navigate('/');
};
```

**Backend (auth.js):**
```javascript
bcrypt.compare(password, user.password_hash, (err, result) => {
    if (result) {
        const token = jwt.sign({ id: user.id, username: user.username }, 
                               SECRET_KEY, { expiresIn: '1h' });
        res.json({ token, user });
    }
});
```

---

### 2. Book Discovery & Search
**Show the Discover page functionality:**

- Browse books by genre
- Search functionality
- Display book cards with covers from Project Gutenberg
- Explain data flow:
  ```
  React Component → useEffect → GET /api/books → 
  SQLite SELECT → JSON Response → State Update → UI Render
  ```

**Key Code (Discover.jsx):**
```javascript
useEffect(() => {
    const fetchBooks = async () => {
        const response = await api.get('/books');
        setBooks(response.data.books);
    };
    fetchBooks();
}, []);
```

---

### 3. Reading Progress Tracking
**Demonstrate the core feature:**

#### Starting a Book
- Click "Start Reading" on any book
- Opens the book reader interface
- Show scroll-based progress tracking

#### Progress Persistence
- Scroll through the book
- Click "Save" button
- Navigate away and return
- Show that progress is restored

**Data Flow:**
```
User Scrolls → Calculate % → Save Button → 
POST /api/progress → SQLite UPSERT → 
Progress stored with user_id + book_id
```

**Key Code (BookReader.jsx):**
```javascript
const handleScroll = () => {
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const progress = Math.round((scrollTop / (scrollHeight - clientHeight)) * 100);
    setReadingProgress(progress);
};

const saveProgress = async () => {
    await updateProgress(book.id, 0, 'reading_now', book.pages, {
        progress_percentage: pct,
        time_spent: timeSpent,
        pages_read: calculatedPages
    });
};
```

**Backend (progress.js):**
```javascript
// UPSERT logic - Insert or Update
const sql = `
    INSERT INTO reading_progress (user_id, book_id, progress_percentage, ...)
    VALUES (?, ?, ?, ...)
    ON CONFLICT(user_id, book_id) DO UPDATE SET
        progress_percentage = excluded.progress_percentage,
        ...
`;
```

---

### 4. User Profile & Statistics
**Show personalized user dashboard:**

- Display reading statistics (books read, currently reading, pages read)
- **Bio editing feature** - Click to edit, save changes
- Show currently reading books with progress bars
- Display completed books

**Key Feature - Bio Update:**
```javascript
// Frontend
const handleBioSave = async () => {
    await api.put(`/auth/profile/${user.id}`, { bio: bioText });
    localStorage.setItem('user', JSON.stringify(updatedUser));
};

// Backend
router.put('/profile/:userId', (req, res) => {
    const sql = 'UPDATE users SET bio = ? WHERE id = ?';
    db.run(sql, [bio, userId], ...);
});
```

---

### 5. Responsive Design
**Demonstrate mobile responsiveness:**

- Resize browser window
- Show hamburger menu appearing on mobile
- Navigate through mobile menu
- Show responsive book grid layout

**CSS Implementation:**
```css
@media (max-width: 768px) {
    .hamburger { display: flex; }
    nav { display: none; }
    nav.nav-open { display: block; }
    nav ul { flex-direction: column; }
}
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    bio TEXT DEFAULT ''
);
```

### Books Table
```sql
CREATE TABLE books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gutenberg_id TEXT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    genre TEXT,
    pages INTEGER,
    cover_image TEXT
);
```

### Reading Progress Table
```sql
CREATE TABLE reading_progress (
    user_id INTEGER NOT NULL,
    book_id INTEGER NOT NULL,
    current_page INTEGER DEFAULT 0,
    status TEXT DEFAULT 'want_to_read',
    progress_percentage FLOAT DEFAULT 0,
    pages_read INTEGER DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    PRIMARY KEY (user_id, book_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);
```

---

## End-to-End Feature Walkthrough

### Example: Adding a Book to Reading List

**Step-by-Step Flow:**

1. **User Action**: Click "Start Reading" on book card
   - Component: `BookCard.jsx`
   - Event: `onClick` handler

2. **Frontend Processing**:
   ```javascript
   const handleStartReading = async () => {
       await updateProgress(book.id, 0, 'reading_now', book.pages);
       navigate(`/read/${book.id}`);
   };
   ```

3. **API Call**:
   ```javascript
   POST http://localhost:5000/api/progress
   Body: { user_id, book_id, status: 'reading_now', progress_percentage: 0 }
   ```

4. **Backend Processing**:
   - Route: `/api/progress` (POST)
   - Database: UPSERT into `reading_progress` table
   - Response: `{ message: 'Progress updated successfully' }`

5. **UI Update**:
   - Navigate to BookReader page
   - Fetch book content
   - Display reading interface
   - Update button state to "Continue Reading"

---

## Technical Highlights

### 1. State Management
- **Context API** for global state (Auth, Books, Theme)
- **useState** for local component state
- **useEffect** for side effects and data fetching

### 2. Authentication Flow
- JWT tokens stored in localStorage
- Axios interceptors add token to all requests
- Protected routes redirect to login if not authenticated

### 3. API Design
- RESTful endpoints
- Consistent JSON responses
- Error handling with appropriate HTTP status codes

### 4. Database Operations
- CRUD operations for all entities
- UPSERT for progress tracking (prevents duplicates)
- Foreign key relationships for data integrity

---

## Project Structure

```
read-voyage/
├── frontend/                 # React Application
│   ├── src/
│   │   ├── components/      # Reusable components (Header, Footer, BookCard)
│   │   ├── pages/           # Route pages (Home, Login, SignUp, Profile, etc.)
│   │   ├── context/         # React Context (Auth, Books, Theme)
│   │   ├── api/             # Axios configuration
│   │   └── styles/          # CSS files
│   └── package.json
│
├── backend/                  # Node.js/Express Server
│   ├── routes/              # API routes (auth, books, progress, reviews)
│   ├── database.js          # SQLite connection & schema
│   ├── server.js            # Express app entry point
│   └── books/               # HTML book content files
│
└── readvoyage.db            # SQLite database file
```

---

## Demonstration Script

### Opening (1 minute)
"ReadVoyage is a full-stack book tracking application that demonstrates modern web development practices using React, Node.js, and SQLite."

### Feature Demo (5-7 minutes)

1. **Authentication** (1 min)
   - Show signup → login flow
   - Explain JWT token mechanism

2. **Book Discovery** (1 min)
   - Browse books
   - Search functionality
   - Genre filtering

3. **Reading Experience** (2 min)
   - Start reading a book
   - Show progress tracking
   - Save and restore progress

4. **User Profile** (1 min)
   - View statistics
   - Edit bio
   - See reading history

5. **Responsive Design** (1 min)
   - Resize window
   - Show mobile menu

### Technical Explanation (3-5 minutes)

1. **Frontend Architecture**
   - React components and hooks
   - State management with Context API
   - Routing with React Router

2. **Backend Architecture**
   - Express.js RESTful API
   - SQLite database operations
   - Authentication with bcrypt and JWT

3. **Data Flow**
   - Request/Response cycle
   - Database queries
   - State updates

### Closing (1 minute)
"This project demonstrates a complete full-stack application with user authentication, data persistence, and a modern, responsive UI."

---

## Questions to Prepare For

### Technical Questions

**Q: Why did you choose SQLite over MongoDB?**
A: SQLite is lightweight, requires no separate server, and is perfect for this project's relational data structure. The relationships between users, books, and progress are well-defined and benefit from SQL's JOIN operations.

**Q: How do you handle authentication?**
A: We use bcrypt for password hashing and JWT for token-based authentication. Tokens are stored in localStorage and sent with each API request via Axios interceptors.

**Q: How is reading progress calculated?**
A: Progress is calculated based on scroll position: `(scrollTop / (scrollHeight - clientHeight)) * 100`. This gives us a percentage that's stored in the database.

**Q: Is the application responsive?**
A: Yes, we implemented mobile-first responsive design with CSS media queries and a hamburger menu for mobile navigation.

**Q: How do you prevent duplicate progress entries?**
A: We use SQLite's `ON CONFLICT` clause with a composite primary key (user_id, book_id) to perform UPSERT operations.

### Feature Questions

**Q: Can users review books?**
A: Yes, we have a reviews system where users can rate and comment on books they've read.

**Q: Where do the books come from?**
A: Books are sourced from Project Gutenberg, a library of free public domain books. We store HTML versions locally.

**Q: Can users track multiple books?**
A: Yes, users can have multiple books in different states: want_to_read, reading_now, and completed.

---

## Key Takeaways

1. **Full-Stack Integration**: Seamless communication between React frontend and Express backend
2. **Data Persistence**: SQLite database for reliable data storage
3. **User Experience**: Responsive design, intuitive UI, progress tracking
4. **Security**: Password hashing, JWT authentication, protected routes
5. **Code Quality**: Component-based architecture, reusable code, clean separation of concerns

---

## How to Run the Project

### Backend
```bash
cd backend
npm install
node server.js
# Server runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3000
```

### Access
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

---

**Remember**: Focus on explaining the **data flow** and **why** your code works, not just showing features. Demonstrate understanding of full-stack architecture and the request-response cycle.
