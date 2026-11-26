const express = require("express")
const app = express()
const userRoute = require("./controller/user.controller")
const isAdmin = require("./middleware/isAdmin")
const morgan = require("morgan")
const authenticate = require("./middleware/authenticate")
const categoryRoute = require("./route/categoryRoute")
const productRoute = require("./route/productRoute")
const cartRoute = require("./route/cartRoute")
const orderRoute = require("./route/orderRoute")
const reviewRoute = require("./route/reviewRoute")
const storeRoute = require("./route/storeRoute")
const analyticsRoute = require("./route/analyticsRoute")
const cors = require("cors")

const mongoose = require("mongoose")

const path = require("path")

require("dotenv").config({ path: path.join(__dirname, ".env") })

const authroute = require("./controller/auth.controller")

// const port = 8000
const port = process.env.PORT || 5000

const dbURL = process.env.dbURL || process.env.MONGODB_URI
const dbName = process.env.DB_NAME

if (!dbURL) {
    throw new Error("Missing dbURL in Server/.env")
}

// console.log("__dirname", __dirname)
// console.log("root directory", process.cwd())



mongoose.connect(dbURL, dbName ? { dbName } : {})
    .then(() => {
        console.log("database connect successfully!! database:", mongoose.connection.name)
    })
    .catch((err) => {
        console.error("database connection failed:", err.message)
    })

// third party middleware
app.use(morgan("dev"))

app.use(cors())

// json parser
app.use(express.json())

// x-www form url encoded
app.use(express.urlencoded({ extended: true }))


// express inbuilt middleware

// app.use(express.static("uploads"))  // pug, jade 

// app.use("/file", express.static("uploads"))
app.use("/file", express.static(path.join(process.cwd(), "uploads")))



app.use("/user", authenticate, userRoute)


app.use("/auth", authroute)

app.use("/category", categoryRoute)

app.use("/product", productRoute)
app.use("/cart", cartRoute)
app.use("/order", orderRoute)
app.use("/review", reviewRoute)
app.use("/store", storeRoute)
app.use("/analytics", analyticsRoute)
app.use("/uploads", express.static('images'))

app.use(function (req, res, next) {
    next({
        msg: "Page Not Found!!"
    })
})

// TODO: set status code
// error handaling middlaeware
app.use(function (err, req, res, next) {
    const status = err.status || 400
    const msg = err.msg || err.message || "something went to wrong"
    res.status(status)
    res.json({
        msg,
        err: msg,
        status
    })
})

app.listen(port, (err, done) => {
    if (err) {
        console.log(err)
    }
    else {
        console.log("server listening at port: ", port)
    }
})





