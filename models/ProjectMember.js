const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const projectMemberSchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => uuidv4(),
    },
    project_id: {
        type: String,
        required: true,
    },
    user_id: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['OWNER', 'MEMBER'],
        default: 'MEMBER',
    },
    created_at: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: false, _id: false });

projectMemberSchema.index({ project_id: 1, user_id: 1 }, { unique: true });

module.exports = mongoose.model('ProjectMember', projectMemberSchema);
