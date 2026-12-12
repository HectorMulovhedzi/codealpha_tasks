
// =====================================
// SCHOLARNEST - BOOK DETAILS
// =====================================

// Get the book ID from the URL
const parameters = new URLSearchParams(window.location.search);
const bookId = Number(parameters.get("id"));

// Find the selected book
const selectedBook = books.find(function(book) {
    return book.id === bookId;
});

// Get HTML container
const detailsContainer = document.getElementById("book-details");


// =====================================
// UPDATE NAVIGATION CART COUNTER
// =====================================

async function refreshBookDetailsCartCount() {

    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    try {

        const loginResponse = await fetch("/api/me");

        let cartItems = [];

        if (loginResponse.ok) {

            // Get cart from database
            const response = await fetch("/api/cart");

            if (!response.ok) {
                throw new Error("Could not load database cart.");
            }

            const data = await response.json();

            cartItems = data.items || [];

        } else if (loginResponse.status === 401) {

            // Get guest cart from localStorage
            cartItems = JSON.parse(localStorage.getItem("cart")) || [];

        } else {

            return;
        }

        const totalBooks = cartItems.reduce(function(total, book) {

            return total + (Number(book.quantity) || 1);

        }, 0);

        cartCount.textContent = totalBooks;

    } catch (error) {

        console.error("Cart counter error:", error);

    }
}

// =====================================
// ADD BOOK TO CART
// =====================================

async function addBookToCart() {

    if (!selectedBook) return;

    try {

        // Check whether learner is logged in
        const loginResponse = await fetch("/api/me");

        if (loginResponse.ok) {

            // Save book to logged-in learner's database cart
            const response = await fetch("/api/cart", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: selectedBook.id,
                    title: selectedBook.title,
                    price: selectedBook.price,
                    image: selectedBook.image || "",
                    quantity: 1
                })
            });

            if (!response.ok) {
                throw new Error("Could not add book to database cart.");
            }

        } else if (loginResponse.status === 401) {

            // Guest cart
            let cart = JSON.parse(localStorage.getItem("cart")) || [];

            const existingBook = cart.find(function(item) {
                return Number(item.id) === selectedBook.id;
            });

            if (existingBook) {

                existingBook.quantity =
                    (Number(existingBook.quantity) || 1) + 1;

            } else {

                cart.push({
                    id: selectedBook.id,
                    title: selectedBook.title,
                    price: selectedBook.price,
                    image: selectedBook.image || "",
                    quantity: 1
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));

        } else {

            throw new Error("Could not check login status.");
        }

        // Update navigation cart counter
        await refreshBookDetailsCartCount();

    } catch (error) {

        console.error("Add to cart error:", error);

        alert("Could not add the book. Please try again.");
    }
}


// =====================================
// DISPLAY SELECTED BOOK
// =====================================

if (selectedBook) {

    detailsContainer.innerHTML = `

        <div class="book-card" style="max-width: 700px; margin: auto;">

            <div class="book-cover" style="height: 350px;">

                <img
                    src="${selectedBook.image}"
                    alt="${selectedBook.title} book cover"
                    style="
                        max-width: 100%;
                        max-height: 100%;
                        width: auto;
                        height: auto;
                        object-fit: contain;
                    "
                >

            </div>

            <div class="book-info">

                <span class="book-category">
                    ${selectedBook.category.toUpperCase()}
                </span>

                <h1>${selectedBook.title}</h1>

                <p class="book-description">
                    ${selectedBook.description}
                </p>

                <p class="book-price">
                    R${selectedBook.price.toFixed(2)}
                </p>

                <button
                    class="book-button"
                    onclick="addBookToCart()">

                    Add to Cart 🛒

                </button>

                <br>

                <a href="books.html?category=${encodeURIComponent(selectedBook.category)}">
                    ← Back to Books
                </a>

                <br>

                <a href="cart.html">
                    View Shopping Cart
                </a>

            </div>

        </div>

    `;

} else {

    detailsContainer.innerHTML = `

        <div class="empty-message">

            <h2>Book Not Found</h2>

            <p>Sorry, we could not find this book.</p>

            <a href="books.html">Return to Books</a>

        </div>

    `;
}
refreshBookDetailsCartCount();