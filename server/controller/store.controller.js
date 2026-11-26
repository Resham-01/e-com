const storeModel = require("../model/store.model")

// Add store (Admin only)
exports.addStore = async (req, res, next) => {
    try {
        const store = new storeModel(req.body)
        await store.save()
        res.status(201).json(store)
    } catch (err) {
        return next(err)
    }
}

// Get all stores
exports.getAllStores = async (req, res, next) => {
    try {
        const stores = await storeModel.find({ isActive: true })
        res.json(stores)
    } catch (err) {
        return next(err)
    }
}

// Get store by ID
exports.getStoreById = async (req, res, next) => {
    try {
        const store = await storeModel.findById(req.params.storeId)
        if (!store) {
            return next({ msg: "Store not found", status: 404 })
        }
        res.json(store)
    } catch (err) {
        return next(err)
    }
}

// Find nearest stores
exports.findNearestStores = async (req, res, next) => {
    try {
        const { latitude, longitude, maxDistance = 50 } = req.query // maxDistance in km

        if (!latitude || !longitude) {
            return next({ msg: "Latitude and longitude are required", status: 400 })
        }

        const userLat = parseFloat(latitude)
        const userLng = parseFloat(longitude)
        const maxDist = parseFloat(maxDistance)

        const stores = await storeModel.find({ isActive: true })

        // Calculate distance for each store (Haversine formula)
        const storesWithDistance = stores.map(store => {
            const distance = calculateDistance(
                userLat,
                userLng,
                store.coordinates.latitude,
                store.coordinates.longitude
            )
            return {
                ...store.toObject(),
                distance: Math.round(distance * 10) / 10 // Round to 1 decimal
            }
        })

        // Filter by max distance and sort by distance
        const nearbyStores = storesWithDistance
            .filter(store => store.distance <= maxDist)
            .sort((a, b) => a.distance - b.distance)

        res.json(nearbyStores)
    } catch (err) {
        return next(err)
    }
}

// Update store (Admin only)
exports.updateStore = async (req, res, next) => {
    try {
        const store = await storeModel.findByIdAndUpdate(
            req.params.storeId,
            req.body,
            { new: true, runValidators: true }
        )
        if (!store) {
            return next({ msg: "Store not found", status: 404 })
        }
        res.json(store)
    } catch (err) {
        return next(err)
    }
}

// Delete store (Admin only)
exports.deleteStore = async (req, res, next) => {
    try {
        const store = await storeModel.findByIdAndDelete(req.params.storeId)
        if (!store) {
            return next({ msg: "Store not found", status: 404 })
        }
        res.json({ msg: "Store deleted successfully" })
    } catch (err) {
        return next(err)
    }
}

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371 // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}

