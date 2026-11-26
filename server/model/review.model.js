const mongoose = require("mongoose")
const { ObjectId } = mongoose.Schema

const reviewSchema = mongoose.Schema({
    user: {
        type: ObjectId,
        ref: "user",
        required: true
    },
    product: {
        type: ObjectId,
        ref: "product",
        required: true
    },
    order: {
        type: ObjectId,
        ref: "order"
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        trim: true
    },
    isVerified: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

// Ensure one review per user per product
reviewSchema.index({ user: 1, product: 1 }, { unique: true })

const reviewModel = mongoose.model("review", reviewSchema)
module.exports = reviewModel

