
// =====================================
// SCHOLARNEST - LEARNER LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {

        // 1. Log in the learner
        const response = await fetch("/api/login", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Login failed.");
            return;
        }

        // 2. Read the guest cart
        let transfer = JSON.parse(
            localStorage.getItem("guestCartTransfer") || "null"
        );

        if (!transfer) {

            const guestCart = JSON.parse(
                localStorage.getItem("cart") || "[]"
            );

            if (guestCart.length > 0) {

                transfer = {
                    items: guestCart,
                    nextIndex: 0
                };

                // Save transfer progress
                localStorage.setItem(
                    "guestCartTransfer",
                    JSON.stringify(transfer)
                );
            }
        }

        // 3. Transfer guest books to the learner's database cart
        if (transfer && Array.isArray(transfer.items)) {

            for (
                let i = transfer.nextIndex;
                i < transfer.items.length;
                i++
            ) {

                const book = transfer.items[i];

                const cartResponse = await fetch("/api/cart", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        id: Number(book.id),
                        title: book.title,
                        price: Number(book.price),
                        image: book.image || "",
                        quantity: Number(book.quantity) || 1
                    })
                });

                if (!cartResponse.ok) {

                    const errorData = await cartResponse.json();

                    throw new Error(
                        errorData.message ||
                        "Could not transfer your shopping cart."
                    );
                }

                // Record successful transfer
                transfer.nextIndex = i + 1;

                localStorage.setItem(
                    "guestCartTransfer",
                    JSON.stringify(transfer)
                );
            }

            // 4. Clear guest cart only after successful transfer
            localStorage.removeItem("cart");
            localStorage.removeItem("guestCartTransfer");
        }

        // 5. Login and cart transfer completed
        alert("Welcome back to ScholarNest!");

        window.location.href = "home.html";

    } catch (error) {

        console.error("Login or cart transfer error:", error);

        alert(
            "You have logged in, but your cart could not be fully transferred. Please try again."
        );

    }

});
