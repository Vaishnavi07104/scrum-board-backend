const { Project, ProjectMember, User, sequelize } = require('../models');
const { v4: uuidv4 } = require('uuid');

exports.createProject = async (req, res) => {
    try {
        const { name, description } = req.body;
        const owner_id = req.user.id;

        const result = await sequelize.transaction(async (t) => {
            const newProject = await Project.create({
                name,
                description,
                owner_id,
                invite_token: uuidv4(),
            }, { transaction: t });

            await ProjectMember.create({
                project_id: newProject.id,
                user_id: owner_id,
                role: 'OWNER',
            }, { transaction: t });

            return newProject;
        });

        res.status(201).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const userId = req.user.id;
        // Find projects where user is a member
        const user = await User.findByPk(userId, {
            include: [
                {
                    model: Project,
                    as: 'memberProjects',
                    through: { attributes: ['role'] }
                }
            ]
        });

        res.json(user.memberProjects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProjectDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await Project.findByPk(id, {
            include: [
                {
                    model: User,
                    as: 'members',
                    attributes: ['id', 'name', 'email'],
                    through: { attributes: ['role'] }
                }
            ]
        });

        if (!project) return res.status(404).json({ message: 'Project not found' });

        res.json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.joinProject = async (req, res) => {
    try {
        const { token } = req.body;
        const userId = req.user.id;

        const project = await Project.findOne({ where: { invite_token: token } });
        if (!project) {
            return res.status(404).json({ message: 'Invalid invite token' });
        }

        // Check if already a member
        const existingMember = await ProjectMember.findOne({
            where: { project_id: project.id, user_id: userId }
        });

        if (existingMember) {
            return res.status(400).json({ message: 'Already a member of this project' });
        }

        await ProjectMember.create({
            project_id: project.id,
            user_id: userId,
            role: 'MEMBER'
        });

        res.json({ message: 'Joined project successfully', project });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
