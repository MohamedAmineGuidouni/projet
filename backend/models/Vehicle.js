const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    brand: {
        type: String,
        required: true,
        trim: true
    },
    model: {
        type: String,
        required: true,
        trim: true
    },
    matricule: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['Service', 'Personnel', 'Fonction'],
        default: 'Service'
    },
    status: {
        type: String,
        enum: ['available', 'maintenance', 'in-use'],
        default: 'available'
    },
    direction: {
        type: String,
        default: null
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
