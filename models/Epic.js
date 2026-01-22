const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const epicSchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => uuidv4(),
    },
    project_id: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    created_by: {
        type: String,
        required: true,
    },
    created_at: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: false, _id: false });

module.exports = mongoose.model('Epic', epicSchema);
