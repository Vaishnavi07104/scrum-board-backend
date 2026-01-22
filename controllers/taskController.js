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
        const epics = await Epic.find({ project_id: projectId });

        // For each epic, get its stories
        const epicsWithStories = await Promise.all(epics.map(async (epic) => {
            const stories = await UserStory.find({ epic_id: epic._id });
            // Get assignee details for each story
            const storiesWithAssignees = await Promise.all(stories.map(async (story) => {
                if (story.assignee_id) {
                    const assignee = await User.findById(story.assignee_id).select('_id name');
                    return { ...story.toObject(), assignee };
                }
                return story.toObject();
            }));
            return {
                ...epic.toObject(),
                stories: storiesWithAssignees
            };
        }));

        res.json(epicsWithStories);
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
        const storyWithRelations = await UserStory.findById(story._id);
        const epic = await Epic.findById(storyWithRelations.epic_id).select('_id title');
        let assignee = null;
        if (storyWithRelations.assignee_id) {
            assignee = await User.findById(storyWithRelations.assignee_id).select('_id name');
        }

        res.status(201).json({
            ...storyWithRelations.toObject(),
            epic: epic ? { id: epic._id, title: epic.title } : null,
            assignee
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateStoryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const story = await UserStory.findByIdAndUpdate(id, { status }, { new: true });
        if (!story) return res.status(404).json({ message: 'Story not found' });

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            // Find which project this story belongs to, to emit to that room.
            const epic = await Epic.findById(story.epic_id);
            if (epic) {
                io.to(epic.project_id).emit('storyUpdated', story);
            }
        }

        res.json(story);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
