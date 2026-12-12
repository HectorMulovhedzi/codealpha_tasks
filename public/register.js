
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get registration details
    const fullname = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim();
    const grade = document.getElementById("grade").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Check passwords
    if (password !== confirmPassword) {
        alert("Your passwords do not match!");
        return;
    }

    try {

        // Send registration details to backend
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullname,
                email,
                grade,
                password
            })
        });

        const result = await response.json();

        if (response.ok) {

            // Show successful registration message
            alert("You have successfully registered!");

            // Redirect to login page
            window.location.href = "login.html";

        } else {

            alert(result.message);

        }

    } catch (error) {

        alert("Could not connect to the server. Please try again.");

        console.error(error);

    }

});
