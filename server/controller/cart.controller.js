const cartModel = require("../model/cart.model")
const productModel = require("../model/product.module")

const parseQuantity = (value) => {
    const quantity = Number(value)
    return Number.isInteger(quantity) && quantity > 0 ? quantity : null
}

const checkAvailability = (product, quantity) => {
    if (!product || product.isAvailable === false) {
        return "Product is not available"
    }
    if (product.stock > 0 && product.stock < quantity) {
        return "Insufficient stock"
    }
    return null
}

// Get user's cart
exports.getCart = async (req, res, next) => {
    try {
        let cart = await cartModel.findOne({ user: req.user._id })
            .populate("items.product", "product_name product_price product_img stock isAvailable")
        
        if (!cart) {
            cart = new cartModel({ user: req.user._id, items: [], totalAmount: 0 })
            await cart.save()
        }
        
        res.json(cart)
    } catch (err) {
        return next(err)
    }
}

// Add item to cart
exports.addToCart = async (req, res, next) => {
    try {
        const { productId } = req.body
        const quantity = parseQuantity(req.body.quantity ?? 1)

        if (!productId) {
            return next({ msg: "Product ID is required", status: 400 })
        }
        if (!quantity) {
            return next({ msg: "Quantity must be a positive whole number", status: 400 })
        }

        const product = await productModel.findById(productId)
        if (!product) {
            return next({ msg: "Product not found", status: 404 })
        }

        const availabilityError = checkAvailability(product, quantity)
        if (availabilityError) {
            return next({ msg: availabilityError, status: 400 })
        }

        let cart = await cartModel.findOne({ user: req.user._id })
        
        if (!cart) {
            cart = new cartModel({ user: req.user._id, items: [], totalAmount: 0 })
        }

        const existingItemIndex = cart.items.findIndex(
            item => item.product.toString() === productId
        )

        if (existingItemIndex > -1) {
            const newQuantity = cart.items[existingItemIndex].quantity + quantity
            const mergedError = checkAvailability(product, newQuantity)
            if (mergedError) {
                return next({ msg: mergedError, status: 400 })
            }
            cart.items[existingItemIndex].quantity = newQuantity
            cart.items[existingItemIndex].price = product.product_price
        } else {
            cart.items.push({
                product: productId,
                quantity: quantity,
                price: product.product_price
            })
        }

        // Calculate total
        cart.totalAmount = cart.items.reduce((total, item) => {
            return total + (item.price * item.quantity)
        }, 0)

        await cart.save()
        await cart.populate("items.product", "product_name product_price product_img stock isAvailable")
        
        res.json(cart)
    } catch (err) {
        return next(err)
    }
}

// Update cart item quantity
exports.updateCartItem = async (req, res, next) => {
    try {
        const { itemId } = req.body
        const quantity = parseQuantity(req.body.quantity)

        if (!itemId || !quantity) {
            return next({ msg: "Item ID and valid quantity required", status: 400 })
        }

        const cart = await cartModel.findOne({ user: req.user._id })
        if (!cart) {
            return next({ msg: "Cart not found", status: 404 })
        }

        const item = cart.items.id(itemId)
        if (!item) {
            return next({ msg: "Item not found in cart", status: 404 })
        }

        const product = await productModel.findById(item.product)
        const availabilityError = checkAvailability(product, quantity)
        if (availabilityError) {
            return next({ msg: availabilityError, status: 400 })
        }

        item.quantity = quantity
        item.price = product.product_price

        cart.totalAmount = cart.items.reduce((total, item) => {
            return total + (item.price * item.quantity)
        }, 0)

        await cart.save()
        await cart.populate("items.product", "product_name product_price product_img stock isAvailable")
        
        res.json(cart)
    } catch (err) {
        return next(err)
    }
}

// Remove item from cart
exports.removeFromCart = async (req, res, next) => {
    try {
        const { itemId } = req.params

        const cart = await cartModel.findOne({ user: req.user._id })
        if (!cart) {
            return next({ msg: "Cart not found", status: 404 })
        }

        cart.items = cart.items.filter(item => item._id.toString() !== itemId)

        cart.totalAmount = cart.items.reduce((total, item) => {
            return total + (item.price * item.quantity)
        }, 0)

        await cart.save()
        await cart.populate("items.product", "product_name product_price product_img stock isAvailable")
        
        res.json(cart)
    } catch (err) {
        return next(err)
    }
}

// Clear cart
exports.clearCart = async (req, res, next) => {
    try {
        const cart = await cartModel.findOne({ user: req.user._id })
        if (!cart) {
            return next({ msg: "Cart not found", status: 404 })
        }

        cart.items = []
        cart.totalAmount = 0
        await cart.save()
        
        res.json({ msg: "Cart cleared successfully", cart })
    } catch (err) {
        return next(err)
    }
}

