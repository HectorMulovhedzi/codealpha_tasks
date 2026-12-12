
// =====================================
// SCHOLARNEST HOME PAGE CART COUNTER
// =====================================

function updateHomeCartCount() {

    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    // Read the same cart used by books.js
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    // Calculate total quantity
    const totalBooks = cart.reduce(function(total, book) {

        return total + (Number(book.quantity) || 1);

    }, 0);

    // Update the counter
    cartCount.textContent = totalBooks;

}

// Run when Home page loads
updateHomeCartCount();
