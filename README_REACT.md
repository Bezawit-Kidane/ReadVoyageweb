# ReadVoyage - React Conversion

This project has been converted to a full-stack React application with a Node.js/Express backend and SQLite database.

## Project Structure

- `frontend/`: React application (created with Create React App)
- `backend/`: Node.js Express API
- `start_app.bat`: Script to start both servers (Backend: 3000, Frontend: 3001)

## Features Implemented

1.  **Authentication**: Register and Login using JWT.
2.  **Book Discovery**: Browse and search public domain books.
3.  **Reading Progress**: Track books (Want to Read, Reading, Completed).
4.  **Profile**: View reading stats and rank.
5.  **Reader**: Read books (simulated with HTML content).

## How to Run

1.  Double-click `start_app.bat`.
    *   This will install backend dependencies (first time only).
    *   Start the Backend server on `http://localhost:3000`.
    *   Start the Frontend server on `http://localhost:3001`.

## Manual Setup

**Backend:**
```bash
cd backend
npm install
node server.js
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

## Database

The SQLite database (`readvoyage.db`) is automatically created in the `backend/` directory upon first run. It includes seeded book data.
