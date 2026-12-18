
/* ==========================================
   UNITE - NOTIFICATIONS JAVASCRIPT
========================================== */

const notificationsList = document.getElementById("notificationsList");

const unreadCountElement = document.getElementById("unreadCount");

const notificationTotal = document.getElementById("notificationTotal");

const markAllReadBtn = document.getElementById("markAllReadBtn");

const navNotificationCount = document.getElementById("mobileNotificationCount");

// Default avatar
const DEFAULT_AVATAR =
    "https://placehold.co/80x80/102C22/A7F3D0?text=U";

// ==========================================
// LOAD NOTIFICATIONS
// ==========================================

async function loadNotifications() {
    try {
        const response = await fetch("/api/notifications", {
            credentials: "same-origin"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not load notifications.");
        }

        updateNotificationCount(data.unreadCount);

        displayNotifications(data.notifications);

    } catch (error) {
        console.error("Notifications error:", error);

        notificationsList.innerHTML = `
            <div class="notifications-error">
                Could not load notifications. Please refresh the page.
            </div>
        `;
    }
}

// ==========================================
// UPDATE UNREAD COUNT
// ==========================================

function updateNotificationCount(count) {
    const total = Number(count) || 0;

    unreadCountElement.textContent = total;

    if (total > 0) {
        navNotificationCount.textContent =
            total > 99 ? "99+" : total;

        navNotificationCount.hidden = false;
    } else {
        navNotificationCount.hidden = true;
    }
}
// ==========================================
// DISPLAY NOTIFICATIONS
// ==========================================

function displayNotifications(notifications) {

    notificationTotal.textContent =
        `${notifications.length} notification${notifications.length === 1 ? "" : "s"}`;

    if (!notifications || notifications.length === 0) {
        notificationsList.innerHTML = `
            <div class="notifications-empty">
                <span class="empty-icon">🔔</span>
                <h3>You're all caught up!</h3>
                <p>You don't have any notifications yet.</p>
            </div>
        `;
        return;
    }

    notificationsList.innerHTML = notifications.map(notification => {

        const icons = {
            post: "📝",
            like: "❤️",
            comment: "💬"
        };

        const avatar = safeImageUrl(notification.sender_image);

        const senderName = escapeHTML(
            notification.sender_name || "Someone"
        );

        const username = escapeHTML(
            notification.sender_username || ""
        );

        const message = escapeHTML(
            notification.message || "interacted with your activity."
        );

        const time = formatNotificationTime(notification.created_at);

        return `
            <article
                class="notification-item ${notification.is_read ? "" : "unread"}"
                data-id="${Number(notification.id)}"
                data-post-id="${Number(notification.post_id) || ""}"
                tabindex="0"
                role="button"
                aria-label="${senderName} ${message}"
            >

                <img
                    class="notification-avatar"
                    src="${avatar}"
                    alt="${senderName}"
                    onerror="this.onerror=null;this.src='${DEFAULT_AVATAR}'"
                >

                <div class="notification-content">

                    <div class="notification-message">
                        <strong>${senderName}</strong>
                        ${message}
                    </div>

                    <div class="notification-time">
                        ${username ? "@" + username + " · " : ""}
                        ${time}
                    </div>

                </div>

                <div class="notification-type">
                    ${icons[notification.type] || "🔔"}
                </div>

            </article>
        `;

    }).join("");
}

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================

async function markNotificationAsRead(notificationId) {
    try {
        const response = await fetch(
            `/api/notifications/${notificationId}/read`,
            {
                method: "POST",
                credentials: "same-origin"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not mark notification as read.");
        }

        await loadNotifications();

    } catch (error) {
        console.error("Mark notification error:", error);
        alert("Could not update this notification.");
    }
}

// ==========================================
// NOTIFICATION CLICK
// ==========================================

notificationsList.addEventListener("click", async (event) => {

    const item = event.target.closest(".notification-item");

    if (!item) return;

    const notificationId = Number(item.dataset.id);
    const postId = item.dataset.postId;

    await markNotificationAsRead(notificationId);

    if (postId) {
        window.location.href =
            `index.html?post=${encodeURIComponent(postId)}`;
    }
});

// Keyboard accessibility
notificationsList.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        const item = event.target.closest(".notification-item");

        if (item) {
            event.preventDefault();
            item.click();
        }
    }
});

// ==========================================
// MARK ALL AS READ
// ==========================================

markAllReadBtn.addEventListener("click", async () => {

    try {
        markAllReadBtn.disabled = true;
        markAllReadBtn.textContent = "Updating...";

        const response = await fetch("/api/notifications/read-all", {
            method: "POST",
            credentials: "same-origin"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not update notifications.");
        }

        await loadNotifications();

    } catch (error) {
        console.error("Mark all notifications error:", error);
        alert("Could not mark all notifications as read.");

    } finally {
        markAllReadBtn.disabled = false;
        markAllReadBtn.textContent = "✓ Mark all as read";
    }
});

// ==========================================
// FORMAT NOTIFICATION TIME
// ==========================================

function formatNotificationTime(dateValue) {

    const date = new Date(dateValue.replace(" ", "T") + "Z");

    if (Number.isNaN(date.getTime())) {
        return "Recently";
    }

    const difference = Date.now() - date.getTime();

    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString();
}

// ==========================================
// SAFE HTML
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

// ==========================================
// SAFE IMAGE URL
// ==========================================

function safeImageUrl(value) {
    if (!value) return DEFAULT_AVATAR;

    try {
        const url = new URL(value, window.location.origin);

        if (
            url.origin === window.location.origin ||
            url.protocol === "https:"
        ) {
            return url.href;
        }
    } catch (error) {
        return DEFAULT_AVATAR;
    }

    return DEFAULT_AVATAR;
}

// ==========================================
// LOGOUT
// ==========================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        try {
            await fetch("/api/logout", {
                method: "POST",
                credentials: "same-origin"
            });

            window.location.href = "login.html";

        } catch (error) {
            console.error("Logout error:", error);
        }
    });
}

// ==========================================
// INITIAL LOAD
// ==========================================

loadNotifications();