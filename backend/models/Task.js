const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['Formateur', 'Membre de jury', 'Bénéficiaire de formation', 'Observateur', 'Concepteur d\'évaluation'],
        required: true
    },
    scope: {
        type: String,
        enum: ['commune', 'particuliere'],
        default: 'particuliere'
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    isPaid: {
        type: Boolean,
        default: false
    },
    specialties: [{
        type: String
    }],
    grades: [{
        type: String,
        enum: ['A', 'B', 'C']
    }],
    needsVehicle: {
        type: Boolean,
        default: false
    },
    direction: {
        type: String,
        default: null
    },
    pdfFile: {
        type: String // We will store the file path
    },
    capacity: {
        type: Number,
        default: 1
    },
    // Assignment tracking
    assignments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'refused', 'delegated'],
            default: 'pending'
        },
        delegatedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        assignedAt: {
            type: Date,
            default: Date.now
        },
        justification: String, // for refusal
        method: {
            type: String,
            enum: ['manuel', 'semi-auto', 'ai'],
            default: 'manuel'
        },
        assignmentJustification: String // Why this user was chosen
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
