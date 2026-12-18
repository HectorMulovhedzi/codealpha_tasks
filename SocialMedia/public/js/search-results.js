
/* ================================================
   UNITE - SEARCH RESULTS JAVASCRIPT
   Displays matching people and posts
================================================ */

// ================================================
// HTML ELEMENTS
// ================================================

const searchQuery = document.getElementById("searchQuery");
const peopleResults = document.getElementById("peopleResults");
const postResults = document.getElementById("postResults");

const globalSearchForm = document.getElementById("globalSearchForm");
const globalSearchInput = document.getElementById("globalSearchInput");

const defaultAvatar =
    "https://placehold.co/80x80/102C22/A7F3D0?text=U";

// ================================================
// GET SEARCH TERM FROM URL
// ================================================

const urlParams = new URLSearchParams(window.location.search);
const searchTerm = (urlParams.get("q") || "").trim();

if (searchQuery) {
    searchQuery.textContent = searchTerm
        ? `Results for "${searchTerm}"`
        : "Enter something to search.";
}

// Put the current search term in the search bar
if (globalSearchInput) {
    globalSearchInput.value = searchTerm;
}

// ================================================
// SEARCH AGAIN
// ================================================

if (globalSearchForm) {
    globalSearchForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const newTerm = globalSearchInput.value.trim();

        if (newTerm.length < 2) {
            alert("Enter at least 2 characters.");
            return;
        }

        window.location.href =
            `search-results.html?q=${encodeURIComponent(newTerm)}`;
    });
}

// ================================================
// DISPLAY PEOPLE
// ================================================

function displayPeople(users) {

    peopleResults.replaceChildren();

    if (!users || users.length === 0) {
        peopleResults.textContent = "No matching people found.";
        peopleResults.className = "search-empty";
        return;
    }

    users.forEach(user => {

        const card = document.createElement("div");
        card.className = "search-user-card";

        const image = document.createElement("img");
        image.className = "search-user-avatar";
        image.src = user.profile_image || defaultAvatar;
        image.alt = "Profile picture";

        image.onerror = function () {
            this.onerror = null;
            this.src = defaultAvatar;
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

        peopleResults.appendChild(card);
    });
}

// ================================================
// DISPLAY POSTS
// ================================================

function displayPosts(posts) {

    postResults.replaceChildren();

    if (!posts || posts.length === 0) {
        postResults.textContent = "No matching posts found.";
        postResults.className = "search-empty";
        return;
    }

    posts.forEach(post => {

        const card = document.createElement("article");
        card.className = "search-post-card";

        const author = document.createElement("div");
        author.className = "search-post-author";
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

            image.onerror = function () {
                this.remove();
            };

            card.appendChild(image);
        }

        postResults.appendChild(card);
    });
}

// ================================================
// LOAD SEARCH RESULTS
// ================================================

async function loadSearchResults() {

    if (!searchTerm || searchTerm.length < 2) {

        peopleResults.textContent =
            "Enter at least 2 characters to search.";

        postResults.textContent =
            "Enter at least 2 characters to search.";

        return;
    }

    peopleResults.textContent = "Searching for people...";
    postResults.textContent = "Searching for posts...";

    try {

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

        displayPeople(data.users);
        displayPosts(data.posts);

    } catch (error) {

        console.error("Search results error:", error);

        peopleResults.textContent = error.message;
        postResults.textContent = error.message;
    }
}

// ================================================
// START SEARCH
// ================================================

loadSearchResults();
