
/* ==========================================
   SCHOLARNEST - ORDER HISTORY
========================================== */

// Get HTML elements

const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const ordersContainer = document.getElementById("ordersContainer");


// ==========================================
// FORMAT PRICES
// ==========================================

function formatPrice(amount) {

    return "R" + Number(amount).toFixed(2);

}


// ==========================================
// ESCAPE HTML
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
// FORMAT DATE
// ==========================================

function formatDate(dateValue) {

    if (!dateValue) {
        return "Date unavailable";
    }

    // SQLite commonly returns dates in this format:
    // 2026-12-08 06:00:00

    const date = new Date(
        String(dateValue).replace(" ", "T") + "Z"
    );

    if (isNaN(date.getTime())) {
        return escapeHTML(dateValue);
    }

    return date.toLocaleString("en-ZA", {
        dateStyle: "medium",
        timeStyle: "short"
    });

}


// ==========================================
// DISPLAY ORDER HISTORY
// ==========================================

function displayOrders(orders) {

    loadingMessage.style.display = "none";

    if (!orders || orders.length === 0) {

        ordersContainer.innerHTML = `

            <div class="empty-orders">

                <h3>You Haven't Placed Any Orders Yet</h3>

                <p>
                    Your purchases will appear here once you place an order.
                </p>

                <a href="books.html" class="shop-button">
                    Explore Books
                </a>

            </div>

        `;

        return;

    }


    ordersContainer.innerHTML = orders.map(function(order) {

        const booksHTML = order.books.map(function(book) {

            const quantity = Number(book.quantity);
            const itemTotal = Number(book.price) * quantity;

            return `

                <div class="order-book-item">

                    <div>

                        <strong>
                            ${escapeHTML(book.title)}
                        </strong>

                        <p>
                            Quantity: ${quantity}
                        </p>

                    </div>

                    <strong>
                        ${formatPrice(itemTotal)}
                    </strong>

                </div>

            `;

        }).join("");


        return `

            <div class="order-card">

                <div class="order-card-header">

                    <div>

                        <div class="order-number">
                            Order #${escapeHTML(order.orderNumber)}
                        </div>

                        <div class="order-date">
                            Placed on: ${formatDate(order.createdAt)}
                        </div>

                    </div>

                    <span class="order-status">
                        ${escapeHTML(order.orderStatus)}
                    </span>

                </div>


                <div class="order-books">

                    <h3>Books Ordered</h3>

                    ${booksHTML}

                </div>


                <div class="order-summary">

                    <p>
                        <span>Subtotal</span>
                        <strong>${formatPrice(order.subtotal)}</strong>
                    </p>

                    <p>
                        <span>Delivery</span>
                        <strong>${formatPrice(order.delivery)}</strong>
                    </p>

                    <p class="order-total">
                        <span>Total</span>
                        <strong>${formatPrice(order.total)}</strong>
                    </p>

                </div>

            </div>

        `;

    }).join("");

}


// ==========================================
// LOAD LEARNER ORDER HISTORY
// ==========================================

async function loadOrderHistory() {

    try {

        const response = await fetch("/api/orders");

        const data = await response.json();

        // Check if the learner is logged in

        if (response.status === 401 || response.status === 403) {

            loadingMessage.style.display = "none";

            errorMessage.innerHTML = `
                You must log in to view your order history.
                <br><br>
                <a href="login.html">Log In</a>
            `;

            return;

        }

        if (!response.ok) {

            throw new Error(
                data.message || "Could not load your order history."
            );

        }

        displayOrders(data.orders);

    } catch (error) {

        console.error("Order history error:", error);

        loadingMessage.style.display = "none";

        errorMessage.textContent =
            error.message || "Something went wrong. Please try again.";

    }

}


// ==========================================
// START ORDER HISTORY
// ==========================================

loadOrderHistory();
