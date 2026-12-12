# ScholarNest – Your Knowledge. Your Future.

ScholarNest is a full-stack e-commerce website developed as part of the CodeAlpha Full Stack Development Internship.

The platform allows learners to browse and purchase educational books and study materials for different school grades.

## Project Overview

ScholarNest provides a simple and user-friendly online shopping experience for learners looking for affordable educational resources.

## Features

- User registration and login.
- Browse educational books.
- View individual book details.
- Shopping cart functionality.
- Add, update and remove cart items.
- Guest shopping cart.
- Checkout and order processing.
- Order confirmation.
- View previous orders.
- Responsive design for desktop and mobile devices.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- SQLite
- better-sqlite3

**Other Tools**
- Git
- GitHub
- Visual Studio Code

## Project Structure

```text
CodeAlpha_ScholarNest/
│
├── public/
│   ├── images/
│   ├── home.html
│   ├── home.css
│   ├── home.js
│   ├── books.html
│   ├── books.css
│   ├── books.js
│   ├── book-details.html
│   ├── book-details.css
│   ├── book-details.js
│   ├── cart.html
│   ├── cart.css
│   ├── cart.js
│   ├── checkout.html
│   ├── checkout.css
│   ├── checkout.js
│   ├── login.html
│   ├── login.css
│   ├── login.js
│   ├── register.html
│   ├── register.css
│   ├── register.js
│   └── ...
│
├── server.js
├── database.js
├── book-catalogue.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Installation and Setup

Follow these steps to run ScholarNest on your computer.

### 1. Clone the repository

```bash
git clone https://github.com/HectorMulovhedzi/CodeAlpha_ScholarNest.git
```

### 2. Open the project folder

```bash
cd CodeAlpha_ScholarNest
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the backend server

```bash
node server.js
```

### 5. Open the website

Open your browser and visit:

```text
http://localhost:7000/home.html
```

Make sure the backend server is running while using the website.

## Database

ScholarNest uses SQLite with better-sqlite3 to manage learner accounts, shopping carts and orders.

The database is initialized by the application's database setup code.

## Project Purpose

This project was developed to demonstrate practical full-stack web development skills, including frontend development, backend API development, database integration, authentication and e-commerce functionality.

## Author

**Hector Mulovhedzi**

GitHub: [HectorMulovhedzi](https://github.com/HectorMulovhedzi)

## Repository

[CodeAlpha_ScholarNest](https://github.com/HectorMulovhedzi/CodeAlpha_ScholarNest)

---

*ScholarNest – Your Knowledge. Your Future.*