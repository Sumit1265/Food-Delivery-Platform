document.addEventListener("DOMContentLoaded", () => {

    if (!requireLogin()) return;

    const cartItems = document.getElementById("cartItems");
    const emptyCart = document.getElementById("emptyCart");

    const subtotalElement = document.getElementById("subtotal");
    const deliveryElement = document.getElementById("deliveryFee");
    const taxElement = document.getElementById("tax");
    const totalElement = document.getElementById("total");

    const checkoutBtn = document.getElementById("checkoutBtn");
    const message = document.getElementById("cartMessage");


    // =========================
    // Load Cart From Backend
    // =========================

    async function loadCart() {

        try {

            message.textContent = "";
            cartItems.innerHTML = "<p>Loading cart...</p>";

            const result = await apiRequest("/cart");

            const items = result.items || [];

            if (items.length === 0) {

                cartItems.innerHTML = "";
                emptyCart.style.display = "block";

                updateSummary(0);

                return;
            }

            emptyCart.style.display = "none";

            cartItems.innerHTML = "";

            items.forEach(item => {

                const cartItem = document.createElement("div");

                cartItem.className = "cart-item";

                cartItem.innerHTML = `

                    <div class="item-details">

                        <h3>${escapeHTML(item.name)}</h3>

                        <p>
                            ₹${Number(item.price).toFixed(2)} per item
                        </p>

                    </div>


                    <div class="quantity-control">

                        <button
                            type="button"
                            class="decrease-btn"
                            data-id="${item.id}"
                            data-quantity="${item.quantity}">
                            -
                        </button>

                        <span class="quantity">
                            ${item.quantity}
                        </span>

                        <button
                            type="button"
                            class="increase-btn"
                            data-id="${item.id}"
                            data-quantity="${item.quantity}">
                            +
                        </button>

                    </div>


                    <div class="item-price">

                        ₹${Number(item.lineTotal).toFixed(2)}

                    </div>


                    <button
                        type="button"
                        class="remove-btn"
                        data-id="${item.id}">

                        Remove

                    </button>

                `;

                cartItems.appendChild(cartItem);
            });


            updateSummary(Number(result.subtotal || 0));

            attachCartEvents();

        } catch (error) {

            cartItems.innerHTML = "";

            message.textContent =
                `Unable to load cart: ${error.message}`;

        }
    }


    // =========================
    // Escape HTML
    // =========================

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );

    }


    // =========================
    // Update Quantity
    // =========================

    async function updateQuantity(itemId, quantity) {

        try {

            await apiRequest(`/cart/items/${itemId}`, {

                method: "PATCH",

                body: JSON.stringify({
                    quantity
                })

            });

            await loadCart();

        } catch (error) {

            alert(error.message);

        }

    }


    // =========================
    // Remove Item
    // =========================

    async function removeItem(itemId) {

        try {

            await apiRequest(`/cart/items/${itemId}`, {

                method: "DELETE"

            });

            await loadCart();

        } catch (error) {

            alert(error.message);

        }

    }


    // =========================
    // Cart Button Events
    // =========================

    function attachCartEvents() {

        document
            .querySelectorAll(".increase-btn")
            .forEach(button => {

                button.addEventListener("click", () => {

                    const id = button.dataset.id;

                    const currentQuantity =
                        Number(button.dataset.quantity);

                    if (currentQuantity >= 50) {
                        alert("Maximum quantity is 50");
                        return;
                    }

                    updateQuantity(
                        id,
                        currentQuantity + 1
                    );

                });

            });


        document
            .querySelectorAll(".decrease-btn")
            .forEach(button => {

                button.addEventListener("click", () => {

                    const id = button.dataset.id;

                    const currentQuantity =
                        Number(button.dataset.quantity);

                    if (currentQuantity <= 1) {

                        removeItem(id);

                    } else {

                        updateQuantity(
                            id,
                            currentQuantity - 1
                        );

                    }

                });

            });


        document
            .querySelectorAll(".remove-btn")
            .forEach(button => {

                button.addEventListener("click", () => {

                    removeItem(button.dataset.id);

                });

            });

    }


    // =========================
    // Update Summary
    // =========================

    function updateSummary(subtotal) {

        const deliveryFee =
            subtotal > 0 ? 40 : 0;

        const tax =
            subtotal * 0.05;

        const total =
            subtotal + deliveryFee + tax;


        subtotalElement.textContent =
            `₹${subtotal.toFixed(2)}`;

        deliveryElement.textContent =
            `₹${deliveryFee.toFixed(2)}`;

        taxElement.textContent =
            `₹${tax.toFixed(2)}`;

        totalElement.textContent =
            `₹${total.toFixed(2)}`;

    }


    // =========================
    // Checkout
    // =========================

    checkoutBtn.addEventListener("click", () => {

        const token =
            localStorage.getItem("foodiehub_token");

        if (!token) {

            alert("Please login before checkout.");

            window.location.href = "login.html";

            return;

        }


        window.location.href =
            "checkout.html";

    });


    // =========================
    // Initial Load
    // =========================

    loadCart();

});