require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// ===============================
// CORS
// ===============================
app.use(cors({
    origin: [
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ]
}));

// ===============================
// JSON Middleware
// ===============================
app.use(express.json());

// ===============================
// API Routes
// ===============================
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/foods", require("./routes/food.routes"));
app.use("/api/cart", require("./routes/cart.routes"));
app.use("/api/orders", require("./routes/order.routes"));

// ===============================
// Health Check
// ===============================
app.get("/api/health", (req, res) => {
    res.json({
        message: "FoodieHub backend is running"
    });
});

// ===============================
// Start Server
// ===============================
async function startServer() {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`FoodieHub backend running on port ${PORT}`);
            console.log(`API: http://localhost:${PORT}/api`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();