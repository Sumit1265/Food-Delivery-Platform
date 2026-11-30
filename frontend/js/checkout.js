document.addEventListener("DOMContentLoaded", async () => {

    if (!requireLogin()) {
        return;
    }


    const form =
        document.getElementById("checkoutForm");

    const address =
        document.getElementById("address");

    const couponInput =
        document.getElementById("coupon");

    const applyCoupon =
        document.getElementById("applyCoupon");

    const couponMessage =
        document.getElementById("couponMessage");

    const checkoutMessage =
        document.getElementById("checkoutMessage");

    const placeOrderBtn =
        document.getElementById("placeOrderBtn");


    const subtotalElement =
        document.getElementById("subtotal");

    const discountElement =
        document.getElementById("discount");

    const deliveryElement =
        document.getElementById("deliveryFee");

    const taxElement =
        document.getElementById("tax");

    const totalElement =
        document.getElementById("total");


    let currentCoupon = "";


    function money(value) {

        return `₹${Number(value).toFixed(2)}`;

    }


    function displayBill(data) {

        subtotalElement.textContent =
            money(data.subtotal);

        discountElement.textContent =
            `- ${money(data.discount)}`;

        deliveryElement.textContent =
            money(data.deliveryFee);

        taxElement.textContent =
            money(data.tax);

        totalElement.textContent =
            money(data.total);

    }


    async function loadBill() {

        try {

            const result =
                await apiRequest("/orders/preview", {

                    method: "POST",

                    body: JSON.stringify({
                        couponCode:
                            currentCoupon
                    })

                });


            displayBill(result);

            couponMessage.textContent =
                currentCoupon
                    ? `Coupon ${currentCoupon} applied successfully.`
                    : "";

            couponMessage.style.color =
                "green";

        }

        catch (error) {

            couponMessage.textContent =
                error.message;

            couponMessage.style.color =
                "red";

            currentCoupon = "";

            try {

                const result =
                    await apiRequest("/orders/preview", {

                        method: "POST",

                        body: JSON.stringify({
                            couponCode: ""
                        })

                    });

                displayBill(result);

            } catch (innerError) {

                checkoutMessage.textContent =
                    innerError.message;

            }

        }

    }


    /* ================================
       LOAD INITIAL BILL
    ================================= */

    await loadBill();



    /* ================================
       APPLY COUPON
    ================================= */

    applyCoupon.addEventListener(
        "click",
        async () => {

            currentCoupon =
                couponInput.value
                    .trim()
                    .toUpperCase();

            await loadBill();

        }
    );



    /* ================================
       PLACE ORDER
    ================================= */

    form.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            checkoutMessage.textContent =
                "";

            placeOrderBtn.disabled =
                true;

            placeOrderBtn.textContent =
                "Placing Order...";


            const selectedPayment =
                document.querySelector(
                    'input[name="paymentMethod"]:checked'
                );


            const paymentMethod =
                selectedPayment
                    ? selectedPayment.value
                    : "COD";


            try {

                const result =
                    await apiRequest("/orders", {

                        method: "POST",

                        body: JSON.stringify({

                            deliveryAddress:
                                address.value.trim(),

                            couponCode:
                                currentCoupon,

                            paymentMethod:
                                paymentMethod

                        })

                    });


                checkoutMessage.style.color =
                    "green";

                checkoutMessage.innerHTML = `
                    <strong>
                        Order placed successfully!
                    </strong>
                    <br>
                    Order ID:
                    ${result.order._id}
                    <br>
                    Payment:
                    ${result.order.paymentMethod}
                    <br>
                    Total:
                    ₹${Number(
                        result.order.total
                    ).toFixed(2)}
                `;


                form.reset();

                setTimeout(() => {

                    window.location.href =
                        "orders.html";

                }, 2500);


            } catch (error) {

                checkoutMessage.style.color =
                    "red";

                checkoutMessage.textContent =
                    error.message;

            } finally {

                placeOrderBtn.disabled =
                    false;

                placeOrderBtn.textContent =
                    "Place Order";

            }

        }
    );

});