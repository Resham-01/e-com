module.exports = function (req, res, next) {
    if (req.user && req.user.role === "admin") {
        next()
    }
    else {
        next({
            msg: "you don't have access",
            status: 403
        })
    }
}