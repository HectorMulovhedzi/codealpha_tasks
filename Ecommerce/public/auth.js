
// ========================================
// SCHOLARNEST - AUTHENTICATION
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    const logoutButton = document.getElementById("logoutButton");

    // Check whether the learner is logged in
    async function checkLoginStatus() {

        try {

            const response = await fetch("/api/me");
            const data = await response.json();

            const loggedIn = response.ok && data.learner;

            const loginLink = document.getElementById("loginLink");
            const registerLink = document.getElementById("registerLink");
            const myOrdersLink = document.getElementById("myOrdersLink");

            if (loginLink) {
                loginLink.style.display = loggedIn ? "none" : "inline-block";
            }

            if (registerLink) {
                registerLink.style.display = loggedIn ? "none" : "inline-block";
            }

            if (myOrdersLink) {
                myOrdersLink.style.display = loggedIn ? "inline-block" : "none";
            }

            if (logoutButton) {
                logoutButton.style.display = loggedIn ? "inline-block" : "none";
            }

        } catch (error) {

            console.error("Login status error:", error);

        }

    }


    // Logout button
    if (logoutButton) {

        logoutButton.addEventListener("click", async function () {

            const confirmLogout = confirm("Are you sure you want to log out?");

            if (!confirmLogout) {
                return;
            }

            try {

                const response = await fetch("/api/logout", {
                    method: "POST"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message);
                }

                alert("You have logged out successfully!");

                window.location.href = "login.html";

            } catch (error) {

                console.error("Logout error:", error);

                alert("Unable to log out. Please try again.");

            }

        });

    }

    checkLoginStatus();

});
