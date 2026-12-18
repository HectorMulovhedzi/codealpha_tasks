
// ================================================
// UNITE - SOCIAL INTERACTIONS
// Likes, Comments and Follow System
// ================================================

function renderPostInteractions(post, postCard) {
    const interactionContainer = document.createElement("div");
    interactionContainer.className = "post-interactions";

    // ============================================
    // POST STATISTICS
    // ============================================

    const stats = document.createElement("div");
    stats.className = "post-stats";

    const likesCount = document.createElement("span");
    likesCount.className = "likes-count";
    likesCount.textContent = `${Number(post.likes_count) || 0} likes`;

    const commentsCount = document.createElement("span");
    commentsCount.className = "comments-count";
    commentsCount.textContent = `${Number(post.comments_count) || 0} comments`;

    stats.append(likesCount, commentsCount);
    interactionContainer.appendChild(stats);

    // ============================================
    // BUTTONS
    // ============================================

    const buttons = document.createElement("div");
    buttons.className = "interaction-buttons";

    // ============================================
    // LIKE / UNLIKE
    // ============================================

    const likeButton = document.createElement("button");
    likeButton.type = "button";
    likeButton.className = "interaction-btn like-btn";

    let isLiked = Number(post.liked_by_user) === 1;

    function updateLikeButton() {
        likeButton.textContent = isLiked ? "♥ Liked" : "♡ Like";
        likeButton.classList.toggle("liked", isLiked);
        likeButton.setAttribute("aria-pressed", String(isLiked));
    }

    updateLikeButton();

    likeButton.addEventListener("click", async () => {
        if (likeButton.disabled) return;

        likeButton.disabled = true;

        try {
            const response = await fetch(`/api/posts/${post.id}/like`, {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || `Request failed (${response.status}).`);
            }

            isLiked = Boolean(data.liked);

            likesCount.textContent = `${Number(data.likesCount)} likes`;

            updateLikeButton();

        } catch (error) {
            console.error("Like request failed:", error);
            alert(error.message || "Unable to like this post. Please try again.");
        } finally {
            likeButton.disabled = false;
        }
    });

    buttons.appendChild(likeButton);

    // ============================================
    // COMMENTS BUTTON
    // ============================================

    const commentButton = document.createElement("button");
    commentButton.type = "button";
    commentButton.className = "interaction-btn comment-btn";
    commentButton.textContent = "💬 Comment";

    buttons.appendChild(commentButton);

    // ============================================
    // FOLLOW BUTTON
    // ============================================

    const currentUser = window.currentUser;

    if (currentUser && Number(currentUser.id) !== Number(post.user_id)) {
        const followButton = document.createElement("button");
        followButton.type = "button";
        followButton.className = "interaction-btn follow-btn";

        let isFollowing = Number(post.is_following_author) === 1;

        function updateFollowButton() {
            followButton.textContent = isFollowing ? "Following" : "+ Follow";
            followButton.classList.toggle("following", isFollowing);
        }

        updateFollowButton();

        followButton.addEventListener("click", async () => {
            if (followButton.disabled) return;

            followButton.disabled = true;

            try {
                const response = await fetch(`/api/users/${post.user_id}/follow`, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Accept": "application/json"
                    }
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Could not update follow.");
                }

                isFollowing = Boolean(data.following);
                updateFollowButton();

            } catch (error) {
                console.error("Follow error:", error);
                alert(error.message);
            } finally {
                followButton.disabled = false;
            }
        });

        buttons.appendChild(followButton);
    }

    interactionContainer.appendChild(buttons);

    // ============================================
    // COMMENTS SECTION
    // ============================================

    const commentsSection = document.createElement("div");
    commentsSection.className = "comments-section";
    commentsSection.hidden = true;

    const commentsList = document.createElement("div");
    commentsList.className = "comments-list";

    const commentForm = document.createElement("form");
    commentForm.className = "comment-form";

    const commentInput = document.createElement("input");
    commentInput.type = "text";
    commentInput.className = "comment-input";
    commentInput.placeholder = "Write a comment...";
    commentInput.maxLength = 1000;
    commentInput.required = true;
    commentInput.autocomplete = "off";

    const sendButton = document.createElement("button");
    sendButton.type = "submit";
    sendButton.className = "send-comment-btn";
    sendButton.textContent = "Send";

    commentForm.append(commentInput, sendButton);
    commentsSection.append(commentsList, commentForm);

    interactionContainer.appendChild(commentsSection);
    postCard.appendChild(interactionContainer);

    // ============================================
    // LOAD COMMENTS
    // ============================================

    async function loadComments() {
        commentsList.textContent = "Loading comments...";

        try {
            const response = await fetch(
                `/api/posts/${post.id}/comments`,
                {
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not load comments.");
            }

            commentsList.innerHTML = "";

            if (!data.comments || data.comments.length === 0) {
                const emptyMessage = document.createElement("p");
                emptyMessage.className = "no-comments";
                emptyMessage.textContent = "No comments yet. Start the conversation!";
                commentsList.appendChild(emptyMessage);
                return;
            }

            data.comments.forEach(comment => {
                const item = document.createElement("div");
                item.className = "comment-item";

                const header = document.createElement("div");
                header.className = "comment-header";

                const name = document.createElement("strong");
                name.textContent = comment.fullname || "UNITE Member";

                const username = document.createElement("span");
                username.textContent = "@" + (comment.username || "member");

                header.append(name, username);

                const content = document.createElement("p");
                content.textContent = comment.content;

                const date = document.createElement("small");
                date.textContent = formatCommentDate(comment.created_at);

                item.append(header, content, date);
                commentsList.appendChild(item);
            });

        } catch (error) {
            console.error("Load comments error:", error);
            commentsList.textContent = error.message;
        }
    }

    // ============================================
    // OPEN / CLOSE COMMENTS
    // ============================================

    commentButton.addEventListener("click", async () => {
        commentsSection.hidden = !commentsSection.hidden;

        if (!commentsSection.hidden) {
            await loadComments();
            commentInput.focus();
        }
    });

    // ============================================
    // ADD COMMENT
    // ============================================

    commentForm.addEventListener("submit", async event => {
        event.preventDefault();

        const content = commentInput.value.trim();

        if (!content) return;

        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        try {
            const response = await fetch(
                `/api/posts/${post.id}/comments`,
                {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({ content })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not add comment.");
            }

            commentInput.value = "";

            const count = Number(
                commentsCount.textContent.split(" ")[0]
            ) || 0;

            commentsCount.textContent = `${count + 1} comments`;

            await loadComments();

        } catch (error) {
            console.error("Add comment error:", error);
            alert(error.message);
        } finally {
            sendButton.disabled = false;
            sendButton.textContent = "Send";
        }
    });
}

// ================================================
// FORMAT COMMENT DATE
// ================================================

function formatCommentDate(dateValue) {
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
