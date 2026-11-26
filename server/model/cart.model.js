const mongoose = require("mongoose")
const { ObjectId } = mongoose.Schema

const cartSchema = mongoose.Schema({
    user: {
        type: ObjectId,
        ref: "user",
        required: true
    },
    items: [{
        product: {
            type: ObjectId,
            ref: "product",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        },
        price: {
            type: Number,
            required: true
        }
    }],
    totalAmount: {
        type: Number,
        default: 0
    }
}, { timestamps: true })

const cartModel = mongoose.model("cart", cartSchema)
module.exports = cartModel

