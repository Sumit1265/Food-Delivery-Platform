const mongoose = require("mongoose");
const Cart = require("../models/cart");
const Order = require("../models/order");


function calculateDiscount(subtotal, couponCode) {
    if (!couponCode) {
        return 0;
    }

    const code = couponCode.trim().toUpperCase();

    if (code === "FOODIE10") {
        return Math.min(
            Number((subtotal * 0.10).toFixed(2)),
            100
        );
    }

    if (code === "FIRST50") {
        return Math.min(50, subtotal);
    }

    if (code === "WELCOME20") {
        return Math.min(
            Number((subtotal * 0.20).toFixed(2)),
            150
        );
    }

    return null;
}


async function calculateOrder(cart, couponCode) {

    let subtotalCents = 0;
    const orderItems = [];

    for (const item of cart.items) {

        if (!item.food || !item.food.isAvailable) {
            throw new Error("A food item is unavailable");
        }

        const unitPriceCents =
            Math.round(item.food.price * 100);

        subtotalCents +=
            unitPriceCents * item.quantity;

        orderItems.push({
            food: item.food._id,
            name: item.food.name,
            quantity: item.quantity,
            unitPrice: unitPriceCents / 100
        });
    }

    const subtotal =
        Number((subtotalCents / 100).toFixed(2));

    const discount =
        calculateDiscount(subtotal, couponCode);

    if (discount === null) {
        throw new Error("Invalid coupon code");
    }

    const discountedSubtotal =
        Number((subtotal - discount).toFixed(2));

    const deliveryFee =
        discountedSubtotal > 0 ? 40 : 0;

    const tax =
        Number((discountedSubtotal * 0.05).toFixed(2));

    const total =
        Number(
            (
                discountedSubtotal +
                deliveryFee +
                tax
            ).toFixed(2)
        );

    return {
        orderItems,
        subtotal,
        discount,
        deliveryFee,
        tax,
        total
    };
}


/* =========================================
   PREVIEW ORDER
========================================= */

exports.previewOrder = async (req, res, next) => {

    try {

        const { couponCode = "" } = req.body;

        const cart = await Cart.findOne({
            user: req.user._id
        }).populate("items.food");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        const result =
            await calculateOrder(cart, couponCode);

        res.json({
            subtotal: result.subtotal,
            discount: result.discount,
            deliveryFee: result.deliveryFee,
            tax: result.tax,
            total: result.total
        });

    } catch (error) {

        if (
            error.message === "Invalid coupon code" ||
            error.message === "A food item is unavailable"
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        next(error);
    }
};


/* =========================================
   CREATE ORDER
========================================= */

exports.createOrder = async (req, res, next) => {

    try {

        const {
            deliveryAddress,
            couponCode = "",
            paymentMethod = "COD"
        } = req.body;


        /* Validate address */

        if (
            typeof deliveryAddress !== "string" ||
            deliveryAddress.trim().length < 5 ||
            deliveryAddress.trim().length > 500
        ) {
            return res.status(400).json({
                message: "Enter a valid delivery address"
            });
        }


        /* Validate payment */

        const allowedPayments = [
            "COD",
            "UPI",
            "CARD"
        ];

        if (!allowedPayments.includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }


        /* Get cart */

        const cart = await Cart.findOne({
            user: req.user._id
        }).populate("items.food");


        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }


        /* Calculate final bill */

        let result;

        try {

            result =
                await calculateOrder(
                    cart,
                    couponCode
                );

        } catch (error) {

            return res.status(400).json({
                message: error.message
            });
        }


        /*
         * COD remains pending.
         * UPI/Card are represented as paid for this
         * demo project. Real payment integration
         * can be added later.
         */

        const paymentStatus =
            paymentMethod === "COD"
                ? "Pending"
                : "Paid";


        /* Create order */

        const order = await Order.create({

            user: req.user._id,

            items: result.orderItems,

            deliveryAddress:
                deliveryAddress.trim(),

            subtotal:
                result.subtotal,

            discount:
                result.discount,

            couponCode:
                couponCode.trim().toUpperCase(),

            deliveryFee:
                result.deliveryFee,

            tax:
                result.tax,

            total:
                result.total,

            paymentMethod,

            paymentStatus
        });


        /* Empty cart */

        cart.items = [];

        await cart.save();


        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {

        next(error);
    }
};


/* =========================================
   GET MY ORDERS
========================================= */

exports.getMyOrders = async (req, res, next) => {

    try {

        const orders = await Order.find({
            user: req.user._id
        }).sort({
            createdAt: -1
        });

        res.json({
            orders
        });

    } catch (error) {

        next(error);
    }
};


/* =========================================
   GET SINGLE ORDER
========================================= */

exports.getMyOrderById = async (req, res, next) => {

    try {

        if (
            !mongoose.isValidObjectId(
                req.params.id
            )
        ) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order =
            await Order.findOne({
                _id: req.params.id,
                user: req.user._id
            });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            order
        });

    } catch (error) {

        next(error);
    }
};