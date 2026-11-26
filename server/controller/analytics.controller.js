const orderModel = require("../model/order.model")
const productModel = require("../model/product.module")
const userModel = require("../model/user.model")
const reviewModel = require("../model/review.model")
const cartModel = require("../model/cart.model")

// Get dashboard analytics
exports.getDashboardAnalytics = async (req, res, next) => {
    try {
        const now = new Date()
        const startOfToday = new Date(now.setHours(0, 0, 0, 0))
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()))
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        const startOfYear = new Date(now.getFullYear(), 0, 1)

        // Total orders
        const totalOrders = await orderModel.countDocuments()
        const todayOrders = await orderModel.countDocuments({ createdAt: { $gte: startOfToday } })
        const weekOrders = await orderModel.countDocuments({ createdAt: { $gte: startOfWeek } })
        const monthOrders = await orderModel.countDocuments({ createdAt: { $gte: startOfMonth } })

        // Revenue
        const revenueData = await orderModel.aggregate([
            {
                $match: { paymentStatus: "completed" }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" },
                    todayRevenue: {
                        $sum: {
                            $cond: [{ $gte: ["$createdAt", startOfToday] }, "$totalAmount", 0]
                        }
                    },
                    weekRevenue: {
                        $sum: {
                            $cond: [{ $gte: ["$createdAt", startOfWeek] }, "$totalAmount", 0]
                        }
                    },
                    monthRevenue: {
                        $sum: {
                            $cond: [{ $gte: ["$createdAt", startOfMonth] }, "$totalAmount", 0]
                        }
                    }
                }
            }
        ])

        const revenue = revenueData[0] || {
            totalRevenue: 0,
            todayRevenue: 0,
            weekRevenue: 0,
            monthRevenue: 0
        }

        // Total users
        const totalUsers = await userModel.countDocuments({ role: "user" })
        const newUsersToday = await userModel.countDocuments({
            role: "user",
            createdAt: { $gte: startOfToday }
        })

        // Total products
        const totalProducts = await productModel.countDocuments()
        const lowStockProducts = await productModel.countDocuments({ stock: { $lt: 10 } })

        // Order status breakdown
        const orderStatusBreakdown = await orderModel.aggregate([
            {
                $group: {
                    _id: "$orderStatus",
                    count: { $sum: 1 }
                }
            }
        ])

        // Top selling products
        const topProducts = await orderModel.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.product",
                    totalSold: { $sum: "$items.quantity" },
                    revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "product"
                }
            },
            { $unwind: "$product" },
            {
                $project: {
                    productName: "$product.product_name",
                    totalSold: 1,
                    revenue: 1
                }
            }
        ])

        // Sales over time (last 30 days)
        const salesOverTime = await orderModel.aggregate([
            {
                $match: {
                    createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
                    paymentStatus: "completed"
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    revenue: { $sum: "$totalAmount" },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ])

        // Average order value
        const avgOrderValue = await orderModel.aggregate([
            {
                $match: { paymentStatus: "completed" }
            },
            {
                $group: {
                    _id: null,
                    avgValue: { $avg: "$totalAmount" }
                }
            }
        ])

        res.json({
            orders: {
                total: totalOrders,
                today: todayOrders,
                week: weekOrders,
                month: monthOrders
            },
            revenue: {
                total: revenue.totalRevenue,
                today: revenue.todayRevenue,
                week: revenue.weekRevenue,
                month: revenue.monthRevenue,
                averageOrderValue: avgOrderValue[0]?.avgValue || 0
            },
            users: {
                total: totalUsers,
                newToday: newUsersToday
            },
            products: {
                total: totalProducts,
                lowStock: lowStockProducts
            },
            orderStatusBreakdown,
            topProducts,
            salesOverTime
        })
    } catch (err) {
        return next(err)
    }
}

// Get sales report
exports.getSalesReport = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query

        const matchCondition = { paymentStatus: "completed" }
        if (startDate && endDate) {
            matchCondition.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            }
        }

        const report = await orderModel.aggregate([
            { $match: matchCondition },
            {
                $group: {
                    _id: null,
                    totalOrders: { $sum: 1 },
                    totalRevenue: { $sum: "$totalAmount" },
                    totalItems: { $sum: { $sum: "$items.quantity" } },
                    averageOrderValue: { $avg: "$totalAmount" }
                }
            }
        ])

        const orders = await orderModel.find(matchCondition)
            .populate("user", "userName email")
            .populate("items.product", "product_name")
            .sort({ createdAt: -1 })

        res.json({
            summary: report[0] || {
                totalOrders: 0,
                totalRevenue: 0,
                totalItems: 0,
                averageOrderValue: 0
            },
            orders
        })
    } catch (err) {
        return next(err)
    }
}

