const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String, // Optional but good practice
        unique: true,
        sparse: true,
        trim: true
    },
    phone: {
        type: String,
        unique: true,
        sparse: true,
        trim: true
    },
    profilePicture: {
        type: String,
        default: ''
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: String,
    verificationTokenExpire: Date,
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['superadmin', 'coordinator', 'auditor'],
        default: 'auditor'
    },
    // Auditor specific fields
    specialty: {
        type: String,
        enum: ['pedagogique', 'orientation', 'planification', 'financier'],
        required: function () { return this.role === 'auditor'; }
    },
    grade: {
        type: String,
        enum: ['A', 'B', 'C'],
        required: function () { return this.role === 'auditor'; }
    },
    diplomas: [String],
    formations: [String],
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

// Password hashing middleware
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Password verification method
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Generate Email Verification Token
userSchema.methods.getVerificationToken = function () {
    const crypto = require('crypto');
    const verificationToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set to verificationToken field
    this.verificationToken = crypto
        .createHash('sha256')
        .update(verificationToken)
        .digest('hex');

    // Set expire (e.g., 24 hours)
    this.verificationTokenExpire = Date.now() + 24 * 60 * 60 * 1000;

    return verificationToken;
};

module.exports = mongoose.model('User', userSchema);
