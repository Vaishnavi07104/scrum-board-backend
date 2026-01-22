const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const projectSchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => uuidv4(),
    },
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    invite_token: {
        type: String,
        unique: true,
    },
    owner_id: {
        type: String,
        required: true,
    },
    created_at: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: false, _id: false });

module.exports = mongoose.model('Project', projectSchema);
