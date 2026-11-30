require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Food = require("./models/food");
const User = require("./models/user");
const Cart = require("./models/cart");
const Order = require("./models/order");

const foods = [
    {
        name: "Margherita Pizza",
        description: "Classic pizza with tomato sauce, mozzarella and fresh basil.",
        price: 249,
        imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002",
        category: "Pizza",
        isAvailable: true
    },
    {
        name: "Farmhouse Pizza",
        description: "Loaded with onion, capsicum, tomato and delicious cheese.",
        price: 349,
        imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
        category: "Pizza",
        isAvailable: true
    },
    {
        name: "Classic Cheeseburger",
        description: "Juicy veg patty with cheese, lettuce, tomato and special sauce.",
        price: 199,
        imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
        category: "Burger",
        isAvailable: true
    },
    {
        name: "Crispy Chicken Burger",
        description: "Crispy chicken patty served with fresh vegetables and sauce.",
        price: 279,
        imageUrl: "https://images.unsplash.com/photo-1606755962773-d324e0a13086",
        category: "Burger",
        isAvailable: true
    },
    {
        name: "Veg Momos",
        description: "Steamed dumplings filled with seasoned vegetables.",
        price: 129,
        imageUrl: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9",
        category: "Momos",
        isAvailable: true
    },
    {
        name: "Paneer Momos",
        description: "Soft steamed momos filled with delicious spiced paneer.",
        price: 159,
        imageUrl: "https://images.unsplash.com/photo-1626776876729-bab4369a5a5a",
        category: "Momos",
        isAvailable: true
    },
    {
        name: "Chocolate Brownie",
        description: "Rich and fudgy chocolate brownie served fresh.",
        price: 149,
        imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c",
        category: "Dessert",
        isAvailable: true
    },
    {
        name: "Chocolate Cake",
        description: "Soft chocolate cake with smooth chocolate frosting.",
        price: 179,
        imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
        category: "Dessert",
        isAvailable: true
    },
    {
        name: "Fresh Lime Soda",
        description: "Refreshing chilled lime soda.",
        price: 89,
        imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd",
        category: "Drinks",
        isAvailable: true
    },
    {
        name: "Cold Coffee",
        description: "Creamy chilled coffee served with ice.",
        price: 129,
        imageUrl: "https://images.unsplash.com/photo-1461023058943-07cb3f2f3f6a",
        category: "Drinks",
        isAvailable: true
    }
];

const firstNames = [
    "Aarav",
    "Vivaan",
    "Aditya",
    "Arjun",
    "Rohan",
    "Rahul",
    "Karan",
    "Ankit",
    "Aryan",
    "Kabir",
    "Ishaan",
    "Dev",
    "Yash",
    "Dhruv",
    "Aman",
    "Harsh",
    "Ritik",
    "Nikhil",
    "Varun",
    "Manav",
    "Sahil",
    "Raj",
    "Neeraj",
    "Mohit",
    "Abhishek"
];

const lastNames = [
    "Sharma",
    "Kumar",
    "Singh",
    "Verma",
    "Gupta",
    "Keshri",
    "Patel",
    "Mehta",
    "Jain",
    "Malhotra",
    "Chopra",
    "Bansal",
    "Arora",
    "Kapoor",
    "Sethi"
];

const cities = [
    "Patiala",
    "Chandigarh",
    "Delhi",
    "Mohali",
    "Ludhiana",
    "Amritsar",
    "Jalandhar",
    "Ambala",
    "Panchkula",
    "Noida"
];

const paymentMethods = ["COD", "UPI", "CARD"];

const statuses = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
];

const coupons = [
    {
        code: "WELCOME10",
        discountPercent: 10
    },
    {
        code: "FOODIE20",
        discountPercent: 20
    },
    {
        code: "SAVE50",
        fixedDiscount: 50
    },
    {
        code: "",
        fixedDiscount: 0
    }
];

function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function calculateOrder(items) {
    const subtotal = items.reduce(
        (sum, item) =>
            sum + item.unitPrice * item.quantity,
        0
    );

    let discount = 0;
    let couponCode = "";

    const coupon = randomItem(coupons);

    if (coupon.code) {
        couponCode = coupon.code;

        if (coupon.discountPercent) {
            discount =
                subtotal * (coupon.discountPercent / 100);
        }

        if (coupon.fixedDiscount) {
            discount = coupon.fixedDiscount;
        }
    }

    discount = Math.min(discount, subtotal);

    const discountedSubtotal = subtotal - discount;

    const deliveryFee =
        discountedSubtotal >= 500 ? 0 : 40;

    const tax =
        discountedSubtotal * 0.05;

    const total =
        discountedSubtotal +
        deliveryFee +
        tax;

    return {
        subtotal: Number(subtotal.toFixed(2)),
        discount: Number(discount.toFixed(2)),
        couponCode,
        deliveryFee,
        tax: Number(tax.toFixed(2)),
        total: Number(total.toFixed(2))
    };
}

function createRandomItems(foodList) {
    const numberOfItems = randomInt(1, 4);

    const selected = [];

    const usedIndexes = new Set();

    while (selected.length < numberOfItems) {
        const index = randomInt(0, foodList.length - 1);

        if (usedIndexes.has(index)) {
            continue;
        }

        usedIndexes.add(index);

        const food = foodList[index];

        selected.push({
            food: food._id,
            name: food.name,
            quantity: randomInt(1, 3),
            unitPrice: food.price
        });
    }

    return selected;
}

function createAddress() {
    const city = randomItem(cities);

    const houseNumber = randomInt(1, 999);

    return `${houseNumber}, Main Road, ${city}, Punjab, India`;
}

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected");

        // ------------------------------------------------
        // CLEAR OLD DEMO DATA
        // ------------------------------------------------

        await Order.deleteMany({});
        await Cart.deleteMany({});
        await User.deleteMany({});
        await Food.deleteMany({});

        console.log("Old users, carts, orders and foods removed");

        // ------------------------------------------------
        // INSERT FOODS
        // ------------------------------------------------

        const insertedFoods =
            await Food.insertMany(foods);

        console.log(
            `${insertedFoods.length} food items inserted`
        );

        // ------------------------------------------------
        // CREATE ADMIN
        // ------------------------------------------------

        const adminPassword =
            await bcrypt.hash("Admin@12345", 12);

        const admin =
            await User.create({
                name: "FoodieHub Admin",
                email: "admin@foodiehub.com",
                password: adminPassword,
                role: "admin"
            });

        console.log("Admin created");

        // ------------------------------------------------
        // CREATE 60 USERS
        // ------------------------------------------------

        const userPassword =
            await bcrypt.hash("User@12345", 12);

        const users = [];

        for (let i = 1; i <= 60; i++) {
            const firstName =
                firstNames[(i - 1) % firstNames.length];

            const lastName =
                lastNames[
                    Math.floor(
                        (i - 1) / firstNames.length
                    ) % lastNames.length
                ];

            users.push({
                name: `${firstName} ${lastName}`,
                email: `user${i}@foodiehub.com`,
                password: userPassword,
                role: "user"
            });
        }

        const insertedUsers =
            await User.insertMany(users);

        console.log(
            `${insertedUsers.length} users created`
        );

        // ------------------------------------------------
        // CREATE CARTS
        // ------------------------------------------------

        const carts = insertedUsers.map(user => ({
            user: user._id,
            items: []
        }));

        await Cart.insertMany(carts);

        console.log(
            `${carts.length} carts created`
        );

        // ------------------------------------------------
        // CREATE DEMO ORDERS
        // ------------------------------------------------

        const orders = [];

        for (const user of insertedUsers) {
            const ordersForUser =
                randomInt(1, 3);

            for (let j = 0; j < ordersForUser; j++) {

                const items =
                    createRandomItems(insertedFoods);

                const priceDetails =
                    calculateOrder(items);

                const paymentMethod =
                    randomItem(paymentMethods);

                let paymentStatus = "Pending";

                if (
                    paymentMethod === "UPI" ||
                    paymentMethod === "CARD"
                ) {
                    paymentStatus =
                        "Paid";
                }

                const status =
                    randomItem(statuses);

                orders.push({
                    user: user._id,

                    items,

                    deliveryAddress:
                        createAddress(),

                    subtotal:
                        priceDetails.subtotal,

                    discount:
                        priceDetails.discount,

                    couponCode:
                        priceDetails.couponCode,

                    deliveryFee:
                        priceDetails.deliveryFee,

                    tax:
                        priceDetails.tax,

                    total:
                        priceDetails.total,

                    paymentMethod,

                    paymentStatus,

                    status
                });
            }
        }

        await Order.insertMany(orders);

        console.log(
            `${orders.length} demo orders created`
        );

        // ------------------------------------------------
        // SUMMARY
        // ------------------------------------------------

        console.log("\n=================================");
        console.log("     FOODIEHUB DATABASE SEEDED");
        console.log("=================================\n");

        console.log("ADMIN LOGIN");
        console.log("-------------------------");
        console.log("Email    : admin@foodiehub.com");
        console.log("Password : Admin@12345");
        console.log("Role     : admin");

        console.log("\nDEMO USER LOGIN");
        console.log("-------------------------");
        console.log("Email    : user1@foodiehub.com");
        console.log("Password : User@12345");
        console.log("Role     : user");

        console.log("\nDATABASE SUMMARY");
        console.log("-------------------------");
        console.log(`Foods  : ${insertedFoods.length}`);
        console.log(`Users  : ${insertedUsers.length}`);
        console.log(`Carts  : ${carts.length}`);
        console.log(`Orders : ${orders.length}`);

        console.log("\n=================================\n");

        await mongoose.disconnect();

        process.exit(0);

    } catch (error) {

        console.error(
            "\nDatabase seeding failed:"
        );

        console.error(error);

        await mongoose
            .disconnect()
            .catch(() => {});

        process.exit(1);
    }
}

seedDatabase();