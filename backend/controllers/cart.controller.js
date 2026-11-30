const Cart = require("../models/cart");
const Food = require("../models/food");

// GET /api/cart
exports.getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({
            user: req.user._id
        }).populate("items.food");

        // Create cart automatically if it doesn't exist
        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                items: []
            });
        }

        res.json({
            cart
        });
    } catch (error) {
        next(error);
    }
};


// POST /api/cart
exports.addToCart = async (req, res, next) => {
    try {
        const { foodId, quantity = 1 } = req.body;

        if (!foodId) {
            return res.status(400).json({
                message: "Food ID is required"
            });
        }

        const food = await Food.findById(foodId);

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        let cart = await Cart.findOne({
            user: req.user._id
        });

        // Create cart automatically if user doesn't have one
        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                items: []
            });
        }

        const qty = Number(quantity);

        if (!Number.isInteger(qty) || qty < 1) {
            return res.status(400).json({
                message: "Invalid quantity"
            });
        }

        const existingItem = cart.items.find(
            item => item.food.toString() === foodId
        );

        if (existingItem) {
            existingItem.quantity += qty;
        } else {
            cart.items.push({
                food: foodId,
                quantity: qty
            });
        }

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.food");

        res.json({
            message: "Item added to cart",
            cart: updatedCart
        });

    } catch (error) {
        next(error);
    }
};

// PUT /api/cart/:foodId
exports.updateCartItem = async (req, res, next) => {
    try {
        const { foodId } = req.params;
        const quantity = Number(req.body.quantity);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
            return res.status(400).json({
                message: "Quantity must be between 1 and 50"
            });
        }

        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item.food.toString() === foodId
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found in cart"
            });
        }

        item.quantity = quantity;

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.food");

        res.json({
            message: "Cart updated",
            cart: updatedCart
        });

    } catch (error) {
        next(error);
    }
};


// DELETE /api/cart/:foodId
exports.removeFromCart = async (req, res, next) => {
    try {
        const { foodId } = req.params;

        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            item => item.food.toString() !== foodId
        );

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.food");

        res.json({
            message: "Item removed from cart",
            cart: updatedCart
        });

    } catch (error) {
        next(error);
    }
};