const express = require("express");
const router = express.Router();

const {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart
} = require("../controllers/cart.controller");

const { protect } = require("../middleware/auth");

router.get("/", protect, getCart);

router.post("/", protect, addToCart);

router.put("/:foodId", protect, updateCartItem);

router.delete("/:foodId", protect, removeFromCart);

module.exports = router;