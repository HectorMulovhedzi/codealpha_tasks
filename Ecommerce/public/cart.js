
// =====================================
// SCHOLARNEST SHOPPING CART
// =====================================

// Guest cart is stored in localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Tracks whether a learner is logged in
let isLoggedIn = false;


// =====================================
// SAVE GUEST CART
// =====================================

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}


// =====================================
// CHECK LOGIN AND LOAD CART
// =====================================

async function initializeCart() {

    try {

        const response = await fetch("/api/me");

        if (response.ok) {

            isLoggedIn = true;

            // Transfer guest cart to learner account
            if (cart.length > 0) {

                for (const book of cart) {

                    const transferResponse = await fetch("/api/cart", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(book)
                    });

                    if (!transferResponse.ok) {
                        throw new Error("Could not transfer guest cart.");
                    }
                }

                cart = [];
                saveCart();
            }

            await loadDatabaseCart();

        } else {

            isLoggedIn = false;

            displayCart();
            updateCartCount();
        }

    } catch (error) {

        console.error("Cart initialization error:", error);

        alert("Could not load your saved cart. Please refresh the page.");
    }
}


// =====================================
// LOAD CART FROM DATABASE
// =====================================

async function loadDatabaseCart() {

    const response = await fetch("/api/cart");

    if (!response.ok) {
        throw new Error("Could not load database cart.");
    }

    const data = await response.json();

    cart = data.items || [];

    displayCart();
    updateCartCount();
}


// =====================================
// DISPLAY CART ITEMS
// =====================================

function displayCart() {

    const cartItems = document.getElementById("cartItems");
    const cartSubtotal = document.getElementById("cartSubtotal");
    const cartTotal = document.getElementById("cartTotal");

    if (!cartItems || !cartSubtotal || !cartTotal) return;

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">
                <h2>Your cart is empty!</h2>
                <p>You haven't added any books yet.</p>
                <a href="books.html" class="continue-shopping">
                    Explore Books
                </a>
            </div>
        `;

        cartSubtotal.textContent = "R0.00";
        cartTotal.textContent = "R0.00";

        return;
    }

    let subtotal = 0;

    cart.forEach((book, index) => {

        const price = Number(book.price) || 0;
        const quantity = Number(book.quantity) || 1;
        const itemTotal = price * quantity;

        subtotal += itemTotal;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        // Create book image or fallback
        const imageHTML = book.image
            ? `
                <img
                    src="${book.image}"
                    alt="${book.title} book cover"
                    class="cart-book-image"
                    onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                >
                <div class="cart-image-fallback" style="display:none;">
                    <span>ScholarNest</span>
                    <small>Book Cover</small>
                </div>
              `
            : `
                <div class="cart-image-fallback">
                    <span>ScholarNest</span>
                    <small>Book Cover</small>
                </div>
              `;

        cartItem.innerHTML = `
            ${imageHTML}

            <div class="cart-item-details">
                <h3 class="cart-book-title"></h3>

                <p class="cart-item-price">
                    R${price.toFixed(2)}
                </p>

                <div class="quantity-controls">
                    <button onclick="changeQuantity(${index}, -1)">-</button>

                    <span>${quantity}</span>

                    <button onclick="changeQuantity(${index}, 1)">+</button>
                </div>
            </div>

            <div class="cart-item-actions">
                <p><strong>R${itemTotal.toFixed(2)}</strong></p>

                <button
                    class="remove-button"
                    onclick="removeFromCart(${index})">
                    Remove
                </button>
            </div>
        `;

        // Safely insert book title
        cartItem.querySelector(".cart-book-title").textContent = book.title;

        cartItems.appendChild(cartItem);

    });

    cartSubtotal.textContent = `R${subtotal.toFixed(2)}`;
    cartTotal.textContent = `R${subtotal.toFixed(2)}`;
}


// =====================================
// CHANGE BOOK QUANTITY
// =====================================

async function changeQuantity(index, change) {

    const book = cart[index];

    if (!book) return;

    const newQuantity = Number(book.quantity) + change;

    if (isLoggedIn) {

        try {

            if (newQuantity <= 0) {

                await removeDatabaseBook(book.id);

            } else {

                const response = await fetch(`/api/cart/${book.id}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        quantity: newQuantity
                    })
                });

                if (!response.ok) {
                    throw new Error("Could not update quantity.");
                }
            }

            await loadDatabaseCart();

        } catch (error) {

            console.error(error);
            alert("Could not update your cart.");
        }

    } else {

        if (newQuantity <= 0) {
            cart.splice(index, 1);
        } else {
            cart[index].quantity = newQuantity;
        }

        saveCart();
        displayCart();
        updateCartCount();
    }
}


// =====================================
// REMOVE BOOK FROM DATABASE
// =====================================

async function removeDatabaseBook(bookId) {

    const response = await fetch(`/api/cart/${bookId}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        throw new Error("Could not remove book.");
    }
}


// =====================================
// REMOVE BOOK FROM CART
// =====================================

async function removeFromCart(index) {

    const book = cart[index];

    if (!book) return;

    if (isLoggedIn) {

        try {

            await removeDatabaseBook(book.id);
            await loadDatabaseCart();

        } catch (error) {

            console.error(error);
            alert("Could not remove this book.");
        }

    } else {

        cart.splice(index, 1);

        saveCart();
        displayCart();
        updateCartCount();
    }
}


// =====================================
// ADD BOOK TO CART
// =====================================

async function addToCart(book) {

    if (isLoggedIn) {

        try {

            const response = await fetch("/api/cart", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(book)
            });

            if (!response.ok) {
                throw new Error("Could not save book.");
            }

            await loadDatabaseCart();

        } catch (error) {

            console.error(error);
            alert("Could not add the book to your account.");

            return;
        }

    } else {

        const existingBook = cart.find(item => item.id === book.id);

        if (existingBook) {

            existingBook.quantity += 1;

        } else {

            cart.push({
                ...book,
                quantity: 1
            });
        }

        saveCart();
        displayCart();
        updateCartCount();
    }

    alert("Book added to your shopping cart!");
}


// =====================================
// UPDATE CART COUNTER
// =====================================

function updateCartCount() {

    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    const totalBooks = cart.reduce((total, book) => {
        return total + (Number(book.quantity) || 1);
    }, 0);

    cartCount.textContent = totalBooks;
}


// =====================================
// CHECKOUT BUTTON
// =====================================

const checkoutButton = document.getElementById("checkoutButton");

if (checkoutButton) {

    checkoutButton.addEventListener("click", function() {

        if (cart.length === 0) {

            alert("Your shopping cart is empty!");
            return;
        }

        window.location.href = "checkout.html";
    });
}


// =====================================
// START CART
// =====================================

initializeCart();
