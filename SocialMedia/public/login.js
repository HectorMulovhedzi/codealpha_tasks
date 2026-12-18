
// ==========================================
// UNITE LOGIN
// ==========================================

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("loginEmail");
const passwordInput = document.getElementById("loginPassword");
const message = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");
const togglePassword = document.getElementById("togglePassword");

// SHOW / HIDE PASSWORD
if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", function () {

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            togglePassword.textContent = "Hide";
        } else {
            passwordInput.type = "password";
            togglePassword.textContent = "Show";
        }

    });
}

// LOGIN FORM
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    message.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        message.style.color = "#34D399";
        message.textContent = "Login successful!";

        window.location.href = "index.html";

    } catch (error) {
        message.style.color = "#FCA5A5";
        message.textContent = error.message;

        loginButton.disabled = false;
        loginButton.textContent = "Login to UNITE";
    }
});
