const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        console.log('Register request received:', req.body);
        const { username, email, password, role, specialty, grade, phone } = req.body;

        if (!username || !password || !email) {
            return res.status(400).json({ message: 'Please add all required fields' });
        }

        // Check if user exists (email, username, or phone)
        let query = [{ username }, { email }];
        if (phone && phone.trim() !== '') {
            query.push({ phone });
        }

        console.log('Checking existence with query:', JSON.stringify(query));
        const userExists = await User.findOne({ $or: query });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists (Username, Email or Phone)' });
        }

        console.log('Creating user...');
        // Create user
        const user = await User.create({
            username,
            email,
            password,
            role,
            specialty,
            grade,
            phone: (phone && phone.trim() !== '') ? phone : undefined
        });

        console.log('User created:', user._id);

        // Generate Verification Token
        console.log('Generating token...');
        const verificationToken = user.getVerificationToken();
        await user.save({ validateBeforeSave: false });

        // Send Email
        console.log('Sending email...');
        const verificationUrl = `${req.protocol}://${req.get('host')}/api/auth/verify/${verificationToken}`;
        const message = `Welcome to TaskMe! Please verify your email by clicking: \n\n ${verificationUrl}`;

        try {
            const sendEmail = require('../utils/emailService');
            await sendEmail({
                email: user.email,
                subject: 'TaskMe Email Verification',
                message
            });
            console.log('Email sent successfully (or logged).');
        } catch (emailError) {
            console.error('Email send failed', emailError);
            // Don't fail registration if email fails, but log it
        }

        res.status(201).json({
            _id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user.id),
            message: 'Registered! Please check email to verify.'
        });

    } catch (error) {
        console.error('CRITICAL Registration Error:', error);
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        console.log('Login request:', req.body);
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            if (req.body.username) {
                console.log('Falling back to username field');
                req.body.identifier = req.body.username;
                return loginUser(req, res);
            }
            return res.status(400).json({ message: 'Please provide credentials' });
        }

        console.log('Searching for user:', identifier);
        const user = await User.findOne({
            $or: [
                { email: identifier },
                { username: identifier },
                { phone: identifier }
            ]
        });

        if (!user) {
            console.log('User not found');
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        console.log('User found, checking password...');
        if (await user.matchPassword(password)) {
            console.log('Password match, generating token...');
            res.json({
                _id: user.id,
                username: user.username,
                role: user.role,
                token: generateToken(user.id),
            });
        } else {
            console.log('Password mismatch');
            res.status(400).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error('CRITICAL Login Error:', error);
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

// @desc    Verify Email
// @route   GET /api/auth/verify/:token
// @access  Public
const verifyEmail = async (req, res) => {
    const crypto = require('crypto');
    const verificationToken = crypto
        .createHash('sha256')
        .update(req.params.token)
        .digest('hex');

    try {
        const user = await User.findOne({
            verificationToken,
            verificationTokenExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpire = undefined;
        await user.save();

        res.status(200).send('Email Verified! You can close this window.');
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    // req.user is set by middleware
    res.status(200).json(req.user);
};

module.exports = {
    registerUser,
    loginUser,
    verifyEmail,
    getMe,
};
