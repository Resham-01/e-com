const {
    createOrder,
    processPayment,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    getAllOrders,
    cancelOrder
} = require("../controller/order.controller")
const authenticate = require("../middleware/authenticate")
const isAdmin = require("../middleware/isAdmin")

const router = require("express").Router()

router.post("/create", authenticate, createOrder)
router.post("/payment", authenticate, processPayment)
router.get("/my-orders", authenticate, getUserOrders)
router.get("/:orderId", authenticate, getOrderById)
router.put("/:orderId/status", authenticate, isAdmin, updateOrderStatus)
router.get("/admin/all", authenticate, isAdmin, getAllOrders)
router.put("/:orderId/cancel", authenticate, cancelOrder)

module.exports = router

