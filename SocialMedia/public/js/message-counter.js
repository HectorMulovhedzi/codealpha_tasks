
// ==========================================
// UNITE - NAVIGATION MESSAGE COUNTER
// ==========================================

async function updateMessageCounter() {
    const counter = document.getElementById("navMessageCount");

    if (!counter) return;

    try {
        const response = await fetch("/api/messages/unread-count", {
            credentials: "same-origin"
        });

        if (response.status === 401) {
            counter.hidden = true;
            return;
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
            return;
        }

        const count = Number(data.unreadCount) || 0;

        counter.textContent = count > 99 ? "99+" : count;
        counter.hidden = count === 0;

    } catch (error) {
        console.error("Message counter error:", error);
    }
}

// Update immediately
updateMessageCounter();

// Check for new messages every 5 seconds
setInterval(updateMessageCounter, 5000);
