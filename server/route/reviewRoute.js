const {
    addReview,
    getProductReviews,
    getUserReviews,
    updateReview,
    deleteReview
} = require("../controller/review.controller")
const authenticate = require("../middleware/authenticate")

const router = require("express").Router()

router.post("/add", authenticate, addReview)
router.get("/product/:productId", getProductReviews)
router.get("/my-reviews", authenticate, getUserReviews)
router.put("/:reviewId", authenticate, updateReview)
router.delete("/:reviewId", authenticate, deleteReview)

module.exports = router

