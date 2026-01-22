const { Project, ProjectMember, User } = require('../models');
const { v4: uuidv4 } = require('uuid');

exports.createProject = async (req, res) => {
    try {
        const { name, description } = req.body;
        const owner_id = req.user.id;

        const newProject = await Project.create({
            name,
            description,
            owner_id,
            invite_token: uuidv4(),
        });

        await ProjectMember.create({
            project_id: newProject._id,
            user_id: owner_id,
            role: 'OWNER',
        });

        res.status(201).json(newProject);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const userId = req.user.id;
        // Find projects where user is a member
        const projectMembers = await ProjectMember.find({ user_id: userId });
        const projectIds = projectMembers.map(pm => pm.project_id);
        const projects = await Project.find({ _id: { $in: projectIds } });

        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProjectDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await Project.findById(id);

        if (!project) return res.status(404).json({ message: 'Project not found' });

        // Get project members with their details
        const members = await ProjectMember.find({ project_id: id });
        const memberIds = members.map(m => m.user_id);
        const users = await User.find({ _id: { $in: memberIds } }).select('_id name email');

        const enrichedMembers = members.map(member => {
            const user = users.find(u => u._id === member.user_id);
            return {
                user: user ? { id: user._id, name: user.name, email: user.email } : null,
                role: member.role
            };
        });

        res.json({
            ...project.toObject(),
            members: enrichedMembers
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.joinProject = async (req, res) => {
    try {
        const { token } = req.body;
        const userId = req.user.id;

        const project = await Project.findOne({ invite_token: token });
        if (!project) {
            return res.status(404).json({ message: 'Invalid invite token' });
        }

        // Check if already a member
        const existingMember = await ProjectMember.findOne({
            project_id: project._id,
            user_id: userId
        });

        if (existingMember) {
            return res.status(400).json({ message: 'Already a member of this project' });
        }

        await ProjectMember.create({
            project_id: project._id,
            user_id: userId,
            role: 'MEMBER'
        });

        res.json({ message: 'Joined project successfully', project });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
