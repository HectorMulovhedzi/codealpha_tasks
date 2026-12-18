
// ==========================================
// UNITE - GLOBAL NOTIFICATION COUNTER
// ==========================================

async function loadNotificationCounter() {
    try {
        const response = await fetch("/api/notifications", {
            credentials: "same-origin"
        });

        if (!response.ok) return;

        const data = await response.json();

        if (!data.success) return;

        const count = Number(data.unreadCount) || 0;

        // Homepage sidebar counter
        const sidebarBadge = document.getElementById(
            "sidebarNotificationCount"
        );

        // Mobile navigation counter
const mobileBadge = document.getElementById(
    "mobileNotificationCount"
);

if (mobileBadge) {
    mobileBadge.textContent = count > 99 ? "99+" : count;
    mobileBadge.hidden = count === 0;
}


        if (sidebarBadge) {
            sidebarBadge.textContent = count > 99 ? "99+" : count;
            sidebarBadge.hidden = count === 0;
        }

    } catch (error) {
        console.error("Notification counter error:", error);
    }
}

// Load immediately
loadNotificationCounter();

// Refresh every 10 seconds
setInterval(loadNotificationCounter, 10000);
