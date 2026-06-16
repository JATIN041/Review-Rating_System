# Review & Rate - MERN Application

A full-stack, responsive **Review & Rate** web application built using the MERN stack (MongoDB, Express.js, React, Node.js) with Tailwind CSS. This application allows users to discover companies, filter/sort through them, post detailed reviews, and interact with other reviews.

---

## 🚀 Key Features

* **User Authentication**: Secure sign-up and login utilizing JSON Web Tokens (JWT) and `bcryptjs` password hashing.
* **Auto Avatar Generation**: Generates cool initials and illustration-based avatars automatically on sign-up (via Dicebear) and company creation (via UI Avatars).
* **Company Profiles**: Add company profiles containing names, addresses, descriptions, and uploaded logos.
* **Advanced Filtering & Sorting**: Find companies by real-time name searches, filter by location (represented cities), and sort by Name, average rating, founded date, or age.
* **Interactive Reviews**: Authenticated users can leave one review per company. Users can also like and share reviews.
* **Database Seeding**: Automatically seeds initial sample companies, users, and reviews on first boot if the database is empty.
* **Clean Architecture**: Structured using the **Model-View-Controller (MVC)** design pattern on the backend, separating routes, database models, and controllers.

---

## 🛠️ Tech Stack

### Backend
* **Node.js** & **Express.js** — HTTP Web Server & REST API
* **MongoDB** & **Mongoose** — Document-oriented database and ODM
* **Multer** — Middleware for handling file uploads (company logos)
* **JWT** & **Bcryptjs** — Authentication and cryptography

### Frontend
* **React** (built with **Vite**) — High-performance frontend framework
* **Tailwind CSS** — Utility-first styling
* **Lucide React** — Premium modern icon pack
* **React Select** — Rich custom dropdown selects

---

## 📁 Repository Structure

```
MERN_PROJECT/
├── client/                      # Frontend Application (Vite + React)
│   ├── public/                  # Public assets
│   ├── src/                     # Source code (Components, Hooks, Pages, Context)
│   ├── .env.example             # Template for client environment variables
│   └── package.json             # Frontend dependencies and scripts
│
├── server/                      # Backend Server (Node + Express)
│   ├── config/                  # Database connectivity
│   ├── controllers/             # MVC Controllers containing backend business logic
│   ├── middleware/              # Auth guard middlewares
│   ├── models/                  # Mongoose Schemas (User, Company, Review)
│   ├── routes/                  # Express route declarations
│   ├── uploads/                 # Local directory for uploaded company logos
│   ├── .env.example             # Template for server environment variables
│   └── package.json             # Backend dependencies and scripts
│
└── README.md                    # This document
```

---

## ⚙️ Setup and Installation

### 1. Prerequisites
Ensure you have the following installed locally:
* **Node.js** (v16.x or higher recommended)
* **npm** (comes bundled with Node.js)
* **MongoDB Community Server** (running locally on port `27017`) or a **MongoDB Atlas URI**

---

### 2. Backend Setup
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   * Duplicate `.env.example` to `.env` inside the `server` folder.
   * Edit `.env` to specify your configurations:
     ```env
     PORT=5000
     MONGO_URI=mongodb://127.0.0.1:27017/review_rate_db
     JWT_SECRET=your_secure_jwt_secret_key_here
     ```
4. Start the backend server:
   * **Development Mode** (with live-reload via `nodemon`):
     ```bash
     npm run dev
     ```
   * **Production/Standard Mode**:
     ```bash
     npm start
     ```
   * *The server will print logs to the terminal, connect to MongoDB, and automatically seed initial sample data if the collections are empty.*

---

### 3. Frontend Setup
1. Open a new terminal window and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   * Duplicate `.env.example` to `.env` inside the `client` folder.
   * Edit `.env` to configure Vite environment variables:
     ```env
     VITE_API_URL=http://localhost:5000/api
     VITE_SERVER_URL=http://localhost:5000
     ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

---

## 🔑 Test Credentials (Pre-seeded)

If you launch with an empty database, the auto-seeding system creates the following user accounts for immediate testing:

### Tester User 1
* **Email:** `jorgue@example.com`
* **Password:** `password123`

### Tester User 2
* **Email:** `jenny@example.com`
* **Password:** `password123`

*You can also create custom accounts at any time using the "Sign Up" registration flows on the frontend.*
