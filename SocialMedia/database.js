
// ==========================================
// CONNECTHUB DATABASE
// ==========================================

const Database = require("better-sqlite3");


// Create or connect to the database
const db = new Database("database.db");

// Enable foreign key relationships
db.pragma("foreign_keys = ON");

// Improve database performance
db.pragma("journal_mode = WAL");

// ==========================================
// 1. USERS TABLE
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullname TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        bio TEXT DEFAULT '',
        profile_image TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// ==========================================
// 2. POSTS TABLE
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        image_url TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    );
`);

// ==========================================
// 3. COMMENTS TABLE
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (post_id)
        REFERENCES posts(id)
        ON DELETE CASCADE,

        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    );
`);

// ==========================================
// 4. LIKES TABLE
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(post_id, user_id),

        FOREIGN KEY (post_id)
        REFERENCES posts(id)
        ON DELETE CASCADE,

        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    );
`);

// ==========================================
// 5. FOLLOWERS TABLE
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS followers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        follower_id INTEGER NOT NULL,
        following_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(follower_id, following_id),
        CHECK(follower_id != following_id),

        FOREIGN KEY (follower_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

        FOREIGN KEY (following_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    );
`);

 
 // ==========================================
 // 6. NOTIFICATIONS TABLE
 // ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        recipient_id INTEGER NOT NULL,
        sender_id INTEGER NOT NULL,

        post_id INTEGER,

        type TEXT NOT NULL CHECK (
            type IN ('post', 'like', 'comment')
        ),

        message TEXT NOT NULL DEFAULT '',

        is_read INTEGER DEFAULT 0,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (recipient_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

        FOREIGN KEY (sender_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

        FOREIGN KEY (post_id)
        REFERENCES posts(id)
        ON DELETE CASCADE
    );
`);


 // ==========================================
 // 7. CONVERSATIONS TABLE
 // ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        user_one_id INTEGER NOT NULL,
        user_two_id INTEGER NOT NULL,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(user_one_id, user_two_id),

        CHECK(user_one_id < user_two_id),

        FOREIGN KEY (user_one_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

        FOREIGN KEY (user_two_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    );
`);


// ==========================================
// 8. MESSAGES TABLE
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        conversation_id INTEGER NOT NULL,
        sender_id INTEGER NOT NULL,

        content TEXT NOT NULL,

        is_read INTEGER DEFAULT 0,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (conversation_id)
        REFERENCES conversations(id)
        ON DELETE CASCADE,

        FOREIGN KEY (sender_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    );
`);



// ==========================================
// DATABASE INDEXES
// ==========================================

db.exec(`

    CREATE INDEX IF NOT EXISTS idx_notifications_recipient
    ON notifications(recipient_id);

    CREATE INDEX IF NOT EXISTS idx_notifications_created
    ON notifications(created_at);




    CREATE INDEX IF NOT EXISTS idx_posts_user
    ON posts(user_id);

    CREATE INDEX IF NOT EXISTS idx_comments_post
    ON comments(post_id);

    CREATE INDEX IF NOT EXISTS idx_likes_post
    ON likes(post_id);

    CREATE INDEX IF NOT EXISTS idx_followers_follower
    ON followers(follower_id);

    CREATE INDEX IF NOT EXISTS idx_followers_following
    ON followers(following_id);

    CREATE INDEX IF NOT EXISTS idx_conversations_user_one
    ON conversations(user_one_id);

    CREATE INDEX IF NOT EXISTS idx_conversations_user_two
    ON conversations(user_two_id);

    CREATE INDEX IF NOT EXISTS idx_messages_conversation
    ON messages(conversation_id);

    CREATE INDEX IF NOT EXISTS idx_messages_sender
    ON messages(sender_id);
`);

console.log("==================================");
console.log("ConnectHub database is ready!");
console.log("Users table created!");
console.log("Posts table created!");
console.log("Comments table created!");
console.log("Likes table created!");
console.log("Followers table created!");
console.log("Notifications table created!");
console.log("Conversations table created!");
console.log("Messages table created!");
console.log("==================================");

// Export database connection
module.exports = db;
