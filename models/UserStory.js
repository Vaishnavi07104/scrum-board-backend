const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const userStorySchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => uuidv4(),
    },
    epic_id: {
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
    assignee_id: {
        type: String,
    },
    status: {
        type: String,
        enum: ['TODO', 'IN_PROGRESS', 'DONE'],
        default: 'TODO',
    },
    created_at: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: false, _id: false });

module.exports = mongoose.model('UserStory', userStorySchema);
