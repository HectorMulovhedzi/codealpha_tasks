
const Database = require("better-sqlite3");
const path = require("path");

// =====================================
// SCHOLARNEST DATABASE
// =====================================

const db = new Database(path.join(__dirname, "database.db"));

// Enable foreign key relationships
db.pragma("foreign_keys = ON");


// =====================================
// 1. LEARNERS TABLE
// =====================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS learners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullname TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        grade TEXT NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

console.log("ScholarNest learners table is ready!");


// =====================================
// 2. SHOPPING CARTS TABLE
// =====================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS carts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        learner_id INTEGER NOT NULL UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (learner_id) REFERENCES learners(id)
    )
`).run();


// =====================================
// 3. CART ITEMS TABLE
// =====================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cart_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        price REAL NOT NULL,
        image TEXT,
        quantity INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (cart_id) REFERENCES carts(id),
        UNIQUE (cart_id, book_id)
    )
`).run();

console.log("ScholarNest shopping cart tables are ready!");


// =====================================
// 4. ORDERS TABLE
// =====================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_number TEXT NOT NULL UNIQUE,
        learner_id INTEGER,

        fullname TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,

        address TEXT NOT NULL,
        city TEXT NOT NULL,
        province TEXT NOT NULL,

        subtotal REAL NOT NULL,
        delivery_fee REAL NOT NULL,
        total REAL NOT NULL,

        order_status TEXT DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (learner_id) REFERENCES learners(id)
    )
`).run();

console.log("ScholarNest orders table is ready!");


// =====================================
// 5. ORDER ITEMS TABLE
// =====================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        order_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,

        title TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        image TEXT,

        FOREIGN KEY (order_id)
            REFERENCES orders(id)
            ON DELETE CASCADE
    )
`).run();

console.log("ScholarNest order items table is ready!");


// =====================================
// EXPORT DATABASE
// =====================================

module.exports = db;
