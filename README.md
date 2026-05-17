# ReadVoyage - Book Tracking & Reading Application

A full-stack web application for discovering, reading, and tracking public domain books. Built with React, Node.js, Express, and SQLite.

![Tech Stack](https://img.shields.io/badge/React-19.2.3-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![SQLite](https://img.shields.io/badge/Database-SQLite-lightgrey)

## 🚀 Features

- **User Authentication**: Secure signup and login with JWT tokens and bcrypt password hashing
- **Book Discovery**: Browse and search through a curated collection of public domain books
- **Reading Interface**: Clean, distraction-free reading experience with HTML book content
- **Progress Tracking**: Automatic scroll-based progress tracking with save/restore functionality
- **User Profile**: Personalized dashboard with reading statistics and editable bio
- **Responsive Design**: Mobile-friendly interface with hamburger menu navigation
- **Dark/Light Theme**: Toggle between themes for comfortable reading
- **Reviews & Ratings**: Rate and review books you've read

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## 🛠️ Installation & Setup

### 1. Clone or Download the Project

```bash
cd "d:\kiya\new\read voyage"
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## ▶️ Running the Application

### Option 1: Run Manually (Recommended)

**Terminal 1 - Start Backend Server:**
```bash
cd backend
node server.js
```
Backend will run on: `http://localhost:5000`

**Terminal 2 - Start Frontend Server:**
```bash
cd frontend
npm start
```
Frontend will run on: `http://localhost:3000`

### Option 2: Using PowerShell Script

```powershell
# Create a script file: start-app.ps1
# Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; node server.js"
# Frontend  
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm start"
```

## 🌐 Access the Application

Once both servers are running:

- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **API Health Check**: http://localhost:5000

## 📁 Project Structure

```
read-voyage/
├── frontend/                    # React Application
│   ├── public/                  # Static files
│   ├── src/
│   │   ├── api/                # API configuration (Axios)
│   │   ├── components/         # Reusable components
│   │   │   ├── Header.jsx      # Navigation header with hamburger menu
│   │   │   ├── Footer.jsx      # Footer component
│   │   │   ├── BookCard.jsx    # Book display card
│   │   │   └── ReviewComponent.jsx
│   │   ├── context/            # React Context providers
│   │   │   ├── AuthContext.jsx # Authentication state
│   │   │   ├── BookContext.jsx # Books & progress state
│   │   │   └── ThemeContext.jsx # Theme state
│   │   ├── pages/              # Route pages
│   │   │   ├── Home.jsx        # Landing page
│   │   │   ├── Login.jsx       # Login page (separate)
│   │   │   ├── SignUp.jsx      # Signup page (separate)
│   │   │   ├── Discover.jsx    # Book discovery
│   │   │   ├── Profile.jsx     # User profile with bio editing
│   │   │   ├── BookDetails.jsx # Book information
│   │   │   └── BookReader.jsx  # Reading interface
│   │   ├── styles/             # CSS files
│   │   │   └── App.css         # Main styles with responsive design
│   │   ├── App.js              # Main app component
│   │   └── index.js            # Entry point
│   └── package.json
│
├── backend/                     # Node.js/Express Server
│   ├── routes/                 # API routes
│   │   ├── auth.js            # Authentication endpoints
│   │   ├── books.js           # Book endpoints
│   │   ├── progress.js        # Reading progress endpoints
│   │   └── reviews.js         # Review endpoints
│   ├── books/                 # HTML book content files
│   ├── database.js            # SQLite setup & schema
│   ├── server.js              # Express server entry point
│   ├── readvoyage.db          # SQLite database (auto-created)
│   └── package.json
│
├── PRESENTATION_GUIDE.md       # Comprehensive presentation guide
└── README.md                   # This file
```

## 🗄️ Database Schema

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
    last_read TIMESTAMP,
    PRIMARY KEY (user_id, book_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);
```

## 🔑 Key Features Explained

### 1. Authentication
- **Signup**: New users create accounts with username, email, and password
- **Password Security**: Passwords are hashed using bcrypt before storage
- **JWT Tokens**: Secure token-based authentication for API requests
- **Auto-login**: Tokens stored in localStorage for persistent sessions

### 2. Reading Progress Tracking
- **Scroll-based**: Progress calculated from scroll position in the reader
- **Auto-save**: Progress saved to database with user and book association
- **Restore**: Previous reading position restored when reopening a book
- **Page Count**: Tracks actual pages read (new feature)

### 3. Responsive Design
- **Mobile-first**: Optimized for all screen sizes
- **Hamburger Menu**: Collapsible navigation on mobile devices
- **Flexible Layouts**: Grid and flexbox for adaptive content

### 4. User Profile
- **Editable Bio**: Click to edit, save changes to database
- **Reading Stats**: Books read, currently reading, pages read
- **Progress Visualization**: Progress bars for ongoing books

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/auth/profile/:userId` - Get user profile
- `PUT /api/auth/profile/:userId` - Update user profile (bio)

### Books
- `GET /api/books` - Get all books (with optional search/filter)
- `GET /api/books/:id` - Get single book details
- `GET /api/books/:id/content` - Get book HTML content

### Progress
- `GET /api/progress/:userId` - Get user's reading progress
- `POST /api/progress` - Update/create reading progress

### Reviews
- `GET /api/reviews/:bookId` - Get reviews for a book
- `POST /api/reviews` - Create a new review

## 🎨 Technologies Used

### Frontend
- **React 19.2.3** - UI library
- **React Router DOM 7.12.0** - Client-side routing
- **Axios 1.13.2** - HTTP client
- **CSS3** - Styling with responsive design

### Backend
- **Node.js** - JavaScript runtime
- **Express 5.2.1** - Web framework
- **SQLite3 5.1.7** - Database
- **bcrypt 6.0.0** - Password hashing
- **jsonwebtoken 9.0.3** - JWT authentication
- **cors 2.8.5** - Cross-origin resource sharing

## 📝 Usage Guide

### Creating an Account
1. Navigate to http://localhost:3000
2. Click "Sign Up" in the header
3. Fill in username, email, and password
4. Click "Create Account"
5. You'll be redirected to login page

### Logging In
1. Click "Login" in the header
2. Enter your email and password
3. Click "Sign In"
4. You'll be redirected to the home page

### Reading a Book
1. Go to "Discover" page
2. Browse or search for books
3. Click "Start Reading" on any book
4. Scroll to read, progress is tracked automatically
5. Click "Save" to save your progress
6. Return anytime to continue from where you left off

### Managing Profile
1. Click "Profile" in the header
2. View your reading statistics
3. Click on your bio to edit it
4. Save changes
5. See your currently reading and completed books

## 🐛 Troubleshooting

### Port Already in Use
If you get an error that port 3000 or 5000 is already in use:

**Windows:**
```powershell
# Find process using port
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Database Issues
If you encounter database errors, delete `backend/readvoyage.db` and restart the backend server. It will recreate the database with seed data.

### CORS Errors
Ensure the backend is running on port 5000 and frontend on port 3000. The CORS middleware is configured for this setup.

## 📚 Book Content Source

Books are sourced from [Project Gutenberg](https://www.gutenberg.org/), a library of over 70,000 free public domain books. The application stores HTML versions locally in the `backend/books/` directory.

## 🎯 Future Enhancements

- PDF book support (currently uses HTML)
- Social features (follow users, share reading lists)
- Reading goals and challenges
- Book recommendations based on reading history
- Export reading statistics
- Bookmarking specific passages
- Notes and highlights

## 👨‍💻 Development

### Adding New Books
Books can be added to the database by inserting into the `books` table and placing the HTML content in `backend/books/{gutenberg_id}.html`.

### Modifying Styles
All styles are in `frontend/src/styles/App.css`. The application uses CSS variables for theming.

### Adding API Endpoints
Create new routes in `backend/routes/` and register them in `backend/server.js`.

## 📄 License

This is a student project for educational purposes. Books are from Project Gutenberg and are in the public domain.

## 🙏 Acknowledgments

- Project Gutenberg for providing free public domain books
- React team for the excellent framework
- Express.js community for the robust backend framework

## 📞 Support

For issues or questions about this project, please refer to the `PRESENTATION_GUIDE.md` for detailed technical explanations.

---

**Built with ❤️ as a Final Semester Project**

**Tech Stack**: React • Node.js • Express • SQLite • JWT • bcrypt
