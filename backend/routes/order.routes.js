const express = require("express");

const router = express.Router();

const {
    protect
} = require("../middleware/auth");

const {
    previewOrder,
    createOrder,
    getMyOrders,
    getMyOrderById
} = require("../controllers/order.controller");


router.use(protect);

router.post("/preview", previewOrder);

router.post("/", createOrder);

router.get("/", getMyOrders);

router.get("/:id", getMyOrderById);


module.exports = router;