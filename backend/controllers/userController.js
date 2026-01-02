const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin/Coordinator
const getUsers = async (req, res) => {
    try {
        const users = await User.find({})
            .select('-password')
            .sort({ createdAt: -1 });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin/Coordinator
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin/Coordinator
const updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.username = req.body.username || user.username;
            user.email = req.body.email || user.email;
            user.role = req.body.role || user.role;
            user.specialty = req.body.specialty || user.specialty;
            user.grade = req.body.grade || user.grade;
            user.diplomas = req.body.diplomas || user.diplomas;
            user.formations = req.body.formations || user.formations;

            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();
            res.status(200).json({
                _id: updatedUser._id,
                username: updatedUser.username,
                role: updatedUser.role,
                specialty: updatedUser.specialty,
                grade: updatedUser.grade
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            await user.deleteOne();
            res.status(200).json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



// @desc    Update user profile (Self)
// @route   PUT /api/users/profile/me
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            // Only allow updating specific fields
            if (req.body.email) user.email = req.body.email;
            if (req.body.phone) user.phone = req.body.phone;

            // Password change
            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();
            res.status(200).json({
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                phone: updatedUser.phone,
                role: updatedUser.role,
                profilePicture: updatedUser.profilePicture,
                specialty: updatedUser.specialty,
                grade: updatedUser.grade,
                token: generateToken(updatedUser._id) // Return new token in case needed
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Upload profile picture
// @route   POST /api/users/profile/upload
// @access  Private
const uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded');
        }

        const user = await User.findById(req.user._id);
        if (user) {
            // Save relative path
            user.profilePicture = `/uploads/${req.file.filename}`;
            await user.save();

            res.status(200).json({
                message: 'Image uploaded',
                profilePicture: user.profilePicture
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Helper function needed here or imported? 
// generateToken is likely in authController, not here. 
// We should check if we need to regenerate token or if standard update is fine.
// Actually, usually profile update doesn't need new token unless roles change. 
// I'll remove generateToken call for now to avoid reference error, 
// OR I need to import it/duplicate it. 
// Simplest is to NOT return a new token unless necessary.
const generateToken = (id) => {
    const jwt = require('jsonwebtoken');
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

module.exports = {
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    updateUserProfile,
    uploadProfilePicture
};
