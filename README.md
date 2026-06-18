# 📚 Digital Library

A full-stack digital library management system built with Node.js, Express, MySQL, and vanilla JavaScript. Users can browse, search, and borrow books online, while admins can manage the book catalog through a dedicated admin panel.

## Features

- **User Authentication** — Register, login, and secure JWT-based sessions
- **Forgot Password** — Security question-based password recovery
- **Book Catalog** — Browse and search books by title, author, or category
- **Borrowing System** — Borrow and return books with due date tracking
- **User Dashboard** — View personal borrowing history and status
- **Admin Panel** — Add, edit, and delete books (with cover images and file uploads)
- **Role-Based Access** — Separate permissions for regular users and admins

## Tech Stack

**Frontend:** HTML, CSS, JavaScript (vanilla)
**Backend:** Node.js, Express.js
**Database:** MySQL
**Authentication:** JWT (jsonwebtoken), bcryptjs
**File Uploads:** Multer

## Project Structure

```
digital-library/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── forgot-password.html
│   ├── dashboard.html
│   ├── books.html
│   ├── admin.html
│   ├── css/style.css
│   └── js/
│       ├── auth.js
│       ├── books.js
│       ├── admin.js
│       ├── forgot-password.js
│       └── main.js
│
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js
│       ├── books.js
│       └── borrow.js
│
├── uploads/
└── package.json
```

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/EMMANUEL-STER/digital-library.git
cd digital-library
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up the database

Run the following SQL in your MySQL client:

```sql
CREATE DATABASE digital_library;
USE digital_library;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','user') DEFAULT 'user',
  security_question VARCHAR(255),
  security_answer VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  author VARCHAR(150) NOT NULL,
  category VARCHAR(100),
  description TEXT,
  cover_image VARCHAR(255),
  file_path VARCHAR(255),
  total_copies INT DEFAULT 1,
  available_copies INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE borrow_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  borrow_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  due_date DATE,
  return_date TIMESTAMP NULL,
  status ENUM('borrowed','returned','overdue') DEFAULT 'borrowed',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);
```

### 4. Configure environment variables

Create a `.env` file inside the `backend/` folder:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=digital_library
JWT_SECRET=your_random_secret_key
PORT=5000
```

### 5. Run the server
```bash
npm start
```

### 6. Open in browser
```
http://localhost:5000
```

## Making a User an Admin

Run this SQL after registering an account:

```sql
UPDATE users SET role='admin' WHERE email='your_email_here';
```

## License

This project is open source and available for personal or educational use.
