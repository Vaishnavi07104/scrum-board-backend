const { Epic, UserStory, Project, User } = require('../models');

// --- Epics ---
exports.createEpic = async (req, res) => {
    try {
        const { project_id, title, description } = req.body;
        const created_by = req.user.id;

        const epic = await Epic.create({
            project_id,
            title,
            description,
            created_by
        });

        res.status(201).json(epic);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProjectEpics = async (req, res) => {
    try {
        const { projectId } = req.params;
        const epics = await Epic.findAll({
            where: { project_id: projectId },
            include: [
                { model: UserStory, as: 'stories', include: [{ model: User, as: 'assignee', attributes: ['id', 'name'] }] }
            ]
        });
        res.json(epics);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// --- Stories ---
exports.createStory = async (req, res) => {
    try {
        const { epic_id, title, description, assignee_id, status } = req.body;

        const story = await UserStory.create({
            epic_id,
            title,
            description,
            assignee_id: assignee_id || null,
            status: status || 'TODO'
        });

        // Fetch the story with related epic and assignee
        const storyWithRelations = await UserStory.findByPk(story.id, {
            include: [
                { model: Epic, as: 'epic' },
                { model: User, as: 'assignee', attributes: ['id', 'name'] }
            ]
        });

        res.status(201).json(storyWithRelations);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateStoryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const story = await UserStory.findByPk(id);
        if (!story) return res.status(404).json({ message: 'Story not found' });

        story.status = status;
        await story.save();

        // Emit socket event
        // Access io from app or pass it differently. 
        // Since controller is separate, we can attach io to req in server.js or import it (singleton).
        // For simplicity in this structure:
        const io = req.app.get('io');
        if (io) {
            // Find which project this story belongs to, to emit to that room.
            // We need epic -> project.
            const epic = await story.getEpic(); // Sequelize lazy loading
            io.to(epic.project_id).emit('storyUpdated', story);
        }

        res.json(story);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
