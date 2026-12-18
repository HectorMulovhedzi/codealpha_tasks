
/* ==========================================
   UNITE PROFILE JAVASCRIPT
   Loads, edits and saves user profiles
========================================== */

// ==========================================
// HTML ELEMENTS
// ==========================================

// Only run this script on the profile page
if (document.getElementById("profilePosts")) {

const profilePicture = document.getElementById("profilePicture");
const profileFullname = document.getElementById("profileFullname");
const profileUsername = document.getElementById("profileUsername");
const profileBio = document.getElementById("profileBio");
const profileJoined = document.getElementById("profileJoined");

const postsCount = document.getElementById("postsCount");
const followersCount = document.getElementById("followersCount");
const followingCount = document.getElementById("followingCount");

const profilePosts = document.getElementById("profilePosts");

const editProfileButton = document.getElementById("editProfileButton");
const editProfileModal = document.getElementById("editProfileModal");
const closeEditModal = document.getElementById("closeEditModal");
const cancelEdit = document.getElementById("cancelEdit");

const editProfileForm = document.getElementById("editProfileForm");

const editFullname = document.getElementById("editFullname");
const editUsername = document.getElementById("editUsername");
const editBio = document.getElementById("editBio");

const profileImageInput = document.getElementById("profileImageInput");
const imagePreview = document.getElementById("imagePreview");

const profileMessage = document.getElementById("profileMessage");
const saveProfileButton = document.getElementById("saveProfileButton");

// Current profile image
let currentProfileImage = "";

// Selected image file
let selectedProfileImage = null;

// ==========================================
// DEFAULT PROFILE IMAGE
// ==========================================

const defaultProfileImage =
    "https://placehold.co/160x160/102C22/34D399?text=U";

// ==========================================
// LOAD PROFILE
// ==========================================

async function loadProfile() {

    try {

        const response = await fetch("/api/profile");

        const result = await response.json();

        if (response.status === 401) {
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(result.message || "Could not load profile.");
        }

        const user = result.user;
        const stats = result.stats;

        // Display user information
        profileFullname.textContent = user.fullname;
        profileUsername.textContent = "@" + user.username;

        profileBio.textContent =
            user.bio || "No biography added yet.";

        // Display profile image
        currentProfileImage =
            user.profile_image || "";

        const imageUrl = currentProfileImage
            ? currentProfileImage
            : defaultProfileImage;

        profilePicture.src = imageUrl;
        imagePreview.src = imageUrl;

        // Display account creation date
        if (user.created_at) {

            const joinedDate = new Date(user.created_at);

            if (!Number.isNaN(joinedDate.getTime())) {
                profileJoined.textContent =
                    "Member since " +
                    joinedDate.toLocaleDateString("en-ZA", {
                        month: "long",
                        year: "numeric"
                    });
            }

        }

        // Display statistics
        postsCount.textContent = stats.posts;
        followersCount.textContent = stats.followers;
        followingCount.textContent = stats.following;

        // Fill edit form
        editFullname.value = user.fullname;
        editUsername.value = user.username;
        editBio.value = user.bio || "";

        // Display posts
        displayPosts(result.posts);

    } catch (error) {

        console.error("Profile loading error:", error);

        profileFullname.textContent = "Unable to load profile";
        profilePosts.textContent = error.message;

    }

}

// ==========================================
// DISPLAY USER POSTS
// ==========================================

function displayPosts(posts) {

    profilePosts.innerHTML = "";

    if (!posts || posts.length === 0) {

        profilePosts.innerHTML = `
            <div class="empty-posts">
                <div class="empty-post-icon">✦</div>
                <h3>No posts yet</h3>
                <p>Your posts will appear here when you share something.</p>
                <a href="index.html">Create your first post</a>
            </div>
        `;

        return;

    }

    posts.forEach(function (post) {

        const postCard = document.createElement("article");
        postCard.className = "profile-post-card";

        const postContent = document.createElement("p");
        postContent.className = "profile-post-content";
        postContent.textContent = post.content || "";

        postCard.appendChild(postContent);

        // Display post image if available
        if (post.image_url) {

            const postImage = document.createElement("img");

            postImage.src = post.image_url;
            postImage.alt = "Post image";
            postImage.className = "profile-post-image";

            postCard.appendChild(postImage);

        }

        // Post date
        const postDate = document.createElement("small");
        postDate.className = "profile-post-date";

        if (post.created_at) {

            const date = new Date(post.created_at);

            if (!Number.isNaN(date.getTime())) {
                postDate.textContent = date.toLocaleDateString("en-ZA");
            }

        }

        postCard.appendChild(postDate);

        // Post statistics
        const postStats = document.createElement("div");
        postStats.className = "profile-post-stats";

        const likes = document.createElement("span");
        likes.textContent = "♥ " + post.likes_count;

        const comments = document.createElement("span");
        comments.textContent = "◯ " + post.comments_count;

        postStats.appendChild(likes);
        postStats.appendChild(comments);

        postCard.appendChild(postStats);

        profilePosts.appendChild(postCard);

    });

}

// ==========================================
// OPEN EDIT PROFILE MODAL
// ==========================================

editProfileButton.addEventListener("click", function () {

    profileMessage.textContent = "";

    selectedProfileImage = null;
    profileImageInput.value = "";

    imagePreview.src = currentProfileImage || defaultProfileImage;

    editProfileModal.classList.add("active");

});

// ==========================================
// CLOSE EDIT PROFILE MODAL
// ==========================================

function closeModal() {

    editProfileModal.classList.remove("active");

    profileMessage.textContent = "";

    selectedProfileImage = null;
    profileImageInput.value = "";

}

closeEditModal.addEventListener("click", closeModal);

cancelEdit.addEventListener("click", closeModal);

// Close when clicking outside the modal
editProfileModal.addEventListener("click", function (event) {

    if (event.target === editProfileModal) {
        closeModal();
    }

});

// ==========================================
// PROFILE IMAGE PREVIEW
// ==========================================

profileImageInput.addEventListener("change", function () {

    const file = profileImageInput.files[0];

    if (!file) {
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {

        alert("Please select a JPG, PNG, WEBP or GIF image.");

        profileImageInput.value = "";
        selectedProfileImage = null;

        return;

    }

    if (file.size > 2 * 1024 * 1024) {

        alert("Your profile picture must be smaller than 2 MB.");

        profileImageInput.value = "";
        selectedProfileImage = null;

        return;

    }

    selectedProfileImage = file;

    const previewUrl = URL.createObjectURL(file);

    imagePreview.src = previewUrl;

});

// ==========================================
// SAVE PROFILE
// ==========================================

editProfileForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    profileMessage.textContent = "";

    const fullname = editFullname.value.trim();
    const username = editUsername.value.trim().toLowerCase();
    const bio = editBio.value.trim();

    // Validate full name
    if (!fullname) {

        profileMessage.style.color = "#FCA5A5";
        profileMessage.textContent = "Please enter your full name.";

        return;

    }

    // Validate username
    if (!/^[a-z0-9_]{1,30}$/.test(username)) {

        profileMessage.style.color = "#FCA5A5";
        profileMessage.textContent =
            "Username must use letters, numbers or underscores.";

        return;

    }

    // Validate bio
    if (bio.length > 250) {

        profileMessage.style.color = "#FCA5A5";
        profileMessage.textContent =
            "Your biography cannot exceed 250 characters.";

        return;

    }

    // Prepare form data
    const formData = new FormData();

    formData.append("fullname", fullname);
    formData.append("username", username);
    formData.append("bio", bio);

    if (selectedProfileImage) {
        formData.append("profileImage", selectedProfileImage);
    }

    saveProfileButton.disabled = true;
    saveProfileButton.textContent = "Saving...";

    try {

        const response = await fetch("/api/profile", {

            method: "PUT",
            body: formData

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not update profile.");
        }

        profileMessage.style.color = "#34D399";
        profileMessage.textContent = "Profile updated successfully!";

        selectedProfileImage = null;

        await loadProfile();

        setTimeout(function () {
            closeModal();
        }, 700);

    } catch (error) {

        profileMessage.style.color = "#FCA5A5";
        profileMessage.textContent = error.message;

    } finally {

        saveProfileButton.disabled = false;
        saveProfileButton.textContent = "Save Changes";

    }

});

// ==========================================
// START PROFILE PAGE
// ==========================================

loadProfile();

}
