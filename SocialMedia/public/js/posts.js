
// ================================================
// UNITE - POSTS SYSTEM
// Create, display, upload, delete and refresh posts
// ================================================

const createPostForm = document.getElementById("createPostForm");
const postContent = document.getElementById("postContent");
const postImage = document.getElementById("postImage");
const postsContainer = document.getElementById("postsContainer");
const feedFilter = document.getElementById("feedFilter");

// Image preview elements
const previewContainer = document.getElementById("postImagePreviewContainer");
const previewImage = document.getElementById("postImagePreview");
const removeImageButton = document.getElementById("removePostImage");

// ================================================
// IMAGE PREVIEW
// ================================================

let selectedImagePreviewURL = null;

if (postImage) {
    postImage.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG, WEBP or GIF image.");
            this.value = "";
            return;
        }

        // Match the server's 2 MB upload limit
        if (file.size > 2 * 1024 * 1024) {
            alert("Your image must be smaller than 2 MB.");
            this.value = "";
            return;
        }

        // Remove previous preview URL
        if (selectedImagePreviewURL) {
            URL.revokeObjectURL(selectedImagePreviewURL);
        }

        selectedImagePreviewURL = URL.createObjectURL(file);

        if (previewImage) {
            previewImage.src = selectedImagePreviewURL;
        }

        if (previewContainer) {
            previewContainer.hidden = false;
        }
    });
}

// ================================================
// REMOVE SELECTED IMAGE
// ================================================

if (removeImageButton) {
    removeImageButton.addEventListener("click", function () {
        if (postImage) {
            postImage.value = "";
        }

        if (selectedImagePreviewURL) {
            URL.revokeObjectURL(selectedImagePreviewURL);
            selectedImagePreviewURL = null;
        }

        if (previewImage) {
            previewImage.src = "";
        }

        if (previewContainer) {
            previewContainer.hidden = true;
        }
    });
}

// ================================================
// CLEAR IMAGE PREVIEW
// ================================================

function clearPostImagePreview() {
    if (postImage) {
        postImage.value = "";
    }

    if (selectedImagePreviewURL) {
        URL.revokeObjectURL(selectedImagePreviewURL);
        selectedImagePreviewURL = null;
    }

    if (previewImage) {
        previewImage.src = "";
    }

    if (previewContainer) {
        previewContainer.hidden = true;
    }
}

// ================================================
// LOAD POSTS
// ================================================

async function loadPosts() {
    if (!postsContainer) return;

    try {
        postsContainer.innerHTML = `
            <div class="empty-feed card">
                <p>Loading posts...</p>
            </div>
        `;

        const response = await fetch("/api/posts");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not load posts.");
        }

        displayPosts(data.posts || []);
        updateFeedStatistics(data.posts || []);

    } catch (error) {
        console.error("Load posts error:", error);

        postsContainer.innerHTML = `
            <div class="empty-feed card">
                <h3>Unable to load posts</h3>
                <p>Please refresh the page and try again.</p>
            </div>
        `;
    }
}

// ================================================
// DISPLAY POSTS
// ================================================

function displayPosts(posts) {
    if (!postsContainer) return;

    postsContainer.innerHTML = "";

    if (!posts || posts.length === 0) {
        postsContainer.innerHTML = `
            <div class="empty-feed card">
                <h3>No posts yet</h3>
                <p>Be the first to share something with the UNITE community!</p>
            </div>
        `;
        return;
    }

    // Popular feed sorting
    if (feedFilter && feedFilter.value === "popular") {
        posts.sort((a, b) => b.likes_count - a.likes_count);
    }

    posts.forEach(post => {
        const postCard = document.createElement("article");
        postCard.className = "post-card card";
        postCard.dataset.postId = post.id;

        // POST HEADER
        const postHeader = document.createElement("div");
        postHeader.className = "post-header";

        const authorInfo = document.createElement("div");
        authorInfo.className = "post-author";

        const avatar = document.createElement("img");
        avatar.className = "post-avatar";
        avatar.alt = "Profile picture";

        avatar.src = post.profile_image ||
            "https://placehold.co/80x80/102C22/A7F3D0?text=U";

        avatar.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/80x80/102C22/A7F3D0?text=U";
        };

        const authorDetails = document.createElement("div");
        authorDetails.className = "post-author-details";

        const authorName = document.createElement("h4");
        authorName.textContent = post.fullname || "UNITE Member";

        const username = document.createElement("span");
        username.textContent = "@" + (post.username || "member");

        const postDate = document.createElement("small");
        postDate.textContent = formatPostDate(post.created_at);

        authorDetails.append(authorName, username, postDate);
        authorInfo.append(avatar, authorDetails);
        postHeader.appendChild(authorInfo);
        postCard.appendChild(postHeader);

        // POST CONTENT
        if (post.content) {
            const content = document.createElement("p");
            content.className = "post-content";
            content.textContent = post.content;
            postCard.appendChild(content);
        }

        // POST IMAGE
        if (post.image_url) {
            const imageWrapper = document.createElement("div");
            imageWrapper.className = "post-image-wrapper";

            const image = document.createElement("img");
            image.className = "post-image";
            image.src = post.image_url;
            image.alt = "Post image";
            image.loading = "lazy";

            image.onerror = function () {
                imageWrapper.remove();
            };

            imageWrapper.appendChild(image);
            postCard.appendChild(imageWrapper);
        }

        // INTERACTIONS
        if (typeof renderPostInteractions === "function") {
            renderPostInteractions(post, postCard);
        } else {
            const stats = document.createElement("div");
            stats.className = "post-stats";

            stats.textContent =
                `${post.likes_count || 0} likes · ` +
                `${post.comments_count || 0} comments`;

            postCard.appendChild(stats);
        }

        // DELETE BUTTON
        if (
            window.currentUser &&
            Number(window.currentUser.id) === Number(post.user_id)
        ) {
            const deleteWrapper = document.createElement("div");
            deleteWrapper.className = "post-delete-wrapper";

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-post-btn";
            deleteButton.type = "button";
            deleteButton.textContent = "Delete post";

            deleteButton.addEventListener("click", () => {
                deletePost(post.id);
            });

            deleteWrapper.appendChild(deleteButton);
            postCard.appendChild(deleteWrapper);
        }

        postsContainer.appendChild(postCard);
    });
}

// ================================================
// CREATE POST WITH IMAGE UPLOAD
// ================================================

if (createPostForm) {
    createPostForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const content = postContent.value.trim();
        const selectedFile = postImage ? postImage.files[0] : null;

        if (!content && !selectedFile) {
            alert("Please write something or add an image.");
            return;
        }

        const submitButton = createPostForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Publishing...";
        }

        try {
            // FormData sends the actual image file
            const formData = new FormData();

            formData.append("content", content);

            if (selectedFile) {
                formData.append("postImage", selectedFile);
            }

            const response = await fetch("/api/posts", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not publish post.");
            }

            createPostForm.reset();
            clearPostImagePreview();

            await loadPosts();

            alert("Your post has been published!");

        } catch (error) {
            console.error("Create post error:", error);
            alert(error.message);

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Create Post";
            }
        }
    });
}

// ================================================
// DELETE POST
// ================================================

async function deletePost(postId) {
    const confirmed = confirm("Are you sure you want to delete this post?");

    if (!confirmed) return;

    try {
        const response = await fetch(`/api/posts/${postId}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not delete post.");
        }

        await loadPosts();

    } catch (error) {
        console.error("Delete post error:", error);
        alert(error.message);
    }
}

// ================================================
// FORMAT POST DATE
// ================================================

function formatPostDate(dateValue) {
    if (!dateValue) return "";

    const date = new Date(
        dateValue.includes("T")
            ? dateValue
            : dateValue.replace(" ", "T") + "Z"
    );

    if (Number.isNaN(date.getTime())) {
        return dateValue;
    }

    return date.toLocaleString("en-ZA", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

// ================================================
// UPDATE FEED STATISTICS
// ================================================

function updateFeedStatistics(posts) {
    const postCount = document.getElementById("postCount");

    if (postCount) {
        postCount.textContent = posts.length;
    }
}

// ================================================
// FEED FILTER
// ================================================

if (feedFilter) {
    feedFilter.addEventListener("change", loadPosts);
}

// ================================================
// INITIALISE POSTS
// ================================================

document.addEventListener("DOMContentLoaded", async () => {
    if (typeof checkAuth === "function") {
        await checkAuth();
    }

    await loadPosts();
});
