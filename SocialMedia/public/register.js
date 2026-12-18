
// ==========================================
// UNITE REGISTRATION
// Connects registration form to Express
// ==========================================

const registerForm = document.getElementById("registerForm");

const fullnameInput = document.getElementById("fullname");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("registerEmail");

const passwordInput = document.getElementById("registerPassword");
const confirmPasswordInput = document.getElementById("confirmPassword");

const registerMessage = document.getElementById("registerMessage");
const registerButton = document.getElementById("registerButton");

// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

function setupPasswordToggle(input, button) {

    button.addEventListener("click", function () {

        if (input.type === "password") {
            input.type = "text";
            button.textContent = "Hide";
        } else {
            input.type = "password";
            button.textContent = "Show";
        }

    });

}

setupPasswordToggle(
    passwordInput,
    document.getElementById("toggleRegisterPassword")
);

setupPasswordToggle(
    confirmPasswordInput,
    document.getElementById("toggleConfirmPassword")
);

// ==========================================
// REGISTRATION FORM
// ==========================================

registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    registerMessage.textContent = "";

    const fullname = fullnameInput.value.trim();
    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // Check password length
    if (password.length < 8) {
        registerMessage.style.color = "#FCA5A5";
        registerMessage.textContent =
            "Password must contain at least 8 characters.";
        return;
    }

    // Check matching passwords
    if (password !== confirmPassword) {
        registerMessage.style.color = "#FCA5A5";
        registerMessage.textContent =
            "Passwords do not match.";
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    try {

        const response = await fetch("/api/register", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                fullname: fullname,
                username: username,
                email: email,
                password: password
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Registration failed. Please try again."
            );
        }

        registerMessage.style.color = "#34D399";
        registerMessage.textContent =
            "Account created successfully! Welcome to UNITE.";

        // Redirect after successful registration
        window.location.href = "index.html";

    } catch (error) {

        registerMessage.style.color = "#FCA5A5";
        registerMessage.textContent = error.message;

        registerButton.disabled = false;
        registerButton.textContent = "Create Account";

    }

});
