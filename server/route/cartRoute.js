const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require("../controller/cart.controller")
const authenticate = require("../middleware/authenticate")

const router = require("express").Router()

router.get("/", authenticate, getCart)
router.post("/add", authenticate, addToCart)
router.put("/update", authenticate, updateCartItem)
router.delete("/remove/:itemId", authenticate, removeFromCart)
router.delete("/clear", authenticate, clearCart)

module.exports = router

