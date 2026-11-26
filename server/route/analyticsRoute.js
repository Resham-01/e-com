const {
    getDashboardAnalytics,
    getSalesReport
} = require("../controller/analytics.controller")
const authenticate = require("../middleware/authenticate")
const isAdmin = require("../middleware/isAdmin")

const router = require("express").Router()

router.get("/dashboard", authenticate, isAdmin, getDashboardAnalytics)
router.get("/sales-report", authenticate, isAdmin, getSalesReport)

module.exports = router

