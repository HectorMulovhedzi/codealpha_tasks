
// ==========================================
// UNITE - PRIVATE MESSAGING JAVASCRIPT
// ==========================================

// ==========================================
// HTML ELEMENTS
// ==========================================

const conversationsList = document.getElementById("conversationsList");
const messagesList = document.getElementById("messagesList");
const chatWelcome = document.getElementById("chatWelcome");
const activeChat = document.getElementById("activeChat");

const chatUserImage = document.getElementById("chatUserImage");
const chatUserName = document.getElementById("chatUserName");
const chatUsername = document.getElementById("chatUsername");

const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendMessageBtn = document.getElementById("sendMessageBtn");

const conversationSearch = document.getElementById("conversationSearch");

// ==========================================
// STATE
// ==========================================

let currentUser = null;
let conversations = [];
let activeConversationId = null;
let activeOtherUserId = null;

// ==========================================
// API REQUEST HELPER
// ==========================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
            ...(options.headers || {}),
            ...(options.body instanceof FormData
                ? {}
                : { "Content-Type": "application/json" })
        }
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || data.success === false) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// ==========================================
// LOAD LOGGED-IN USER
// ==========================================

async function loadCurrentUser() {
    try {
        const data = await apiRequest("/api/me");

        if (!data.user) {
            window.location.href = "login.html";
            return false;
        }

        currentUser = data.user;
        return true;

    } catch (error) {
        console.error("User loading error:", error);
        window.location.href = "login.html";
        return false;
    }
}

// ==========================================
// LOAD CONVERSATIONS
// ==========================================

async function loadConversations() {
    try {
        const data = await apiRequest("/api/conversations");

        conversations = data.conversations || [];

        renderConversations(conversations);

    } catch (error) {
        console.error("Conversations error:", error);

        conversationsList.innerHTML = `
            <div class="empty-conversations">
                Could not load conversations.
            </div>
        `;
    }
}

// ==========================================
// RENDER CONVERSATIONS
// ==========================================


function renderConversations(items) {
    if (!items.length) {
        conversationsList.innerHTML = `
            <div class="empty-conversations">
                <p>No conversations yet.</p>
                <p>Start chatting with someone in UNITE.</p>
            </div>
        `;
        return;
    }

    conversationsList.innerHTML = "";

    items.forEach(conversation => {
        const item = document.createElement("div");

        item.className = "conversation-item";

        if (Number(conversation.id) === Number(activeConversationId)) {
            item.classList.add("active");
        }

        // Person's name
        const name = document.createElement("h3");
        name.className = "conversation-name";
        name.textContent = conversation.other_fullname || "UNITE User";

        // Unread message counter
        const unreadCount = Number(conversation.unread_count) || 0;

        item.appendChild(name);

        if (unreadCount > 0) {
            const badge = document.createElement("span");

            badge.className = "unread-badge";
            badge.textContent = unreadCount > 99 ? "99+" : unreadCount;

            item.appendChild(badge);
        }

        // Open conversation when clicked
        item.addEventListener("click", () => {
            openConversation(conversation);
        });

        conversationsList.appendChild(item);
    });
}

// ==========================================
// OPEN CONVERSATION
// ==========================================

async function openConversation(conversation) {
    activeConversationId = Number(conversation.id);
    activeOtherUserId = Number(conversation.other_user_id);

    chatWelcome.hidden = true;
    activeChat.hidden = false;

    chatUserName.textContent = conversation.other_fullname || "UNITE User";
    chatUsername.textContent = conversation.other_username
        ? "@" + conversation.other_username
        : "";

    chatUserImage.src = safeImageUrl(conversation.other_profile_image);
    chatUserImage.onerror = () => {
        chatUserImage.onerror = null;
        chatUserImage.src = createAvatarPlaceholder();
    };

    renderConversations(conversations);

    await loadMessages();

    try {
        await apiRequest(`/api/conversations/${activeConversationId}/read`, {
            method: "POST",
            body: JSON.stringify({})
        });

        await loadConversations();

    } catch (error) {
        console.error("Read status error:", error);
    }

    messageInput.focus();
}

// ==========================================
// LOAD MESSAGES
// ==========================================

async function loadMessages() {
    if (!activeConversationId) return;

    const conversationId = activeConversationId;

    try {
        const data = await apiRequest(
            `/api/conversations/${conversationId}/messages`
        );

        if (conversationId !== activeConversationId) return;

        renderMessages(data.messages || []);

    } catch (error) {
        console.error("Messages error:", error);

        messagesList.innerHTML = `
            <div class="empty-chat">
                Could not load messages.
            </div>
        `;
    }
}

// ==========================================
// RENDER MESSAGES
// ==========================================

function renderMessages(messages) {
    messagesList.innerHTML = "";

    if (!messages.length) {
        messagesList.innerHTML = `
            <div class="empty-chat">
                <p>No messages yet.</p>
                <p>Start the conversation!</p>
            </div>
        `;
        return;
    }

    messages.forEach(message => {
        const messageElement = document.createElement("div");

        const isSent = Number(message.sender_id) === Number(currentUser.id);

        messageElement.className = isSent
            ? "message sent"
            : "message received";

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";
        bubble.textContent = message.content;

        const time = document.createElement("span");
        time.className = "message-time";
        time.textContent = formatMessageTime(message.created_at);

        messageElement.append(bubble, time);
        messagesList.appendChild(messageElement);
    });

    messagesList.scrollTop = messagesList.scrollHeight;
}

// ==========================================
// SEND MESSAGE
// ==========================================

messageForm.addEventListener("submit", async event => {
    event.preventDefault();

    const content = messageInput.value.trim();

    if (!content || !activeConversationId) return;

    const conversationId = activeConversationId;

    sendMessageBtn.disabled = true;

    try {
        await apiRequest(
            `/api/conversations/${conversationId}/messages`,
            {
                method: "POST",
                body: JSON.stringify({ content })
            }
        );

        messageInput.value = "";

        await loadMessages();
        await loadConversations();

    } catch (error) {
        alert(error.message);
    } finally {
        sendMessageBtn.disabled = false;
        messageInput.focus();
    }
});

// ==========================================
// SEARCH CONVERSATIONS
// ==========================================

conversationSearch.addEventListener("input", () => {
    const searchTerm = conversationSearch.value.toLowerCase().trim();

    const filtered = conversations.filter(conversation => {
        return (
            (conversation.other_fullname || "").toLowerCase().includes(searchTerm) ||
            (conversation.other_username || "").toLowerCase().includes(searchTerm)
        );
    });

    renderConversations(filtered);
});

// ==========================================
// IMAGE HELPERS
// ==========================================

function safeImageUrl(imageUrl) {
    if (!imageUrl) return createAvatarPlaceholder();

    const value = String(imageUrl).trim();

    if (
        value.startsWith("/uploads/") &&
        !value.includes("..") &&
        !value.includes("\\")
    ) {
        return value;
    }

    if (/^https?:\/\//i.test(value)) {
        try {
            const parsed = new URL(value);

            if (parsed.protocol === "http:" || parsed.protocol === "https:") {
                return parsed.href;
            }
        } catch {
            return createAvatarPlaceholder();
        }
    }

    return createAvatarPlaceholder();
}

function createAvatarPlaceholder() {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
            <rect width="100" height="100" fill="#123B2C"/>
            <circle cx="50" cy="37" r="19" fill="#34D399"/>
            <path d="M15 100c2-23 15-35 35-35s33 12 35 35" fill="#34D399"/>
        </svg>
    `;

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// ==========================================
// FORMAT MESSAGE TIME
// ==========================================

function formatMessageTime(dateValue) {
    if (!dateValue) return "";

    const date = new Date(dateValue.replace(" ", "T") + "Z");

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// ==========================================
// INITIALIZE MESSAGES PAGE
// ==========================================

async function initializeMessages() {
    const loggedIn = await loadCurrentUser();

    if (!loggedIn) return;

    await loadConversations();
}

initializeMessages();

// ==========================================
// NEW MESSAGE MODAL
// ==========================================

const newMessageBtn = document.getElementById("newMessageBtn");
const newMessageModal = document.getElementById("newMessageModal");
const closeNewMessageBtn = document.getElementById("closeNewMessageBtn");

const newMessageSearch = document.getElementById("newMessageSearch");
const newMessageResults = document.getElementById("newMessageResults");

// ==========================================
// OPEN AND CLOSE MODAL
// ==========================================

newMessageBtn.addEventListener("click", () => {
    newMessageModal.hidden = false;
    newMessageSearch.value = "";
    newMessageResults.innerHTML = `
        <p class="search-instruction">
            Enter at least 2 characters to find users.
        </p>
    `;
    newMessageSearch.focus();
});

closeNewMessageBtn.addEventListener("click", () => {
    newMessageModal.hidden = true;
});

newMessageModal.addEventListener("click", event => {
    if (event.target === newMessageModal) {
        newMessageModal.hidden = true;
    }
});

// ==========================================
// SEARCH FOR USERS
// ==========================================

let userSearchTimeout;

newMessageSearch.addEventListener("input", () => {
    clearTimeout(userSearchTimeout);

    const searchTerm = newMessageSearch.value.trim();

    if (searchTerm.length < 2) {
        newMessageResults.innerHTML = `
            <p class="search-instruction">
                Enter at least 2 characters to find users.
            </p>
        `;
        return;
    }

    newMessageResults.innerHTML = `
        <p class="search-instruction">Searching for users...</p>
    `;

    userSearchTimeout = setTimeout(() => {
        searchUsersForMessage(searchTerm);
    }, 350);
});

// ==========================================
// FETCH USERS FROM BACKEND
// ==========================================

async function searchUsersForMessage(searchTerm) {
    try {
        const data = await apiRequest(
            `/api/users/search?q=${encodeURIComponent(searchTerm)}`
        );

        if (newMessageSearch.value.trim() !== searchTerm) return;

        renderNewMessageUsers(data.users || []);

    } catch (error) {
        console.error("User search error:", error);

        newMessageResults.innerHTML = `
            <p class="search-instruction">
                Could not search users. Please try again.
            </p>
        `;
    }
}

// ==========================================
// DISPLAY SEARCH RESULTS
// ==========================================

function renderNewMessageUsers(users) {
    newMessageResults.innerHTML = "";

    if (!users.length) {
        newMessageResults.innerHTML = `
            <p class="search-instruction">
                No users found.
            </p>
        `;
        return;
    }

    users.forEach(user => {
        const result = document.createElement("div");
        result.className = "new-user-result";

        const avatar = document.createElement("img");
        avatar.src = safeImageUrl(user.profile_image);
        avatar.alt = "Profile";
        avatar.onerror = () => {
            avatar.onerror = null;
            avatar.src = createAvatarPlaceholder();
        };

        const details = document.createElement("div");
        details.className = "new-user-details";

        const fullname = document.createElement("h3");
        fullname.textContent = user.fullname || "UNITE User";

        const username = document.createElement("p");
        username.textContent = user.username
            ? "@" + user.username
            : "";

        details.append(fullname, username);

        const startButton = document.createElement("button");
        startButton.type = "button";
        startButton.textContent = "Message";

        startButton.addEventListener("click", () => {
            startConversation(user.id);
        });

        result.append(avatar, details, startButton);

        newMessageResults.appendChild(result);
    });
}

// ==========================================
// START A NEW CONVERSATION
// ==========================================

async function startConversation(userId) {
    try {
        const data = await apiRequest("/api/conversations", {
            method: "POST",
            body: JSON.stringify({
                userId: Number(userId)
            })
        });

        const conversationId = Number(data.conversationId);

        newMessageModal.hidden = true;

        await loadConversations();

        const conversation = conversations.find(item =>
            Number(item.id) === conversationId
        );

        if (conversation) {
            await openConversation(conversation);
        } else {
            alert("Conversation created, but could not open it.");
        }

    } catch (error) {
        console.error("Start conversation error:", error);
        alert(error.message || "Could not start conversation.");
    }
}

