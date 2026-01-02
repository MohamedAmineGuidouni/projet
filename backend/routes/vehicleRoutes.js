const express = require('express');
const router = express.Router();
const { getVehicles, createVehicle, updateVehicle, deleteVehicle } = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getVehicles)
    .post(protect, authorize('superadmin', 'coordinator'), createVehicle);

router.route('/:id')
    .put(protect, authorize('superadmin', 'coordinator'), updateVehicle)
    .delete(protect, authorize('superadmin', 'coordinator'), deleteVehicle);

module.exports = router;
