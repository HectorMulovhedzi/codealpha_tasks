
// ================================================
// UNITE - SOCIAL MEDIA PLATFORM
// Complete Express Backend
// ================================================

const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const Database = require("./database");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const crypto = require("crypto");

const app = express();
const PORT = 7001;
const db = Database;

// ================================================
// MIDDLEWARE
// ================================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret: process.env.SESSION_SECRET || "unite-local-development-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 2 * 60 * 60 * 1000,
            httpOnly: true,
            sameSite: "lax",
            secure: false
        }
    })
);

app.use(express.static(path.join(__dirname, "public")));

// ================================================
// IMAGE UPLOAD CONFIGURATION
// ================================================

const uploadDirectory = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const filename = crypto.randomBytes(16).toString("hex") + extension;

        callback(null, filename);
    }
});

const upload = multer({
    storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(new Error("Only JPG, PNG, WEBP and GIF images are allowed."));
        }
    }
});

// ================================================
// AUTHENTICATION MIDDLEWARE
// ================================================

function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "Please log in to continue."
        });
    }

    next();
}

// ================================================
// HELPER FUNCTIONS
// ================================================

function validId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// ================================================
// CREATE NOTIFICATION HELPER
// ================================================

function createNotification(recipientId, senderId, postId, type, message) {
    // Do not notify users about their own actions
    if (Number(recipientId) === Number(senderId)) {
        return;
    }

    db.prepare(`
        INSERT INTO notifications
        (recipient_id, sender_id, post_id, type, message)
        VALUES (?, ?, ?, ?, ?)
    `).run(
        recipientId,
        senderId,
        postId || null,
        type,
        message
    );
}


// ================================================
// REGISTER
// ================================================

app.post("/api/register", async (req, res) => {
    try {
        const { fullname, username, email, password } = req.body;

        if (!fullname || !username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });
        }

        if (String(password).length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        const cleanFullname = String(fullname).trim();
        const cleanUsername = String(username).trim().replace(/^@/, "");
        const cleanEmail = String(email).trim().toLowerCase();

        if (
            cleanFullname.length > 100 ||
            cleanUsername.length < 3 ||
            cleanUsername.length > 30 ||
            !/^[a-zA-Z0-9_.]+$/.test(cleanUsername) ||
            cleanEmail.length > 254
        ) {
            return res.status(400).json({
                success: false,
                message: "Please check your name, username and email."
            });
        }

        const existingUser = db.prepare(`
            SELECT id
            FROM users
            WHERE email = ? OR username = ?
        `).get(cleanEmail, cleanUsername);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email or username is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const result = db.prepare(`
            INSERT INTO users
            (fullname, username, email, password_hash)
            VALUES (?, ?, ?, ?)
        `).run(
            cleanFullname,
            cleanUsername,
            cleanEmail,
            passwordHash
        );

        req.session.userId = Number(result.lastInsertRowid);

        res.status(201).json({
            success: true,
            message: "Your UNITE account has been created!"
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
});

// ================================================
// LOGIN
// ================================================

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email and password."
            });
        }

        const cleanEmail = String(email).trim().toLowerCase();

        const user = db.prepare(`
            SELECT *
            FROM users
            WHERE email = ?
        `).get(cleanEmail);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Incorrect email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Incorrect email or password."
            });
        }

        req.session.userId = user.id;

        res.json({
            success: true,
            message: "Welcome back to UNITE!"
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});

// ================================================
// CHECK LOGGED-IN USER
// ================================================

app.get("/api/me", (req, res) => {
    try {
        if (!req.session.userId) {
            return res.json({
                success: true,
                loggedIn: false,
                user: null
            });
        }

        const user = db.prepare(`
            SELECT id, fullname, username, email, bio, profile_image
            FROM users
            WHERE id = ?
        `).get(req.session.userId);

        if (!user) {
            req.session.userId = null;

            return res.json({
                success: true,
                loggedIn: false,
                user: null
            });
        }

        res.json({
            success: true,
            loggedIn: true,
            user
        });

    } catch (error) {
        console.error("User check error:", error);

        res.status(500).json({
            success: false,
            message: "Could not check your account."
        });
    }
});

// ================================================
// LOGOUT
// ================================================

app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Could not log out."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "You have logged out."
        });
    });
});

// ================================================
// GET PROFILE
// ================================================

app.get("/api/profile", requireLogin, (req, res) => {
    try {
        const userId = req.session.userId;

        const user = db.prepare(`
            SELECT id, fullname, username, email, bio,
                   profile_image, created_at
            FROM users
            WHERE id = ?
        `).get(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const followers = db.prepare(`
            SELECT COUNT(*) AS total
            FROM followers
            WHERE following_id = ?
        `).get(userId).total;

        const following = db.prepare(`
            SELECT COUNT(*) AS total
            FROM followers
            WHERE follower_id = ?
        `).get(userId).total;

        const postsCount = db.prepare(`
            SELECT COUNT(*) AS total
            FROM posts
            WHERE user_id = ?
        `).get(userId).total;

        const posts = db.prepare(`
            SELECT
                posts.*,
                users.fullname,
                users.username,
                users.profile_image,
                (SELECT COUNT(*) FROM likes
                    WHERE likes.post_id = posts.id) AS likes_count,
                (SELECT COUNT(*) FROM comments
                    WHERE comments.post_id = posts.id) AS comments_count
            FROM posts
            JOIN users ON users.id = posts.user_id
            WHERE posts.user_id = ?
            ORDER BY posts.created_at DESC
        `).all(userId);

        res.json({
            success: true,
            user,
            stats: {
                posts: postsCount,
                followers,
                following
            },
            posts
        });

    } catch (error) {
        console.error("Profile error:", error);

        res.status(500).json({
            success: false,
            message: "Could not load your profile."
        });
    }
});

// ================================================
// UPDATE PROFILE
// ================================================

app.put(
    "/api/profile",
    requireLogin,
    upload.single("profileImage"),
    (req, res) => {
        try {
            const { fullname, username, bio } = req.body;

            if (!fullname || !username) {
                return res.status(400).json({
                    success: false,
                    message: "Full name and username are required."
                });
            }

            const cleanFullname = String(fullname).trim();
            const cleanUsername = String(username).trim().replace(/^@/, "");
            const cleanBio = String(bio || "").trim();

            if (
                cleanFullname.length > 100 ||
                cleanUsername.length < 3 ||
                cleanUsername.length > 30 ||
                !/^[a-zA-Z0-9_.]+$/.test(cleanUsername) ||
                cleanBio.length > 300
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please check your profile details."
                });
            }

            const existingUser = db.prepare(`
                SELECT id
                FROM users
                WHERE username = ? AND id != ?
            `).get(cleanUsername, req.session.userId);

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "That username is already taken."
                });
            }

            const currentUser = db.prepare(`
                SELECT profile_image
                FROM users
                WHERE id = ?
            `).get(req.session.userId);

            let profileImage = currentUser.profile_image;

            if (req.file) {
                profileImage = "/uploads/" + req.file.filename;
            }

            db.prepare(`
                UPDATE users
                SET fullname = ?,
                    username = ?,
                    bio = ?,
                    profile_image = ?
                WHERE id = ?
            `).run(
                cleanFullname,
                cleanUsername,
                cleanBio,
                profileImage,
                req.session.userId
            );

            res.json({
                success: true,
                message: "Your profile has been updated."
            });

        } catch (error) {
            console.error("Profile update error:", error);

            res.status(500).json({
                success: false,
                message: "Could not update your profile."
            });
        }
    }
);

// ================================================
// CREATE POST
// ================================================

app.post(
    "/api/posts",
    requireLogin,
    upload.single("postImage"),
    (req, res) => {
        try {
            const content = String(req.body.content || "").trim();

            const imageUrl = req.file
                ? `/uploads/${req.file.filename}`
                : "";

            if (!content && !imageUrl) {
                return res.status(400).json({
                    success: false,
                    message: "Write something or add an image."
                });
            }

            if (content.length > 5000) {
                return res.status(400).json({
                    success: false,
                    message: "Your post is too long."
                });
            }

            const result = db.prepare(`
                INSERT INTO posts (user_id, content, image_url)
                VALUES (?, ?, ?)
            `).run(
                req.session.userId,
                content,
                imageUrl
            );

            res.status(201).json({
                success: true,
                message: "Your post has been published!",
                postId: Number(result.lastInsertRowid)
            });

        } catch (error) {
            console.error("Create post error:", error);

            res.status(500).json({
                success: false,
                message: "Could not create your post."
            });
        }
    }
);


// ================================================
// GET ALL POSTS
// ================================================

app.get("/api/posts", (req, res) => {
    try {
        const currentUserId = req.session.userId || 0;

        const posts = db.prepare(`
            SELECT
                posts.id,
                posts.user_id,
                posts.content,
                posts.image_url,
                posts.created_at,

                users.fullname,
                users.username,
                users.profile_image,

                (SELECT COUNT(*)
                    FROM likes
                    WHERE likes.post_id = posts.id) AS likes_count,

                (SELECT COUNT(*)
                    FROM comments
                    WHERE comments.post_id = posts.id) AS comments_count,

                EXISTS (
                    SELECT 1
                    FROM likes
                    WHERE likes.post_id = posts.id
                    AND likes.user_id = ?
                ) AS liked_by_user,

                EXISTS (
                    SELECT 1
                    FROM followers
                    WHERE followers.follower_id = ?
                    AND followers.following_id = posts.user_id
                ) AS is_following_author

            FROM posts

            JOIN users ON users.id = posts.user_id

            ORDER BY posts.created_at DESC
        `).all(currentUserId, currentUserId);

        res.json({
            success: true,
            posts
        });

    } catch (error) {
        console.error("Load posts error:", error);

        res.status(500).json({
            success: false,
            message: "Could not load posts."
        });
    }
});

// ================================================
// LIKE / UNLIKE POST
// ================================================

app.post("/api/posts/:id/like", requireLogin, (req, res) => {
    try {
        const postId = validId(req.params.id);
        const userId = req.session.userId;

        if (!postId) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const post = db.prepare(`
            SELECT id, user_id FROM posts WHERE id = ?
        `).get(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        const existingLike = db.prepare(`
            SELECT id
            FROM likes
            WHERE post_id = ? AND user_id = ?
        `).get(postId, userId);

        let liked;

        if (existingLike) {
            db.prepare(`
                DELETE FROM likes
                WHERE post_id = ? AND user_id = ?
            `).run(postId, userId);

            liked = false;

        } else {
            db.prepare(`
            INSERT INTO likes (post_id, user_id)
            VALUES (?, ?)
        `).run(postId, userId);

        liked = true;

        // Notify the owner of the post
        createNotification(
            post.user_id,
            userId,
            postId,
            "like",
            "liked your post."
        
        );
     }

        const likesCount = db.prepare(`
            SELECT COUNT(*) AS total
            FROM likes
            WHERE post_id = ?
        `).get(postId).total;

        res.json({
            success: true,
            liked,
            likesCount,
            message: liked ? "Post liked!" : "Like removed."
        });

    } catch (error) {
        console.error("Like error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update your like."
        });
    }
});

// ================================================
// GET COMMENTS FOR A POST
// ================================================

app.get("/api/posts/:id/comments", (req, res) => {
    try {
        const postId = validId(req.params.id);

        if (!postId) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const post = db.prepare(`
            SELECT id FROM posts WHERE id = ?
        `).get(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        const comments = db.prepare(`
            SELECT
                comments.id,
                comments.post_id,
                comments.user_id,
                comments.content,
                comments.created_at,
                users.fullname,
                users.username,
                users.profile_image
            FROM comments
            JOIN users ON users.id = comments.user_id
            WHERE comments.post_id = ?
            ORDER BY comments.created_at ASC
        `).all(postId);

        res.json({
            success: true,
            comments
        });

    } catch (error) {
        console.error("Load comments error:", error);

        res.status(500).json({
            success: false,
            message: "Could not load comments."
        });
    }
});

// ================================================
// ADD COMMENT
// ================================================

app.post("/api/posts/:id/comments", requireLogin, (req, res) => {
    try {
        const postId = validId(req.params.id);
        const userId = req.session.userId;
        const content = String(req.body.content || "").trim();

        if (!postId) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        if (!content || content.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "A comment must contain between 1 and 1000 characters."
            });
        }
            const post = db.prepare(`
                SELECT id, user_id FROM posts WHERE id = ?
            `).get(postId);
        

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        const result = db.prepare(`
            INSERT INTO comments (post_id, user_id, content)
            VALUES (?, ?, ?)
        `).run(postId, userId, content);

        // Notify the owner of the post
            createNotification(
             post.user_id,
             userId,
             postId,
             "comment",
             "commented on your post."
);

        res.status(201).json({
            success: true,
            message: "Comment added!",
            commentId: Number(result.lastInsertRowid)
        });

    } catch (error) {
        console.error("Add comment error:", error);

        res.status(500).json({
            success: false,
            message: "Could not add your comment."
        });
    }
});


// ================================================
// SEARCH USERS
// ================================================

app.get("/api/users/search", requireLogin, (req, res) => {
    try {
        const searchTerm = String(req.query.q || "").trim();

        if (searchTerm.length < 2) {
            return res.json({
                success: true,
                users: []
            });
        }

        if (searchTerm.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Search term is too long."
            });
        }

        const searchPattern = `%${searchTerm}%`;

        const users = db.prepare(`
            SELECT
                id,
                fullname,
                username,
                bio,
                profile_image
            FROM users
            WHERE id != ?
            AND (
                fullname LIKE ? COLLATE NOCASE
                OR username LIKE ? COLLATE NOCASE
            )
            ORDER BY fullname ASC
            LIMIT 20
        `).all(
            req.session.userId,
            searchPattern,
            searchPattern
        );

        res.json({
            success: true,
            users
        });

    } catch (error) {
        console.error("User search error:", error);

        res.status(500).json({
            success: false,
            message: "Could not search for users."
        });
    }
});

// ================================================
// FOLLOW / UNFOLLOW USER
// ================================================

app.post("/api/users/:id/follow", requireLogin, (req, res) => {
    try {
        const targetUserId = validId(req.params.id);
        const currentUserId = req.session.userId;

        if (!targetUserId) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        if (targetUserId === currentUserId) {
            return res.status(400).json({
                success: false,
                message: "You cannot follow yourself."
            });
        }

        const targetUser = db.prepare(`
            SELECT id FROM users WHERE id = ?
        `).get(targetUserId);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const existingFollow = db.prepare(`
            SELECT id
            FROM followers
            WHERE follower_id = ?
            AND following_id = ?
        `).get(currentUserId, targetUserId);

        let following;

        if (existingFollow) {
            db.prepare(`
                DELETE FROM followers
                WHERE follower_id = ?
                AND following_id = ?
            `).run(currentUserId, targetUserId);

            following = false;

        } else {
            db.prepare(`
                INSERT INTO followers (follower_id, following_id)
                VALUES (?, ?)
            `).run(currentUserId, targetUserId);

            following = true;
        }

        const followersCount = db.prepare(`
            SELECT COUNT(*) AS total
            FROM followers
            WHERE following_id = ?
        `).get(targetUserId).total;

        res.json({
            success: true,
            following,
            followersCount,
            message: following ? "You are now following this user!" : "You unfollowed this user."
        });

    } catch (error) {
        console.error("Follow error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update your follow."
        });
    }
});

// ================================================
// DELETE POST
// ================================================

app.delete("/api/posts/:id", requireLogin, (req, res) => {
    try {
        const postId = validId(req.params.id);

        if (!postId) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const post = db.prepare(`
            SELECT id, user_id
            FROM posts
            WHERE id = ?
        `).get(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        if (post.user_id !== req.session.userId) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own posts."
            });
        }

        db.prepare(`
            DELETE FROM posts
            WHERE id = ?
        `).run(postId);

        res.json({
            success: true,
            message: "Post deleted successfully."
        });

    } catch (error) {
        console.error("Delete post error:", error);

        res.status(500).json({
            success: false,
            message: "Could not delete your post."
        });
    }
});


// ================================================
// PRIVATE MESSAGING SYSTEM
// ================================================

// GET ALL CONVERSATIONS
app.get("/api/conversations", requireLogin, (req, res) => {
    try {
        const currentUserId = req.session.userId;

        const conversations = db.prepare(`
            SELECT
                c.id,
                c.updated_at,
                CASE
                    WHEN c.user_one_id = ? THEN u2.id
                    ELSE u1.id
                END AS other_user_id,
                CASE
                    WHEN c.user_one_id = ? THEN u2.fullname
                    ELSE u1.fullname
                END AS other_fullname,
                CASE
                    WHEN c.user_one_id = ? THEN u2.username
                    ELSE u1.username
                END AS other_username,
                CASE
                    WHEN c.user_one_id = ? THEN u2.profile_image
                    ELSE u1.profile_image
                END AS other_profile_image,
                (
                    SELECT content
                    FROM messages
                    WHERE conversation_id = c.id
                    ORDER BY id DESC
                    LIMIT 1
                ) AS last_message,
                (
                    SELECT created_at
                    FROM messages
                    WHERE conversation_id = c.id
                    ORDER BY id DESC
                    LIMIT 1
                ) AS last_message_time,
                (
                    SELECT COUNT(*)
                    FROM messages
                    WHERE conversation_id = c.id
                    AND sender_id != ?
                    AND is_read = 0
                ) AS unread_count
            FROM conversations c
            JOIN users u1 ON u1.id = c.user_one_id
            JOIN users u2 ON u2.id = c.user_two_id
            WHERE c.user_one_id = ? OR c.user_two_id = ?
            ORDER BY c.updated_at DESC
        `).all(
            currentUserId,
            currentUserId,
            currentUserId,
            currentUserId,
            currentUserId,
            currentUserId,
            currentUserId
        );

        res.json({
            success: true,
            conversations
        });

    } catch (error) {
        console.error("Get conversations error:", error);
        res.status(500).json({
            success: false,
            message: "Could not load conversations."
        });
    }
});


// FIND OR CREATE A CONVERSATION
app.post("/api/conversations", requireLogin, (req, res) => {
    try {
        const currentUserId = req.session.userId;
        const otherUserId = Number(req.body.userId);

        if (!Number.isInteger(otherUserId) || otherUserId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user."
            });
        }

        if (otherUserId === currentUserId) {
            return res.status(400).json({
                success: false,
                message: "You cannot message yourself."
            });
        }

        const userExists = db.prepare(
            "SELECT id FROM users WHERE id = ?"
        ).get(otherUserId);

        if (!userExists) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const userOneId = Math.min(currentUserId, otherUserId);
        const userTwoId = Math.max(currentUserId, otherUserId);

        let conversation = db.prepare(`
            SELECT id FROM conversations
            WHERE user_one_id = ? AND user_two_id = ?
        `).get(userOneId, userTwoId);

        if (!conversation) {
            const result = db.prepare(`
                INSERT INTO conversations (user_one_id, user_two_id)
                VALUES (?, ?)
            `).run(userOneId, userTwoId);

            conversation = {
                id: Number(result.lastInsertRowid)
            };
        }

        res.json({
            success: true,
            conversationId: conversation.id
        });

    } catch (error) {
        console.error("Create conversation error:", error);
        res.status(500).json({
            success: false,
            message: "Could not open conversation."
        });
    }
});


// GET MESSAGES IN A CONVERSATION
app.get(
    "/api/conversations/:id/messages",
    requireLogin,
    (req, res) => {
        try {
            const conversationId = validId(req.params.id);
            const currentUserId = req.session.userId;

            if (!conversationId) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid conversation."
                });
            }

            const conversation = db.prepare(`
                SELECT id FROM conversations
                WHERE id = ?
                AND (user_one_id = ? OR user_two_id = ?)
            `).get(conversationId, currentUserId, currentUserId);

            if (!conversation) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot access this conversation."
                });
            }

            const messages = db.prepare(`
                SELECT
                    m.id,
                    m.conversation_id,
                    m.sender_id,
                    m.content,
                    m.is_read,
                    m.created_at,
                    u.fullname,
                    u.username,
                    u.profile_image
                FROM messages m
                JOIN users u ON u.id = m.sender_id
                WHERE m.conversation_id = ?
                ORDER BY m.id ASC
                LIMIT 100
            `).all(conversationId);

            res.json({
                success: true,
                messages
            });

        } catch (error) {
            console.error("Get messages error:", error);
            res.status(500).json({
                success: false,
                message: "Could not load messages."
            });
        }
    }
);


// SEND A PRIVATE MESSAGE
app.post(
    "/api/conversations/:id/messages",
    requireLogin,
    (req, res) => {
        try {
            const conversationId = validId(req.params.id);
            const currentUserId = req.session.userId;
            const content = String(req.body.content || "").trim();

            if (!conversationId) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid conversation."
                });
            }

            if (!content) {
                return res.status(400).json({
                    success: false,
                    message: "Please write a message."
                });
            }

            if (content.length > 2000) {
                return res.status(400).json({
                    success: false,
                    message: "Your message is too long."
                });
            }

            const conversation = db.prepare(`
                SELECT id FROM conversations
                WHERE id = ?
                AND (user_one_id = ? OR user_two_id = ?)
            `).get(conversationId, currentUserId, currentUserId);

            if (!conversation) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot send messages in this conversation."
                });
            }

            const result = db.prepare(`
                INSERT INTO messages (
                    conversation_id,
                    sender_id,
                    content
                )
                VALUES (?, ?, ?)
            `).run(conversationId, currentUserId, content);

            db.prepare(`
                UPDATE conversations
                SET updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `).run(conversationId);

            res.status(201).json({
                success: true,
                message: "Message sent!",
                messageId: Number(result.lastInsertRowid)
            });

        } catch (error) {
            console.error("Send message error:", error);
            res.status(500).json({
                success: false,
                message: "Could not send message."
            });
        }
    }
);


// MARK INCOMING MESSAGES AS READ
app.post(
    "/api/conversations/:id/read",
    requireLogin,
    (req, res) => {
        try {
            const conversationId = validId(req.params.id);
            const currentUserId = req.session.userId;

            if (!conversationId) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid conversation."
                });
            }

            const conversation = db.prepare(`
                SELECT id FROM conversations
                WHERE id = ?
                AND (user_one_id = ? OR user_two_id = ?)
            `).get(conversationId, currentUserId, currentUserId);

            if (!conversation) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot access this conversation."
                });
            }

            const result = db.prepare(`
                UPDATE messages
                SET is_read = 1
                WHERE conversation_id = ?
                AND sender_id != ?
                AND is_read = 0
            `).run(conversationId, currentUserId);

            res.json({
                success: true,
                message: "Messages marked as read.",
                updatedCount: result.changes
            });

        } catch (error) {
            console.error("Mark messages read error:", error);
            res.status(500).json({
                success: false,
                message: "Could not update messages."
            });
        }
    }
);


/* ==========================================
   GET TOTAL UNREAD MESSAGE COUNT
========================================== */

app.get("/api/messages/unread-count", requireLogin, (req, res) => {
    try {
        const currentUserId = req.session.userId;

        const result = db.prepare(`
            SELECT COUNT(*) AS unreadCount
            FROM messages m
            JOIN conversations c
                ON c.id = m.conversation_id
            WHERE (c.user_one_id = ? OR c.user_two_id = ?)
            AND m.sender_id != ?
            AND m.is_read = 0
        `).get(
            currentUserId,
            currentUserId,
            currentUserId
        );

        res.json({
            success: true,
            unreadCount: result.unreadCount
        });

    } catch (error) {
        console.error("Unread message count error:", error);

        res.status(500).json({
            success: false,
            message: "Could not count unread messages."
        });
    }
});


// ================================================
// ERROR HANDLER
// ================================================

app.use((error, req, res, next) => {
    console.error("Server error:", error.message);

    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            message: error.code === "LIMIT_FILE_SIZE"
                ? "Image must be 2 MB or smaller."
                : "Image upload failed."
        });
    }

    if (error.message && error.message.includes("Only JPG")) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    res.status(500).json({
        success: false,
        message: "Something went wrong on the server."
    });
});


// ================================================
// SEARCH USERS AND POSTS
// ================================================

app.get("/api/search", requireLogin, (req, res) => {
    try {
        const searchTerm = (req.query.q || "").trim();

        if (searchTerm.length < 2 || searchTerm.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Search must contain between 2 and 50 characters."
            });
        }

        const keyword = `%${searchTerm}%`;

        // Search for users
        const users = db.prepare(`
            SELECT
                id,
                fullname,
                username,
                bio,
                profile_image
            FROM users
            WHERE fullname LIKE ?
               OR username LIKE ?
            ORDER BY fullname ASC
            LIMIT 20
        `).all(keyword, keyword);

        // Search for posts
        const posts = db.prepare(`
            SELECT
                posts.id,
                posts.user_id,
                posts.content,
                posts.image_url,
                posts.created_at,
                users.fullname,
                users.username,
                users.profile_image
            FROM posts
            INNER JOIN users ON posts.user_id = users.id
            WHERE posts.content LIKE ?
            ORDER BY posts.created_at DESC
            LIMIT 20
        `).all(keyword);

        return res.json({
            success: true,
            users,
            posts
        });

    } catch (error) {
        console.error("Search error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while searching."
        });
    }
});

// ================================================
// GET USER NOTIFICATIONS
// ================================================

app.get("/api/notifications", requireLogin, (req, res) => {
    try {
        const userId = req.session.userId;

        const notifications = db.prepare(`
            SELECT
                notifications.id,
                notifications.post_id,
                notifications.type,
                notifications.message,
                notifications.is_read,
                notifications.created_at,
                users.fullname AS sender_name,
                users.username AS sender_username,
                users.profile_image AS sender_image
            FROM notifications
            JOIN users ON notifications.sender_id = users.id
            WHERE notifications.recipient_id = ?
            ORDER BY notifications.created_at DESC
            LIMIT 50
        `).all(userId);

        const unreadCount = db.prepare(`
            SELECT COUNT(*) AS total
            FROM notifications
            WHERE recipient_id = ? AND is_read = 0
        `).get(userId).total;

        res.json({
            success: true,
            notifications,
            unreadCount
        });

    } catch (error) {
        console.error("Get notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Could not load notifications."
        });
    }
});

// ================================================
// MARK NOTIFICATION AS READ
// ================================================

app.post("/api/notifications/:id/read", requireLogin, (req, res) => {
    try {
        const notificationId = validId(req.params.id);
        const userId = req.session.userId;

        if (!notificationId) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const result = db.prepare(`
            UPDATE notifications
            SET is_read = 1
            WHERE id = ? AND recipient_id = ?
        `).run(notificationId, userId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.json({
            success: true,
            message: "Notification marked as read."
        });

    } catch (error) {
        console.error("Mark notification as read error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update notification."
        });
    }
});

// ================================================
// MARK ALL NOTIFICATIONS AS READ
// ================================================

app.post("/api/notifications/read-all", requireLogin, (req, res) => {
    try {
        const userId = req.session.userId;

        db.prepare(`
            UPDATE notifications
            SET is_read = 1
            WHERE recipient_id = ? AND is_read = 0
        `).run(userId);

        res.json({
            success: true,
            message: "All notifications marked as read."
        });

    } catch (error) {
        console.error("Mark all notifications as read error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update notifications."
        });
    }
});

// ================================================
// START SERVER
// ================================================

app.listen(PORT, () => {
    console.log("==================================");
    console.log("UNITE database connection ready!");
    console.log("Likes system ready!");
    console.log("Comments system ready!");
    console.log("Follow system ready!");
    console.log("==================================");
    console.log("UNITE server is running!");
    console.log(`Website: http://localhost:${PORT}`);
    console.log("==================================");
});
