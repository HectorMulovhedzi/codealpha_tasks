
const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const crypto = require("crypto");

const db = require("./database");
const books = require("./book-catalogue");

const app = express();
const PORT = 7000;

const DELIVERY_FEE = 60;

// Official book catalogue lookup
const bookCatalogue = new Map(
    books.map(book => [book.id, book])
);

// South African provinces
const provinces = [
    "Limpopo",
    "Gauteng",
    "Mpumalanga",
    "North West",
    "Free State",
    "KwaZulu-Natal",
    "Eastern Cape",
    "Western Cape",
    "Northern Cape"
];


// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET ||
        "scholarnest-local-development-secret",

    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 1000 * 60 * 60 * 2
    }
}));

app.use(express.static(path.join(__dirname, "public")));


// =====================================
// HELPER: CHECK LOGIN
// =====================================

function requireLogin(req, res, next) {

    if (!req.session.learnerId) {
        return res.status(401).json({
            message: "Please log in to use your saved cart."
        });
    }

    next();
}


// =====================================
// HEALTH CHECK
// =====================================

app.get("/api/health", (req, res) => {

    res.send("E-commerce backend is running!");

});


// =====================================
// LEARNER REGISTRATION
// =====================================

app.post("/api/register", async (req, res) => {

    try {

        const { fullname, email, grade, password } = req.body;

        if (!fullname || !email || !grade || !password) {
            return res.status(400).json({
                message: "Please fill in all the fields."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        if (!["Grade 10", "Grade 11", "Grade 12"].includes(grade)) {
            return res.status(400).json({
                message: "Please select a valid grade."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const existingLearner = db.prepare(
            "SELECT id FROM learners WHERE email = ?"
        ).get(cleanEmail);

        if (existingLearner) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = db.prepare(`
            INSERT INTO learners
            (fullname, email, grade, password)
            VALUES (?, ?, ?, ?)
        `).run(
            fullname.trim(),
            cleanEmail,
            grade,
            hashedPassword
        );

        res.status(201).json({
            message: "Registration successful!",
            learnerId: result.lastInsertRowid
        });

    } catch (error) {

        console.error("Registration error:", error);

        res.status(500).json({
            message: "Something went wrong during registration."
        });

    }

});


// =====================================
// LEARNER LOGIN
// =====================================

app.post("/api/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        const learner = db.prepare(
            "SELECT * FROM learners WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (!learner) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            learner.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.regenerate((error) => {

            if (error) {

                console.error("Session error:", error);

                return res.status(500).json({
                    message: "Could not start your login session."
                });

            }

            req.session.learnerId = learner.id;

            req.session.save((saveError) => {

                if (saveError) {

                    console.error("Session save error:", saveError);

                    return res.status(500).json({
                        message: "Could not save your login session."
                    });

                }

                res.json({
                    message: `Welcome back, ${learner.fullname}!`,

                    learner: {
                        id: learner.id,
                        fullname: learner.fullname,
                        email: learner.email,
                        grade: learner.grade
                    }
                });

            });

        });

    } catch (error) {

        console.error("Login error:", error);

        res.status(500).json({
            message: "Something went wrong during login."
        });

    }

});


// =====================================
// CHECK LOGGED-IN LEARNER
// =====================================

app.get("/api/me", (req, res) => {

    if (!req.session.learnerId) {
        return res.status(401).json({
            message: "You are not logged in."
        });
    }

    const learner = db.prepare(`
        SELECT id, fullname, email, grade
        FROM learners
        WHERE id = ?
    `).get(req.session.learnerId);

    if (!learner) {
        return res.status(401).json({
            message: "Learner account not found."
        });
    }

    res.json({ learner });

});

// =====================================
// LEARNER LOGOUT
// =====================================

app.post("/api/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.error("Logout error:", error);

            return res.status(500).json({
                message: "Could not log out. Please try again."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "You have logged out successfully!"
        });

    });

});


// =====================================
// SHOPPING CART API
// =====================================


// GET LEARNER CART

app.get("/api/cart", requireLogin, (req, res) => {

    try {

        const cart = db.prepare(`
            SELECT id
            FROM carts
            WHERE learner_id = ?
        `).get(req.session.learnerId);

        if (!cart) {
            return res.json({ items: [] });
        }

        const savedItems = db.prepare(`
            SELECT book_id, quantity
            FROM cart_items
            WHERE cart_id = ?
        `).all(cart.id);

        // Always use official catalogue information
        const items = savedItems
            .map(item => {

                const book = bookCatalogue.get(item.book_id);

                if (!book) return null;

                return {
                    id: book.id,
                    title: book.title,
                    price: book.price,
                    image: book.image,
                    quantity: item.quantity
                };

            })
            .filter(Boolean);

        res.json({ items });

    } catch (error) {

        console.error("Get cart error:", error);

        res.status(500).json({
            message: "Could not load your cart."
        });

    }

});


// ADD BOOK TO CART

app.post("/api/cart", requireLogin, (req, res) => {

    try {

        const bookId = Number(req.body.id);
        const quantity = req.body.quantity === undefined
            ? 1
            : Number(req.body.quantity);

        const book = bookCatalogue.get(bookId);

        if (
            !Number.isInteger(bookId) ||
            !book ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 99
        ) {

            return res.status(400).json({
                message: "Invalid book information."
            });

        }

        const learnerId = req.session.learnerId;

        db.prepare(`
            INSERT INTO carts (learner_id)
            VALUES (?)
            ON CONFLICT(learner_id) DO NOTHING
        `).run(learnerId);

        const cart = db.prepare(`
            SELECT id
            FROM carts
            WHERE learner_id = ?
        `).get(learnerId);

        db.prepare(`
            INSERT INTO cart_items
            (cart_id, book_id, title, price, image, quantity)
            VALUES (?, ?, ?, ?, ?, ?)

            ON CONFLICT(cart_id, book_id)
            DO UPDATE SET
                quantity = quantity + excluded.quantity,
                title = excluded.title,
                price = excluded.price,
                image = excluded.image
        `).run(
            cart.id,
            book.id,
            book.title,
            book.price,
            book.image,
            quantity
        );

        res.json({
            message: "Book added to your saved cart."
        });

    } catch (error) {

        console.error("Add cart error:", error);

        res.status(500).json({
            message: "Could not add the book."
        });

    }

});


// UPDATE BOOK QUANTITY

app.patch("/api/cart/:bookId", requireLogin, (req, res) => {

    try {

        const bookId = Number(req.params.bookId);
        const quantity = Number(req.body.quantity);

        if (
            !Number.isInteger(bookId) ||
            !bookCatalogue.has(bookId) ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 99
        ) {

            return res.status(400).json({
                message: "Invalid book quantity."
            });

        }

        const cart = db.prepare(`
            SELECT id
            FROM carts
            WHERE learner_id = ?
        `).get(req.session.learnerId);

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found."
            });
        }

        const result = db.prepare(`
            UPDATE cart_items
            SET quantity = ?
            WHERE cart_id = ? AND book_id = ?
        `).run(quantity, cart.id, bookId);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Book not found."
            });
        }

        res.json({
            message: "Cart quantity updated."
        });

    } catch (error) {

        console.error("Update cart error:", error);

        res.status(500).json({
            message: "Could not update quantity."
        });

    }

});


// REMOVE BOOK FROM CART

app.delete("/api/cart/:bookId", requireLogin, (req, res) => {

    try {

        const cart = db.prepare(`
            SELECT id
            FROM carts
            WHERE learner_id = ?
        `).get(req.session.learnerId);

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found."
            });
        }

        const result = db.prepare(`
            DELETE FROM cart_items
            WHERE cart_id = ? AND book_id = ?
        `).run(cart.id, Number(req.params.bookId));

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Book not found."
            });
        }

        res.json({
            message: "Book removed from cart."
        });

    } catch (error) {

        console.error("Remove cart error:", error);

        res.status(500).json({
            message: "Could not remove the book."
        });

    }

});


// CLEAR LEARNER CART

app.delete("/api/cart", requireLogin, (req, res) => {

    try {

        const cart = db.prepare(`
            SELECT id
            FROM carts
            WHERE learner_id = ?
        `).get(req.session.learnerId);

        if (cart) {

            db.prepare(`
                DELETE FROM cart_items
                WHERE cart_id = ?
            `).run(cart.id);

        }

        res.json({
            message: "Your cart is now empty."
        });

    } catch (error) {

        console.error("Clear cart error:", error);

        res.status(500).json({
            message: "Could not clear your cart."
        });

    }

});


// =====================================
// CREATE ORDER
// =====================================

app.post("/api/orders", (req, res) => {

    try {

        const {
            fullname,
            email,
            phone,
            address,
            city,
            province
        } = req.body.customer || {};

        // Validate delivery information
        if (
            typeof fullname !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string" ||
            typeof address !== "string" ||
            typeof city !== "string" ||
            typeof province !== "string" ||
            !fullname.trim() ||
            !email.trim() ||
            !phone.trim() ||
            !address.trim() ||
            !city.trim() ||
            !province
        ) {

            return res.status(400).json({
                message: "Please provide complete delivery information."
            });

        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        if (!/^0[0-9]{9}$/.test(phone.trim())) {
            return res.status(400).json({
                message: "Please enter a valid South African phone number."
            });
        }

        if (!provinces.includes(province)) {
            return res.status(400).json({
                message: "Please select a valid province."
            });
        }

        if (
            fullname.trim().length > 100 ||
            email.trim().length > 254 ||
            address.trim().length > 300 ||
            city.trim().length > 100
        ) {

            return res.status(400).json({
                message: "Some delivery information is too long."
            });

        }


        // =================================
        // GET TRUSTED CART ITEMS
        // =================================

        const learnerId = req.session.learnerId || null;

        let requestedItems = [];

        if (learnerId) {

            // Logged-in learners use their database cart
            const cart = db.prepare(`
                SELECT id
                FROM carts
                WHERE learner_id = ?
            `).get(learnerId);

            if (cart) {

                requestedItems = db.prepare(`
                    SELECT book_id AS id, quantity
                    FROM cart_items
                    WHERE cart_id = ?
                `).all(cart.id);

            }

        } else {

            // Guests submit their cart book IDs and quantities
            if (!Array.isArray(req.body.items)) {
                return res.status(400).json({
                    message: "Your shopping cart information is missing."
                });
            }

            requestedItems = req.body.items;

        }


        // =================================
        // VALIDATE AND BUILD ORDER ITEMS
        // =================================

        const quantities = new Map();

        for (const item of requestedItems) {

            const bookId = Number(item.id);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(bookId) ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 99 ||
                !bookCatalogue.has(bookId)
            ) {

                return res.status(400).json({
                    message: "Your cart contains invalid book information."
                });

            }

            const newQuantity =
                (quantities.get(bookId) || 0) + quantity;

            if (newQuantity > 99) {
                return res.status(400).json({
                    message: "A book quantity cannot exceed 99."
                });
            }

            quantities.set(bookId, newQuantity);

        }

        const orderItems = Array.from(quantities.entries()).map(
            ([bookId, quantity]) => {

                const book = bookCatalogue.get(bookId);

                return {
                    id: book.id,
                    title: book.title,
                    price: book.price,
                    image: book.image,
                    quantity: quantity
                };

            }
        );

        if (orderItems.length === 0) {
            return res.status(400).json({
                message: "Your shopping cart is empty."
            });
        }


        // =================================
        // CALCULATE OFFICIAL ORDER TOTAL
        // =================================

        const subtotal = orderItems.reduce((sum, item) => {
            return sum + item.price * item.quantity;
        }, 0);

        const total = subtotal + DELIVERY_FEE;

        const orderNumber =
            "SN-" +
            Date.now() +
            "-" +
            crypto.randomBytes(3).toString("hex").toUpperCase();


        // =================================
        // SAVE ORDER USING TRANSACTION
        // =================================

        const createOrder = db.transaction(() => {

            const orderResult = db.prepare(`
                INSERT INTO orders (
                    order_number,
                    learner_id,
                    fullname,
                    email,
                    phone,
                    address,
                    city,
                    province,
                    subtotal,
                    delivery_fee,
                    total
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                orderNumber,
                learnerId,
                fullname.trim(),
                email.trim().toLowerCase(),
                phone.trim(),
                address.trim(),
                city.trim(),
                province,
                subtotal,
                DELIVERY_FEE,
                total
            );

            const orderId = Number(orderResult.lastInsertRowid);

            const insertOrderItem = db.prepare(`
                INSERT INTO order_items (
                    order_id,
                    book_id,
                    title,
                    price,
                    quantity,
                    image
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `);

            for (const item of orderItems) {

                insertOrderItem.run(
                    orderId,
                    item.id,
                    item.title,
                    item.price,
                    item.quantity,
                    item.image
                );

            }

            // Clear saved cart only after order items are saved
            if (learnerId) {

                const cart = db.prepare(`
                    SELECT id
                    FROM carts
                    WHERE learner_id = ?
                `).get(learnerId);

                if (cart) {

                    db.prepare(`
                        DELETE FROM cart_items
                        WHERE cart_id = ?
                    `).run(cart.id);

                }

            }

            return orderId;

        });

        const orderId = createOrder();

        res.status(201).json({

            message: "Your order has been placed successfully!",

            order: {
                id: orderId,
                orderNumber: orderNumber,
                fullname: fullname.trim(),
                email: email.trim().toLowerCase(),
                books: orderItems,
                subtotal: subtotal,
                delivery: DELIVERY_FEE,
                total: total,
                orderStatus: "Pending"
            }

        });

    } catch (error) {

        console.error("Create order error:", error);

        res.status(500).json({
            message: "We could not process your order. Please try again."
        });

    }

});


// ==========================================
// SCHOLARNEST - ORDER HISTORY API
// ==========================================

app.get("/api/orders", requireLogin, (req, res) => {

    try {

        // Get the currently logged-in learner
        const learnerId = req.session.learnerId;

        // Retrieve all orders belonging to this learner
        const orders = db.prepare(`
            SELECT *
            FROM orders
            WHERE learner_id = ?
            ORDER BY created_at DESC, id DESC
        `).all(learnerId);

        // Retrieve the books belonging to each order
        const getOrderItems = db.prepare(`
            SELECT
                book_id AS id,
                title,
                price,
                quantity,
                image
            FROM order_items
            WHERE order_id = ?
        `);

        // Attach books to their respective orders
        const orderHistory = orders.map(function(order) {

            return {
                id: order.id,
                orderNumber: order.order_number,
                fullname: order.fullname,
                email: order.email,
                phone: order.phone,
                address: order.address,
                city: order.city,
                province: order.province,
                books: getOrderItems.all(order.id),
                subtotal: order.subtotal,
                delivery: order.delivery_fee,
                total: order.total,
                orderStatus: order.order_status,
                createdAt: order.created_at
            };

        });

        // Send the order history to the frontend
        res.json({
            success: true,
            orders: orderHistory
        });

    } catch (error) {

        console.error("Order history error:", error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve your order history."
        });

    }

});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {

    console.log("ScholarNest database is ready!");
    console.log("ScholarNest shopping cart API is ready!");
    console.log("ScholarNest order processing is ready!");

    console.log(`Server running at http://localhost:${PORT}`);

});
