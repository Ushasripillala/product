document.addEventListener("DOMContentLoaded", () => {
    const template = document.getElementById("products_template");
    const productsContainer = document.getElementById("products");
    const productDetails = document.getElementById("productDetails");
    const searchInput = document.getElementById("searchInput");
    const customProducts = [];
    let productsList = [];

    if (!template || !productsContainer || !productDetails || !searchInput) {
        console.error("Missing required page elements.");
        return;
    }

    const categorySynonyms = {
        beauty: ["skincare", "fragrances"],
        makeup: ["skincare", "fragrances"],
        perfume: ["fragrances"],
        skincare: ["skincare"],
        food: ["groceries"],
        grocery: ["groceries"],
        home: ["home-decoration", "furniture", "lighting"],
        furniture: ["furniture"],
        watch: ["mens-watches", "womens-watches"],
        bag: ["womens-bags"],
        jewellery: ["womens-jewellery"],
        sunglasses: ["sunglasses"],
        phone: ["smartphones"],
        laptop: ["laptops"]
    };

    let selectedProduct = null;

    function renderAllProducts(products) {
        productsContainer.innerHTML = "";

        if (!products.length) {
            productsContainer.innerHTML = '<p style="text-align:center; color:#333; width:100%;">Product not available.</p>';
            hideProductDetails();
            return;
        }

        products.forEach((product, index) => {
            const clone = template.content.cloneNode(true);
            clone.querySelector(".title").textContent = product.title;
            clone.querySelector(".price").textContent = `$${product.price}`;
            clone.querySelector(".image").src = product.thumbnail || "";
            clone.querySelector(".image").alt = product.title;
            const productCard = clone.querySelector(".product-card");
            productCard.style.animationDelay = `${index * 0.08}s`;
            productCard.addEventListener("click", () => {
                selectedProduct = product;
                renderProductDetails(product);
                productDetails.scrollIntoView({ behavior: "smooth", block: "start" });
            });
            productsContainer.appendChild(clone);
        });
    }

    function renderProductDetails(product) {
        productDetails.innerHTML = `
            <img class="detail-image" src="${product.thumbnail}" alt="${product.title}">
            <h2>Product details</h2>
            <h3>${product.title}</h3>
            <p>${product.description}</p>
            <div class="detail-grid">
                <div class="detail-item">
                    <span>Price</span>
                    <strong>$${product.price}</strong>
                </div>
                <div class="detail-item">
                    <span>Brand</span>
                    <strong>${product.brand}</strong>
                </div>
                <div class="detail-item">
                    <span>Category</span>
                    <strong>${product.category.replace(/-/g, ' ')}</strong>
                </div>
                <div class="detail-item">
                    <span>Rating</span>
                    <strong>${product.rating}</strong>
                </div>
            </div>
        `;
        productDetails.classList.add("active");
    }

    function hideProductDetails() {
        productDetails.classList.remove("active");
        productDetails.innerHTML = "";
    }

    function filterProducts(query) {
        const normalized = query.trim().toLowerCase();
        if (!normalized) return productsList;

        const terms = normalized.split(/\s+/).filter(Boolean);
        return productsList.filter(product => {
            const haystack = [product.title, product.description, product.category, product.brand]
                .join(" ")
                .toLowerCase();

            const termMatches = terms.some(term => haystack.includes(term));
            const synonymMatches = terms.some(term => {
                const mapped = categorySynonyms[term];
                return mapped ? mapped.includes(product.category.toLowerCase()) : false;
            });

            return termMatches || synonymMatches;
        });
    }

    async function fetchProducts() {
        try {
            const response = await fetch("https://dummyjson.com/products");
            if (!response.ok) throw new Error("Failed to fetch products");

            const data = await response.json();
            productsList = [...customProducts, ...(data.products || [])];
            renderAllProducts(productsList);
        } catch (error) {
            console.error("Error loading products:", error);
            productsList = customProducts.slice();
            renderAllProducts(productsList);
        }
    }

    function updateProductDetails() {
        const filtered = filterProducts(searchInput.value);

        if (filtered.length === 1) {
            selectedProduct = filtered[0];
            renderProductDetails(selectedProduct);
            productDetails.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (filtered.length > 1) {
            hideProductDetails();
        } else {
            hideProductDetails();
        }
    }

    searchInput.addEventListener("input", updateProductDetails);
    searchInput.addEventListener("search", updateProductDetails);
    searchInput.addEventListener("keyup", event => {
        if (event.key === "Enter") updateProductDetails();
    });

    fetchProducts();
});



