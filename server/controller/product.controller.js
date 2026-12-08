const mongoose = require("mongoose")
const fs = require("fs")
const path = require("path")
const productModel = require("../model/product.module")
const categoryModel = require("../model/category.model")

const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')


function map_product_request(requestData, product) {
    // requestData = req.body
    if (requestData.product_name) {
        product.product_name = requestData.product_name
    }
    if (requestData.product_category) {
        const category = requestData.product_category
        product.product_category = category._id || category
    }
    if (requestData.product_price) {
        product.product_price = requestData.product_price
    }
    if (requestData.productColor) {
        product.productColor = requestData.productColor
    }
    if (requestData.mfg) {
        product.mfg = requestData.mfg
    }
    if (requestData.expiryDate) {
        product.expiryDate = requestData.expiryDate
    }
    if (requestData.product_description) {
        product.product_description = requestData.product_description
    }
    if (requestData.product_model) {
        product.product_model = requestData.product_model
    }
    if (requestData.stock !== undefined && requestData.stock !== "") {
        product.stock = Math.max(0, Number(requestData.stock) || 0)
    }
    if (requestData.isAvailable !== undefined) {
        product.isAvailable = requestData.isAvailable === true || requestData.isAvailable === "true"
    }
    if (requestData.product_tag) {
        product.product_tag = Array.isArray(requestData.product_tag)
            ? requestData.product_tag
            : requestData.product_tag.split(',').map(tag => tag.trim()).filter(Boolean)
    }
    if (requestData.warrentyStatus !== undefined) {
        product.warrentyStatus = requestData.warrentyStatus === true || requestData.warrentyStatus === "true"
    }
    if (requestData.warrentyPeriod) {
        product.warrentyPeriod = requestData.warrentyPeriod
    }

    if (requestData.discountedItem || requestData.discountedType || requestData.discountedValue) {
        const discountedItem = requestData.discountedItem === true || requestData.discountedItem === "true"
        const discount = product.product_discount || {}
        discount.discountedItem = discountedItem

        if (discountedItem && requestData.discountedType) {
            discount.discountedType = requestData.discountedType
        } else if (!discountedItem) {
            delete discount.discountedType
        }
        if (discountedItem && requestData.discountedValue) {
            discount.discountedValue = requestData.discountedValue
        } else if (!discountedItem) {
            delete discount.discountedValue
        }
        product.product_discount = discount
    }

    if (requestData.vendor) {
        product.vendor = requestData.vendor._id || requestData.vendor
    }
    if (requestData.product_img) {
        product.product_img = requestData.product_img
    }
    if (requestData.product_description) {
        product.product_description = requestData.product_description
    }

    return product;
}


exports.addProduct = async (req, res, next) => {
    if (req.fileTypeError) {
        return next({
            msg: "invalid file format",
            status: 400
        })
    }

    const newProduct = new productModel({})
    if (req.files) {
        req.body.product_img = req.files.map((item) => {
            return item.filename;
        })
    }
    map_product_request(req.body, newProduct)
    newProduct.vendor = req.user._id

    newProduct.save()
        .then(product => {
            res.json(product)
        })
        .catch(err => {
            return next(err)
        })
}


exports.viewProduct = async (req, res, next) => {
    try {
        const product = await productModel.find()
            .populate("vendor", {
                userName: 1,
                email: 1
            })
            .populate("product_category", "category_name")
        res.json(product)
    } catch (err) {
        return next(err)
    }
}

exports.productDetails = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.product_id)) {
            return next({
                msg: "invalid product id",
                status: 400
            })
        }
        const product = await productModel.findById(req.params.product_id)
            .populate("product_category", "category_name")
        if (!product) {
            return next({
                msg: "product not found",
                status: 404
            })
        }
        res.json(product)
    } catch (err) {
        return next(err)
    }
}


exports.updateProduct = (req, res, next) => {
    if (req.fileTypeError) {
        return next({
            msg: "invalid file format",
            status: 400
        })
    }

    productModel.findById(req.params.product_id)
        .then(product => {
            if (!product) {
                return next({
                    msg: "product not found",
                    status: 400
                })
            }

            product.vendor = req.user._id;
            map_product_request(req.body, product);

            // Remove any images the user marked for deletion
            let removeList = req.body.imagesToRemove;
            if (removeList) {
                removeList = (Array.isArray(removeList) ? removeList : [removeList]).map(String);
                product.product_img = (product.product_img || []).filter(
                    image => !removeList.includes(String(image))
                );

                // Best-effort cleanup of removed files on disk
                const imagesDir = path.join(process.cwd(), "uploads", "images");
                removeList.forEach(fileName => {
                    fs.promises.unlink(path.join(imagesDir, path.basename(fileName))).catch(() => { });
                });
            }

            // Append newly uploaded images
            if (req.files && req.files.length) {
                const uploadedImages = req.files.map(file => file.filename);
                product.product_img = [...(product.product_img || []), ...uploadedImages];
            }

            return product.save();
        })
        .then(() => {
            res.json({
                msg: "Product updated successfully",
            });
        })
        .catch(err => {
            return next(err)
        })
}


// exports.updateProduct = (req, res, next) => {
//     productModel.findByIdAndUpdate(req.params.product_id)
//         .then(product => {
//             if (!product) {
//                 return next({
//                     msg: "product not found",
//                     status: 400
//                 })
//             }
//             product.vendor = req.user._id
//             map_product_request(req.body, product)
//             product.save()
//                 .then(updatedProduct => {
//                     res.json(updatedProduct)
//                 })
//                 .catch(err => {
//                     return next(err)
//                 })
//         })
//         .catch(err => {
//             return next(err)
//         })
// }

// exports.updateProduct = (req, res, next) => {
//     productModel.findByIdAndUpdate(
//         req.params.product_id,
//         { 
//             ...req.body, 
//             vendor: req.user._id 
//         },
//         { new: true, runValidators: true } 
//     )
//     .then(updatedProduct => {
//         if (!updatedProduct) {
//             return next({
//                 msg: "Product not found",
//                 status: 400
//             });
//         }
//         res.json(updatedProduct);
//         console.log("updated product is: ", product)
//     })
//     .catch(err => {
//         return next(err);
//     });
// };




// router.put("/update_product/:product_id", function (req, res, next) {
//     const updateProduct = productModel.findOne({
//         _id:req.params.product_id
//     })
//     .then (product =>{
//         if(!product){
//             return next ({
//                 msg:"product not found",
//                 status: 400
//             })
//         }
//         map_product_request(req.body, product)
//         product.save()
//         .then(updateProduct =>{
//             res.json(updateProduct)
//         })
//     })
//     .catch(err =>{
//         return next(err)
//     })

// })



exports.deleteProduct = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.product_id)) {
            return next({
                msg: "invalid product id",
                status: 400
            })
        }
        const product = await productModel.findByIdAndDelete(req.params.product_id)
        if (!product) {
            return next({
                msg: "product not found",
                status: 404
            })
        }
        res.json({
            deleteProduct: product,
            msg: "product deleted successfully",
            status: 200
        })
    } catch (err) {
        return next(err)
    }
}


exports.searchProducts = async (req, res, next) => {
    try {
        const q = String(req.query.q || '').trim()
        const populate = query => query
            .populate("product_category", "category_name")
            .populate("vendor", "userName email")

        if (!q) {
            const products = await populate(productModel.find())
            return res.json(products)
        }

        const pattern = escapeRegex(q)
        const categories = await categoryModel
            .find({ category_name: { $regex: pattern, $options: "i" } })
            .select("_id")
        const categoryIds = categories.map(category => category._id)

        const orConditions = [
            { product_name: { $regex: pattern, $options: "i" } },
            { product_description: { $regex: pattern, $options: "i" } },
            { product_model: { $regex: pattern, $options: "i" } },
            { productColor: { $regex: pattern, $options: "i" } },
            { product_tag: { $regex: pattern, $options: "i" } }
        ]

        if (categoryIds.length) {
            orConditions.push({ product_category: { $in: categoryIds } })
        }

        const products = await populate(productModel.find({ $or: orConditions }))
        res.json(products)
    } catch (err) {
        return next(err)
    }
}

exports.searchProduct = async (req, res, next) => {
    try {
        const data = req.body || {}
        const searchCondition = {}

        const categoryValue = data.category || data.product_category
        const categoryName = typeof categoryValue === "string"
            ? categoryValue
            : categoryValue?.category_name

        if (categoryName) {
            const categories = await categoryModel
                .find({ category_name: { $regex: escapeRegex(categoryName), $options: "i" } })
                .select("_id")
            searchCondition.product_category = { $in: categories.map(category => category._id) }
        } else if (categoryValue) {
            searchCondition.product_category = categoryValue._id || categoryValue
        }

        if (data.product_name) {
            searchCondition.product_name = { $regex: escapeRegex(data.product_name), $options: "i" }
        }

        const color = data.color || data.productColor
        if (color) {
            searchCondition.productColor = { $regex: escapeRegex(color), $options: "i" }
        }

        const model = data.model || data.product_model
        if (model) {
            searchCondition.product_model = { $regex: escapeRegex(model), $options: "i" }
        }

        if (data.minPrice || data.maxPrice) {
            searchCondition.product_price = {}
            if (data.minPrice) searchCondition.product_price.$gte = Number(data.minPrice)
            if (data.maxPrice) searchCondition.product_price.$lte = Number(data.maxPrice)
        }

        if (data.from_date || data.to_date) {
            searchCondition.createdAt = {}
            if (data.from_date) {
                searchCondition.createdAt.$gte = new Date(data.from_date).setHours(0, 0, 0, 0)
            }
            if (data.to_date) {
                searchCondition.createdAt.$lte = new Date(data.to_date).setHours(23, 59, 59, 59)
            }
        }

        const products = await productModel
            .find(searchCondition)
            .populate("product_category")
            .populate("vendor", "userName email")

        res.json(products)
    } catch (err) {
        return next(err)
    }
}