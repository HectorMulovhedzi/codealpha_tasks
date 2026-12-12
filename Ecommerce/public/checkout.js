
// ==========================================
// SCHOLARNEST CHECKOUT
// Connects checkout to the Express backend
// ==========================================

const DELIVERY_FEE = 60;

let cart = [];
let isLoggedIn = false;
let isSubmitting = false;

// Get HTML elements
const checkoutForm = document.getElementById("checkoutForm");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const deliveryFee = document.getElementById("deliveryFee");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutMessage = document.getElementById("checkoutMessage");
const placeOrderButton = document.querySelector(".place-order-button");


// ==========================================
// FORMAT PRICES
// ==========================================

function formatPrice(amount) {
    return "R" + Number(amount).toFixed(2);
}


// ==========================================
// SAFELY DISPLAY TEXT
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


// ==========================================
// DISPLAY MESSAGES
// ==========================================

function showMessage(message, type) {

    if (!checkoutMessage) return;

    checkoutMessage.textContent = message;

    checkoutMessage.className = type === "error"
        ? "checkout-message error"
        : "checkout-message success";

}


// ==========================================
// CHECK LOGIN STATUS
// ==========================================

async function checkLoginStatus() {

    try {

        const response = await fetch("/api/me");

        if (!response.ok) {
            isLoggedIn = false;
            return;
        }

        const data = await response.json();

        isLoggedIn = Boolean(
            data.loggedIn ||
            data.learner ||
            data.user
        );

    } catch (error) {

        console.error("Login check failed:", error);
        isLoggedIn = false;

    }

}


// ==========================================
// LOAD CART
// ==========================================

async function loadCheckoutCart() {

    await checkLoginStatus();

    if (isLoggedIn) {

        try {

            const response = await fetch("/api/cart");

            if (!response.ok) {
                throw new Error("Could not load your saved cart.");
            }

            const data = await response.json();

            cart = Array.isArray(data)
                ? data
                : (data.items || data.cart || []);

        } catch (error) {

            console.error(error);

            showMessage(
                "We could not load your saved cart. Please try again.",
                "error"
            );

            cart = [];

        }

    } else {

        try {
            cart = JSON.parse(localStorage.getItem("cart")) || [];
        } catch (error) {
            cart = [];
        }

    }

    displayCheckoutSummary();

}


// ==========================================
// DISPLAY CHECKOUT SUMMARY
// ==========================================

function displayCheckoutSummary() {

    if (!checkoutItems) return;

    if (!Array.isArray(cart) || cart.length === 0) {

        checkoutItems.innerHTML = `
            <p>Your shopping cart is empty.</p>
            <p>
                <a href="books.html">Browse our books</a>
                to add books to your cart.
            </p>
        `;

        checkoutSubtotal.textContent = formatPrice(0);
        deliveryFee.textContent = formatPrice(0);
        checkoutTotal.textContent = formatPrice(0);

        if (placeOrderButton) {
            placeOrderButton.disabled = true;
        }

        return;

    }

    let subtotal = 0;

    checkoutItems.innerHTML = cart.map(function(book) {

        const quantity = Number(book.quantity) || 1;
        const price = Number(book.price) || 0;
        const itemTotal = price * quantity;

        subtotal += itemTotal;

        return `
            <div class="checkout-item">

                <div class="checkout-item-info">
                    <h4>${escapeHTML(book.title)}</h4>
                    <p>Quantity: ${quantity}</p>
                </div>

                <strong>${formatPrice(itemTotal)}</strong>

            </div>
        `;

    }).join("");

    checkoutSubtotal.textContent = formatPrice(subtotal);
    deliveryFee.textContent = formatPrice(DELIVERY_FEE);
    checkoutTotal.textContent = formatPrice(subtotal + DELIVERY_FEE);

    if (placeOrderButton) {
        placeOrderButton.disabled = false;
    }

}


// ==========================================
// PLACE ORDER
// ==========================================

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (isSubmitting) return;

        if (!cart.length) {

            showMessage(
                "Your cart is empty. Please add books before checking out.",
                "error"
            );

            return;

        }

        // Get customer details

        const customer = {
            fullname: document.getElementById("fullname").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            address: document.getElementById("address").value.trim(),
            city: document.getElementById("city").value.trim(),
            province: document.getElementById("province").value
        };

        // Prepare book IDs and quantities

        const items = cart.map(function(book) {

            return {
                id: Number(book.id),
                quantity: Number(book.quantity)
            };

        });

        // Basic cart validation

        const invalidItems = items.some(function(item) {

            return !Number.isInteger(item.id) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 99;

        });

        if (invalidItems) {

            showMessage(
                "Your cart contains invalid items. Please update your cart.",
                "error"
            );

            return;

        }

        isSubmitting = true;

        if (placeOrderButton) {
            placeOrderButton.disabled = true;
            placeOrderButton.textContent = "Processing Order...";
        }

        showMessage(
            "Please wait while we process your order...",
            "success"
        );

        try {

            const response = await fetch("/api/orders", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    customer: customer,
                    items: items
                })

            });

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message || "We could not place your order."
                );

            }

            if (!data.order || !data.order.orderNumber) {
                throw new Error("The server returned an incomplete order confirmation.");
            }

            // Save order information for confirmation page

            localStorage.setItem(
                "lastOrder",
                JSON.stringify(data.order)
            );

            // Clear guest cart after successful order

            if (!isLoggedIn) {
                localStorage.removeItem("cart");
            }

            // Redirect to confirmation page

            window.location.href = "order-confirmation.html";

        } catch (error) {

            console.error("Checkout error:", error);

            showMessage(error.message, "error");

            isSubmitting = false;

            if (placeOrderButton) {
                placeOrderButton.disabled = false;
                placeOrderButton.textContent = "Place Order";
            }

        }

    });

}


// ==========================================
// START CHECKOUT
// ==========================================

loadCheckoutCart();
