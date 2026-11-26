const reviewModel = require("../model/review.model")
const orderModel = require("../model/order.model")
const productModel = require("../model/product.module")

// Add review
exports.addReview = async (req, res, next) => {
    try {
        const { productId, rating, comment, orderId } = req.body

        if (!productId || !rating) {
            return next({ msg: "Product ID and rating are required", status: 400 })
        }

        if (rating < 1 || rating > 5) {
            return next({ msg: "Rating must be between 1 and 5", status: 400 })
        }

        // Check if user has purchased the product (optional verification)
        let isVerified = false
        if (orderId) {
            const order = await orderModel.findOne({
                _id: orderId,
                user: req.user._id,
                "items.product": productId,
                orderStatus: "delivered"
            })
            isVerified = !!order
        }

        // Check if review already exists
        const existingReview = await reviewModel.findOne({
            user: req.user._id,
            product: productId
        })

        if (existingReview) {
            existingReview.rating = rating
            existingReview.comment = comment || existingReview.comment
            existingReview.isVerified = isVerified || existingReview.isVerified
            if (orderId) existingReview.order = orderId
            
            await existingReview.save()
            await existingReview.populate("user", "userName image")
            
            // Update product average rating
            await updateProductRating(productId)
            
            return res.json(existingReview)
        }

        const review = new reviewModel({
            user: req.user._id,
            product: productId,
            rating,
            comment,
            isVerified,
            order: orderId
        })

        await review.save()
        await review.populate("user", "userName image")
        
        // Update product average rating
        await updateProductRating(productId)
        
        res.status(201).json(review)
    } catch (err) {
        if (err.code === 11000) {
            return next({ msg: "You have already reviewed this product", status: 400 })
        }
        return next(err)
    }
}

// Get reviews for a product
exports.getProductReviews = async (req, res, next) => {
    try {
        const reviews = await reviewModel.find({ product: req.params.productId })
            .populate("user", "userName image")
            .sort({ createdAt: -1 })
        
        res.json(reviews)
    } catch (err) {
        return next(err)
    }
}

// Get user's reviews
exports.getUserReviews = async (req, res, next) => {
    try {
        const reviews = await reviewModel.find({ user: req.user._id })
            .populate("product", "product_name product_img")
            .sort({ createdAt: -1 })
        
        res.json(reviews)
    } catch (err) {
        return next(err)
    }
}

// Update review
exports.updateReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body

        const review = await reviewModel.findOne({
            _id: req.params.reviewId,
            user: req.user._id
        })

        if (!review) {
            return next({ msg: "Review not found", status: 404 })
        }

        if (rating) review.rating = rating
        if (comment !== undefined) review.comment = comment

        await review.save()
        await review.populate("user", "userName image")
        
        // Update product average rating
        await updateProductRating(review.product)
        
        res.json(review)
    } catch (err) {
        return next(err)
    }
}

// Delete review
exports.deleteReview = async (req, res, next) => {
    try {
        const review = await reviewModel.findOne({
            _id: req.params.reviewId,
            user: req.user._id
        })

        if (!review) {
            return next({ msg: "Review not found", status: 404 })
        }

        const productId = review.product
        await reviewModel.findByIdAndDelete(req.params.reviewId)
        
        // Update product average rating
        await updateProductRating(productId)
        
        res.json({ msg: "Review deleted successfully" })
    } catch (err) {
        return next(err)
    }
}

// Helper function to update product average rating
async function updateProductRating(productId) {
    try {
        const reviews = await reviewModel.find({ product: productId })
        if (reviews.length === 0) return

        const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        
        await productModel.findByIdAndUpdate(productId, {
            $set: { averageRating: Math.round(averageRating * 10) / 10 }
        })
    } catch (err) {
        console.error("Error updating product rating:", err)
    }
}

