const express = require('express');
const router = express.Router();
const { getUsers, getUserById, updateUser, deleteUser, updateUserProfile, uploadProfilePicture } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Allow all authenticated users to see other users (for Chat/Assignment)
router.route('/')
    .get(protect, getUsers);

const upload = require('../middleware/uploadMiddleware');

router.put('/profile/me', protect, updateUserProfile);
router.post('/profile/upload', protect, upload.single('image'), uploadProfilePicture);

router.route('/:id')
    .get(protect, authorize('superadmin', 'coordinator'), getUserById)
    .put(protect, authorize('superadmin', 'coordinator'), updateUser)
    .delete(protect, authorize('superadmin'), deleteUser);

module.exports = router;
