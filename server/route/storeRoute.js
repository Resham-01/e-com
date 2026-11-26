const {
    addStore,
    getAllStores,
    getStoreById,
    findNearestStores,
    updateStore,
    deleteStore
} = require("../controller/store.controller")
const authenticate = require("../middleware/authenticate")
const isAdmin = require("../middleware/isAdmin")

const router = require("express").Router()

router.post("/add", authenticate, isAdmin, addStore)
router.get("/", getAllStores)
router.get("/nearest", findNearestStores)
router.get("/:storeId", getStoreById)
router.put("/:storeId", authenticate, isAdmin, updateStore)
router.delete("/:storeId", authenticate, isAdmin, deleteStore)

module.exports = router

