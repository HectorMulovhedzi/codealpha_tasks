
// =====================================
// SCHOLARNEST - LOGOUT FUNCTION
// =====================================

async function logoutLearner() {

    try {

        const response = await fetch("/api/logout", {
            method: "POST",
            credentials: "include"
        });

        const result = await response.json();

        if (response.ok) {

            // Prevent the browser from showing an old logged-in page
            window.location.replace("home.html");

        } else {

            alert(result.message || "Could not log out.");

        }

    } catch (error) {

        console.error("Logout error:", error);

        alert("Could not connect to the server.");

    }

}


// Connect the Logout button
const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", logoutLearner);
}
