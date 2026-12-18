
/* ================================================
   UNITE - SEARCH SYSTEM
   Searches for users and posts
================================================ */

// ================================================
// SEARCH API
// ================================================

async function searchUNITE(searchTerm) {
    const response = await fetch(
        `/api/search?q=${encodeURIComponent(searchTerm)}`,
        {
            credentials: "same-origin"
        }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Search failed.");
    }

    return data;
}

// ================================================
// DISPLAY SEARCH RESULTS
// ================================================

function displayUNITEResults(container, data) {
    container.replaceChildren();

    const users = data.users || [];
    const posts = data.posts || [];

    if (users.length === 0 && posts.length === 0) {
        container.textContent = "No results found.";
        return;
    }

    // USER RESULTS
    if (users.length > 0) {
        const heading = document.createElement("h3");
        heading.textContent = "People";
        container.appendChild(heading);

        users.forEach(user => {
            const card = document.createElement("div");
            card.className = "search-user-card";

            const image = document.createElement("img");
            image.className = "search-user-avatar";
            image.src = user.profile_image ||
                "https://placehold.co/80x80/102C22/A7F3D0?text=U";
            image.alt = "Profile picture";

            image.onerror = function () {
                this.onerror = null;
                this.src =
                    "https://placehold.co/80x80/102C22/A7F3D0?text=U";
            };

            const details = document.createElement("div");
            details.className = "search-user-details";

            const name = document.createElement("h4");
            name.textContent = user.fullname;

            const username = document.createElement("p");
            username.textContent = "@" + user.username;

            const bio = document.createElement("p");
            bio.textContent = user.bio || "No bio available.";

            details.append(name, username, bio);
            card.append(image, details);
            container.appendChild(card);
        });
    }

    // POST RESULTS
    if (posts.length > 0) {
        const heading = document.createElement("h3");
        heading.textContent = "Posts";
        container.appendChild(heading);

        posts.forEach(post => {
            const card = document.createElement("article");
            card.className = "search-post-card";

            const author = document.createElement("strong");
            author.textContent =
                post.fullname + " (@" + post.username + ")";

            const content = document.createElement("p");
            content.textContent = post.content;

            card.append(author, content);

            if (post.image_url) {
                const image = document.createElement("img");
                image.src = post.image_url;
                image.alt = "Post image";
                image.className = "search-post-image";
                card.appendChild(image);
            }

            container.appendChild(card);
        });
    }
}

// ================================================
// NAVIGATION SEARCH
// ================================================

document.addEventListener("DOMContentLoaded", () => {

    const globalForm = document.getElementById("globalSearchForm");
    const globalInput = document.getElementById("globalSearchInput");

    if (globalForm && globalInput) {
        globalForm.addEventListener("submit", async event => {
            event.preventDefault();

            const term = globalInput.value.trim();

            if (term.length < 2) {
                alert("Enter at least 2 characters.");
                return;
            }

            // Navigate to the search results page
            window.location.href =
                `search-results.html?q=${encodeURIComponent(term)}`;
        });
    }

    // ============================================
    // FIND PEOPLE SEARCH
    // ============================================

    const userForm = document.getElementById("userSearchForm");
    const userInput = document.getElementById("userSearchInput");
    const userResults = document.getElementById("userSearchResults");

    if (userForm && userInput && userResults) {

        userForm.addEventListener("submit", async event => {
            event.preventDefault();

            const term = userInput.value.trim();

            if (term.length < 2) {
                userResults.textContent =
                    "Enter at least 2 characters.";
                return;
            }

            userResults.textContent = "Searching...";

            try {
                const data = await searchUNITE(term);

                // Display only people in this section
                displayUNITEResults(userResults, {
                    users: data.users,
                    posts: []
                });

            } catch (error) {
                console.error("User search error:", error);
                userResults.textContent = error.message;
            }
        });
    }
});
