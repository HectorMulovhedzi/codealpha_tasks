
// ==========================================
// UNITE - AUTHENTICATION
// Handles login status and logout
// ==========================================

// Store the currently logged-in user
window.currentUser = null;

// Check whether the user is logged in
async function checkAuth() {
    try {
        const response = await fetch("/api/me");

        const data = await response.json();

        if (response.ok && data.user) {
            window.currentUser = data.user;

            // Display user information
            updateAuthUI(data.user);

            return data.user;
        }

        window.currentUser = null;
        updateAuthUI(null);

        return null;

    } catch (error) {
        console.error("Authentication error:", error);

        window.currentUser = null;
        updateAuthUI(null);

        return null;
    }
}

// Update the website depending on login status
function updateAuthUI(user) {

    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const logoutLink = document.getElementById("logoutLink");

    const profileName = document.getElementById("profileName");
    const profileUsername = document.getElementById("profileUsername");

    if (user) {

        // Hide Login and Register
        if (loginLink) {
            loginLink.style.display = "none";
        }

        if (registerLink) {
            registerLink.style.display = "none";
        }

        // Show Logout
        if (logoutLink) {
            logoutLink.style.display = "inline-block";
        }

        // Display user details
        if (profileName) {
            profileName.textContent = user.fullname;
        }

        if (profileUsername) {
            profileUsername.textContent = "@" + user.username;
        }

    } else {

        // Show Login and Register
        if (loginLink) {
            loginLink.style.display = "inline-block";
        }

        if (registerLink) {
            registerLink.style.display = "inline-block";
        }

        // Hide Logout
        if (logoutLink) {
            logoutLink.style.display = "none";
        }
    }
}

// Logout function
async function logout() {

    try {
        const response = await fetch("/api/logout", {
            method: "POST"
        });

        const data = await response.json();

        if (response.ok) {
            window.currentUser = null;

            window.location.href = "login.html";
        } else {
            alert(data.message || "Logout failed. Please try again.");
        }

    } catch (error) {
        console.error("Logout error:", error);
        alert("Could not connect to the server.");
    }
}

// Connect the Logout button
document.addEventListener("DOMContentLoaded", async function () {

    const logoutLink = document.getElementById("logoutLink");

    if (logoutLink) {
        logoutLink.addEventListener("click", function (event) {
            event.preventDefault();
            logout();
        });
    }

    // Check login status
    await checkAuth();

});
