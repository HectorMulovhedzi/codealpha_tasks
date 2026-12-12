
// ========================================
// SCHOLARNEST - MY ORDERS / ORDER HISTORY
// ========================================

// Get the HTML elements
const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const ordersContainer = document.getElementById("ordersContainer");


// ========================================
// DISPLAY ALL ORDERS
// ========================================

function displayOrders(orders) {

    // Clear previous order information
    ordersContainer.innerHTML = "";

    // Check whether the learner has any orders
    if (!orders || orders.length === 0) {

        ordersContainer.innerHTML = `
            <div class="empty-orders">
                <h2>No Orders Yet</h2>
                <p>You have not placed any orders.</p>
                <a href="books.html">Browse Books</a>
            </div>
        `;

        return;
    }


    // Display every order
    orders.forEach(function(order) {

        const orderCard = document.createElement("div");
        orderCard.className = "order-card";


        // Order heading
        const heading = document.createElement("div");
        heading.className = "order-header";

        heading.innerHTML = `
            <div>
                <h3>Order #${order.orderNumber}</h3>
                <p>${order.createdAt}</p>
            </div>

            <span class="order-status">
                ${order.orderStatus}
            </span>
        `;

        orderCard.appendChild(heading);


        // Customer information
        const customer = document.createElement("div");
        customer.className = "order-customer";

        customer.innerHTML = `
            <p><strong>Customer:</strong> ${order.fullname}</p>
            <p><strong>Email:</strong> ${order.email}</p>
            <p><strong>Delivery address:</strong></p>
        `;

        const address = document.createElement("p");
        address.textContent =
            `${order.address}, ${order.city}, ${order.province}`;

        customer.appendChild(address);
        orderCard.appendChild(customer);


        // Books section
        const booksHeading = document.createElement("h4");
        booksHeading.textContent = "Books Ordered";

        orderCard.appendChild(booksHeading);


        const booksContainer = document.createElement("div");
        booksContainer.className = "order-books";

        order.books.forEach(function(book) {

            const bookElement = document.createElement("div");
            bookElement.className = "book-item";

            const bookName = document.createElement("span");

            bookName.textContent =
                `${book.title} × ${book.quantity}`;

            const bookPrice = document.createElement("strong");

            bookPrice.textContent =
                "R" + (book.price * book.quantity).toFixed(2);

            bookElement.appendChild(bookName);
            bookElement.appendChild(bookPrice);

            booksContainer.appendChild(bookElement);

        });

        orderCard.appendChild(booksContainer);


        // Order totals
        const totals = document.createElement("div");
        totals.className = "order-totals";

        totals.innerHTML = `
            <p>Subtotal: <strong>R${Number(order.subtotal).toFixed(2)}</strong></p>
            <p>Delivery: <strong>R${Number(order.delivery).toFixed(2)}</strong></p>
            <p class="order-total">
                Total: <strong>R${Number(order.total).toFixed(2)}</strong>
            </p>
        `;

        orderCard.appendChild(totals);


        // Add this order to the page
        ordersContainer.appendChild(orderCard);

    });

}


// ========================================
// LOAD ORDER HISTORY FROM THE DATABASE
// ========================================

async function loadOrderHistory() {

    try {

        loadingMessage.style.display = "block";
        errorMessage.style.display = "none";

        const response = await fetch("/api/orders");

        const data = await response.json();

        loadingMessage.style.display = "none";


        // Check whether the learner is logged in
        if (response.status === 401 || response.status === 403) {

            window.location.href = "login.html";
            return;

        }


        // Check for errors
        if (!response.ok || !data.success) {

            throw new Error(data.message || "Could not load your orders.");

        }


        // Display all orders returned by the database
        displayOrders(data.orders);


    } catch (error) {

        console.error("Order history error:", error);

        loadingMessage.style.display = "none";
        errorMessage.style.display = "block";

        errorMessage.textContent =
            "Unable to load your orders. Please try again.";

    }

}


// ========================================
// START THE PAGE
// ========================================

loadOrderHistory();
