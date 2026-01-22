const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const userSchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => uuidv4(),
    },
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    password_hash: {
        type: String,
        required: true,
    },
    created_at: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: false, _id: false });

module.exports = mongoose.model('User', userSchema);
