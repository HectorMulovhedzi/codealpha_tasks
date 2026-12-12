
// ========================================
// SCHOLARNEST - BOOKS PAGE
// ========================================


// 1. OUR BOOK COLLECTION


// ========================================
// SCHOLARNEST - BOOK COLLECTION
// ========================================

const books = [

    // =====================================
    // MATHEMATICS
    // =====================================

    {
        id: 1,
        title: "Grade 10 Mathematics Platinum Text Book",
        category: "mathematics",
        grade: "Grade 10",
        description: "Learn algebra, functions, geometry and more.",
        price: 150,
        image: "images/grade10.png",
        coverTitle: "MATHEMATICS",
        coverText: "GRADE 10"
    },

    {
        id: 2,
        title: "Grade 11 Mathematics Papers & Answers",
        category: "mathematics",
        grade: "Grade 11",
        description: "Prepare for your Grade 11 mathematics exams.",
        price: 170,
        image: "images/grade11.png",
        coverTitle: "MATHEMATICS",
        coverText: "GRADE 11"
    },

    {
        id: 3,
        title: "Grade 12 Mathematics Siyavula Text Book",
        category: "mathematics",
        grade: "Grade 12",
        description: "Revise important Grade 12 mathematics topics.",
        price: 180,
        image: "images/grade12.png",
        coverTitle: "MATHEMATICS",
        coverText: "GRADE 12"
    },


    // =====================================
    // SCIENCE
    // =====================================

    {
        id: 4,
        title: "Grade 10 Physical Sciences Siyavula Text Book",
        category: "science",
        grade: "Grade 10",
        description: "Explore physics and chemistry concepts.",
        price: 160,
        image: "images/physicsgrade10.png",
        coverTitle: "PHYSICAL SCIENCES",
        coverText: "GRADE 10"
    },

    {
        id: 5,
        title: "Grade 11 Physical Sciences Platinum Text Book",
        category: "science",
        grade: "Grade 11",
        description: "Understand important science principles.",
        price: 180,
        image: "images/physicsgrade11.png",
        coverTitle: "PHYSICAL SCIENCES",
        coverText: "GRADE 11"
    },

    {
        id: 6,
        title: "Grade 12 Physical Sciences 3 in 1",
        category: "science",
        grade: "Grade 12",
        description: "Prepare for your final examinations.",
        price: 195,
        image: "images/physicsgrade12.png",
        coverTitle: "PHYSICAL SCIENCES",
        coverText: "GRADE 12"
    },


    // =====================================
    // LANGUAGES
    // =====================================

    {
        id: 7,
        title: "Grade 10 English Platinum Text Book",
        category: "languages",
        grade: "Grade 10",
        description: "Improve reading, writing and comprehension.",
        price: 130,
        image: "images/enggrade10.png",
        coverTitle: "ENGLISH",
        coverText: "GRADE 10"
    },

    {
        id: 8,
        title: "Grade 11 English Solutions for All",
        category: "languages",
        grade: "Grade 11",
        description: "Develop your language and literature skills.",
        price: 140,
        image: "images/enggrade11.png",
        coverTitle: "ENGLISH",
        coverText: "GRADE 11"
    },

    {
        id: 9,
        title: "Grade 12 English Book 3 in 1",
        category: "languages",
        grade: "Grade 12",
        description: "Prepare for your English examinations.",
        price: 150,
        image: "images/enggrade12.png",
        coverTitle: "ENGLISH",
        coverText: "GRADE 12"
    },


    // =====================================
    // EXAM PREPARATION
    // =====================================

    {
        id: 10,
        title: "Grade 12 Life Science Text Book",
        category: "exam-prep",
        grade: "Grade 12",
        description: "Practise questions and test your knowledge.",
        price: 120,
        image: "images/lifescience12.png",
        coverTitle: "EXAM SUCCESS",
        coverText: "GRADE 10"
    },

    {
        id: 11,
        title: "Grade 12 Life Science",
        category: "exam-prep",
        grade: "Grade 12",
        description: "Build confidence through exam practice.",
        price: 135,
        image: "images/LSP12.png",
        coverTitle: "EXAM SUCCESS",
        coverText: "GRADE 11"
    },

    {
        id: 12,
        title: "Grade 12 Life Science Study Guide & Workbook",
        category: "exam-prep",
        grade: "Grade 12",
        description: "Prepare for your final school examinations.",
        price: 160,
        image: "images/LSsd12.png",
        coverTitle: "EXAM SUCCESS",
        coverText: "GRADE 12"
    },


    // =====================================
    // NOVELS AND FICTION
    // =====================================

    {
        id: 13,
        title: "The Young Reader Collection",
        category: "fiction",
        grade: "All Grades",
        description: "Enjoy interesting stories and adventures.",
        price: 110,
        image: "images/young.png",
        coverTitle: "STORY TIME",
        coverText: "FICTION"
    },

    {
        id: 14,
        title: "African Stories Collection",
        category: "fiction",
        grade: "All Grades",
        description: "Discover stories inspired by African experiences.",
        price: 125,
        image: "images/africa.png",
        coverTitle: "AFRICAN STORIES",
        coverText: "COLLECTION"
    },


    // =====================================
    // STUDY GUIDES
    // =====================================

    {
        id: 15,
        title: "Grade 12 Study Geography Text Book",
        category: "study-guides",
        grade: "Grade 12",
        description: "Learn useful study and revision techniques.",
        price: 100,
        image: "images/geo12.png",
        coverTitle: "STUDY SMART",
        coverText: "GRADE 10"
    },

    {
        id: 16,
        title: "Grade 12 Life Orientation",
        category: "study-guides",
        grade: "Grade 12",
        description: "Improve your learning and revision habits.",
        price: 115,
        image: "images/lo12.png",
        coverTitle: "STUDY SMART",
        coverText: "GRADE 11"
    },

    {
        id: 17,
        title: "Mathematics Study Skills",
        category: "study-guides",
        grade: "Grade 12",
        description: "Organise your revision for final examinations.",
        price: 130,
        image: "images/maths.png",
        coverTitle: "STUDY SMART",
        coverText: "GRADE 12"
    },


    // =====================================
    // ADDITIONAL BOOKS
    // =====================================

    // BOOK 18: LIFE SCIENCES GRADE 12
    {
        id: 18,
        title: "Life Sciences Grade 12 Study Guide",
        category: "science",
        grade: "Grade 12",
        description: "Prepare for your Grade 12 Life Sciences examinations.",
        price: 180,
        image: "images/LS12.png",
        coverTitle: "LIFE SCIENCES",
        coverText: "GRADE 12"
    },

    // BOOK 19: PHYSICAL SCIENCES GRADE 12
    {
        id: 19,
        title: "Physical Sciences Grade 12 Study Guide",
        category: "science",
        grade: "Grade 12",
        description: "Study important Grade 12 Physical Sciences concepts.",
        price: 195,
        image: "images/ace12.png",
        coverTitle: "PHYSICAL SCIENCES",
        coverText: "GRADE 12"
    },

    // BOOK 20: PHYSICAL SCIENCES GRADE 12
    {
        id: 20,
        title: "Physical Sciences Grade 12 Workbook",
        category: "science",
        grade: "Grade 12",
        description: "Practise important Physical Sciences questions.",
        price: 195,
        image: "images/12P.png",
        coverTitle: "PHYSICAL SCIENCES",
        coverText: "GRADE 12"
    },

    // BOOK 21: PHYSICAL SCIENCES GRADE 10
    {
        id: 21,
        title: "Physical Sciences Grade 10 Study Guide",
        category: "science",
        grade: "Grade 10",
        description: "Build a strong foundation in Physical Sciences.",
        price: 160,
        image: "images/PS grade10.png",
        coverTitle: "PHYSICAL SCIENCES",
        coverText: "GRADE 10"
    }

];







// 2. GET HTML ELEMENTS

const booksContainer = document.getElementById("books-container");
const categoryTitle = document.getElementById("category-title");
const categoryDescription = document.getElementById("category-description");


// 3. CATEGORY INFORMATION

const categories = {

    mathematics: {
        title: "Mathematics Books",
        description: "Explore Mathematics textbooks and study guides."
    },

    science: {
        title: "Science Books",
        description: "Discover Physical Sciences and other science materials."
    },

    languages: {
        title: "Language Books",
        description: "Improve your reading, writing and language skills."
    },

    "exam-prep": {
        title: "Exam Preparation",
        description: "Find workbooks to help you prepare for examinations."
    },

    fiction: {
        title: "Novels & Fiction",
        description: "Discover exciting stories and African literature."
    },

    "study-guides": {
        title: "Study Guides",
        description: "Find materials to make studying easier."
    }

};


// 4. GET CATEGORY FROM THE URL

const urlParameters = new URLSearchParams(window.location.search);

const selectedCategory = urlParameters.get("category");


// 5. DISPLAY BOOKS

function displayBooks() {

    let filteredBooks = books;

    // If a category was selected, filter the books
    if (selectedCategory) {

        filteredBooks = books.filter(function(book) {
            return book.category === selectedCategory;
        });

    }


    // Change the page heading
    if (selectedCategory && categories[selectedCategory]) {

        categoryTitle.textContent = categories[selectedCategory].title;

        categoryDescription.textContent =
            categories[selectedCategory].description;

    } else {

        categoryTitle.textContent = "All Books";

        categoryDescription.textContent =
            "Explore our collection of learning materials.";

    }


    // Clear the old books
    booksContainer.innerHTML = "";


    // If no books are found
    if (filteredBooks.length === 0) {

        booksContainer.innerHTML = `
            <div class="empty-message">
                <h2>No books found</h2>
                <p>We are still adding books to this category.</p>
            </div>
        `;

        return;

    }


    // Create a card for every book
    filteredBooks.forEach(function(book) {

        const bookCard = document.createElement("article");

        bookCard.className = "book-card";

        bookCard.innerHTML = `

            <div class="book-cover">

    ${
        book.image
        ? `<img src="${book.image}" alt="${book.title} book cover">`
        : `
            <h3>${book.coverTitle}</h3>

            <p>${book.grade}</p>

            <small>${book.coverText}</small>
        `
    }

</div>

            <div class="book-info">

                <span class="book-category">
                    ${book.category.toUpperCase()}
                </span>

                <h3>${book.title}</h3>

                <p class="book-description">
                    ${book.description}
                </p>

                <p class="book-price">
                    R${book.price.toFixed(2)}
                </p>

                <div class="book-actions">

    <a href="book-details.html?id=${book.id}" class="book-button">
        View Book
    </a>

    <button class="add-cart-button" onclick="addBookToCart(${book.id})">
        Add to Cart
    </button>

</div>
                

            </div>

        `;

        booksContainer.appendChild(bookCard);

    });

}


// 6. RUN THE FUNCTION

displayBooks();


// =====================================
// ADD BOOK TO CART
// =====================================

async function addBookToCart(bookId) {

    const selectedBook = books.find(function(book) {
        return book.id === bookId;
    });

    if (!selectedBook) return;

    try {

        const loginResponse = await fetch("/api/me");

        if (loginResponse.ok) {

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
                throw new Error("Could not save book.");
            }

        } else if (loginResponse.status === 401) {

            let cart = JSON.parse(localStorage.getItem("cart")) || [];

            const existingBook = cart.find(function(item) {
                return Number(item.id) === selectedBook.id;
            });

            if (existingBook) {
                existingBook.quantity =
                    (Number(existingBook.quantity) || 1) + 1;
            } else {
                cart.push({
                    ...selectedBook,
                    quantity: 1
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));

        } else {
            throw new Error("Could not check login status.");
        }

        // Update navigation counter immediately
        await updateCartCount();

    

    } catch (error) {

        console.error("Add to cart error:", error);

        alert("Could not add the book. Please try again.");
    }
}


// =====================================
// UPDATE CART COUNTER
// =====================================

async function updateCartCount() {

    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    try {

        const loginResponse = await fetch("/api/me");

        let currentCart = [];

        if (loginResponse.ok) {

            const response = await fetch("/api/cart");

            if (!response.ok) {
                throw new Error("Could not load saved cart.");
            }

            const data = await response.json();

            currentCart = data.items || [];

        } else if (loginResponse.status === 401) {

            currentCart =
                JSON.parse(localStorage.getItem("cart")) || [];

        } else {

            throw new Error("Could not check login status.");
        }

        const totalBooks = currentCart.reduce(function(total, book) {
            return total + (Number(book.quantity) || 1);
        }, 0);

        cartCount.textContent = totalBooks;

    } catch (error) {

        console.error("Cart counter error:", error);
    }
}


// =====================================
// INITIALISE NAVIGATION COUNTER
// =====================================

updateCartCount();

 


// =====================================
// UPDATE CART COUNTER
// =====================================

async function updateCartCount() {

    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    try {

        // Try loading the logged-in learner's database cart
        const response = await fetch("/api/cart");

        let cart = [];

        if (response.ok) {

            const data = await response.json();
            cart = data.items || [];

        } else if (response.status === 401) {

            // If not logged in, use the guest cart
            cart = JSON.parse(localStorage.getItem("cart")) || [];

        } else {

            throw new Error("Could not load cart.");
        }

        const totalBooks = cart.reduce(function(total, book) {
            return total + (Number(book.quantity) || 1);
        }, 0);

        cartCount.textContent = totalBooks;

    } catch (error) {

        console.error("Cart counter error:", error);

    }
}


// Update counter when All Books opens
updateCartCount();
