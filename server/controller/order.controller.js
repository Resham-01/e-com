const orderModel = require("../model/order.model")
const cartModel = require("../model/cart.model")
const productModel = require("../model/product.module")
const randomstring = require("randomstring")

// Generate unique order number
function generateOrderNumber() {
    return "ORD" + randomstring.generate({
        length: 10,
        charset: "numeric"
    })
}

// Create order from cart
exports.createOrder = async (req, res, next) => {
    try {
        const { shippingAddress, paymentMethod, notes } = req.body

        if (!shippingAddress || !paymentMethod) {
            return next({ msg: "Shipping address and payment method are required", status: 400 })
        }

        const cart = await cartModel.findOne({ user: req.user._id })
            .populate("items.product")
        
        if (!cart || cart.items.length === 0) {
            return next({ msg: "Cart is empty", status: 400 })
        }

        // Check stock availability and prepare order items
        const orderItems = []
        for (const cartItem of cart.items) {
            const product = await productModel.findById(cartItem.product._id)
            
            if (!product || product.isAvailable === false || (product.stock > 0 && product.stock < cartItem.quantity)) {
                return next({
                    msg: `Product not available: ${product?.product_name || "product"}`,
                    status: 400
                })
            }

            orderItems.push({
                product: cartItem.product._id,
                quantity: cartItem.quantity,
                price: cartItem.price,
                productName: cartItem.product.product_name
            })
        }

        // Calculate totals
        const subtotal = cart.totalAmount
        const tax = subtotal * 0.1 // 10% tax
        const shippingCost = subtotal > 100 ? 0 : 10 // Free shipping over $100
        const totalAmount = subtotal + tax + shippingCost

        // Create order
        const order = new orderModel({
            user: req.user._id,
            orderNumber: generateOrderNumber(),
            items: orderItems,
            shippingAddress,
            paymentMethod,
            subtotal,
            tax,
            shippingCost,
            totalAmount,
            notes,
            paymentStatus: paymentMethod === "cash_on_delivery" ? "pending" : "pending"
        })

        await order.save()

        // Update product stock
        for (const item of orderItems) {
            await productModel.updateOne(
                { _id: item.product, stock: { $gt: 0 } },
                { $inc: { stock: -item.quantity } }
            )
        }

        // Clear cart
        cart.items = []
        cart.totalAmount = 0
        await cart.save()

        await order.populate("items.product", "product_name product_img")
        await order.populate("user", "userName email")

        res.status(201).json(order)
    } catch (err) {
        return next(err)
    }
}

// Process payment
exports.processPayment = async (req, res, next) => {
    try {
        const { orderId, transactionId } = req.body

        const order = await orderModel.findById(orderId)
        if (!order) {
            return next({ msg: "Order not found", status: 404 })
        }

        if (order.user.toString() !== req.user._id.toString()) {
            return next({ msg: "Unauthorized", status: 403 })
        }

        // Simulate payment processing
        order.paymentStatus = "completed"
        order.orderStatus = "processing"
        if (transactionId) {
            order.transactionId = transactionId
        }

        await order.save()
        await order.populate("items.product", "product_name product_img")
        await order.populate("user", "userName email")

        res.json({ msg: "Payment processed successfully", order })
    } catch (err) {
        return next(err)
    }
}

// Get user orders
exports.getUserOrders = async (req, res, next) => {
    try {
        const orders = await orderModel.find({ user: req.user._id })
            .populate("items.product", "product_name product_img")
            .sort({ createdAt: -1 })
        
        res.json(orders)
    } catch (err) {
        return next(err)
    }
}

// Get order by ID
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await orderModel.findById(req.params.orderId)
            .populate("items.product", "product_name product_img product_price")
            .populate("user", "userName email phone address")
        
        if (!order) {
            return next({ msg: "Order not found", status: 404 })
        }

        if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return next({ msg: "Unauthorized", status: 403 })
        }

        res.json(order)
    } catch (err) {
        return next(err)
    }
}

// Update order status (Admin only)
exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { orderStatus, deliveryDate } = req.body

        const order = await orderModel.findById(req.params.orderId)
        if (!order) {
            return next({ msg: "Order not found", status: 404 })
        }

        if (orderStatus) {
            order.orderStatus = orderStatus
        }
        if (deliveryDate) {
            order.deliveryDate = new Date(deliveryDate)
        }

        await order.save()
        await order.populate("items.product", "product_name product_img")
        await order.populate("user", "userName email")

        res.json({ msg: "Order status updated", order })
    } catch (err) {
        return next(err)
    }
}

// Get all orders (Admin only)
exports.getAllOrders = async (req, res, next) => {
    try {
        const orders = await orderModel.find()
            .populate("user", "userName email")
            .populate("items.product", "product_name product_img")
            .sort({ createdAt: -1 })
        
        res.json(orders)
    } catch (err) {
        return next(err)
    }
}

// Cancel order
exports.cancelOrder = async (req, res, next) => {
    try {
        const order = await orderModel.findById(req.params.orderId)
        if (!order) {
            return next({ msg: "Order not found", status: 404 })
        }

        if (order.user.toString() !== req.user._id.toString()) {
            return next({ msg: "Unauthorized", status: 403 })
        }

        if (order.orderStatus === "delivered" || order.orderStatus === "cancelled") {
            return next({ msg: "Cannot cancel this order", status: 400 })
        }

        // Restore stock
        for (const item of order.items) {
            await productModel.findByIdAndUpdate(item.product, {
                $inc: { stock: item.quantity }
            })
        }

        order.orderStatus = "cancelled"
        if (order.paymentStatus === "completed") {
            order.paymentStatus = "refunded"
        }

        await order.save()
        res.json({ msg: "Order cancelled successfully", order })
    } catch (err) {
        return next(err)
    }
}

