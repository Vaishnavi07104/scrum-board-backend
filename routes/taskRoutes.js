const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authenticate = require('../middleware/authMiddleware');

router.use(authenticate);

// Epics
router.post('/epics', taskController.createEpic);
router.get('/projects/:projectId/epics', taskController.getProjectEpics);

// Stories
router.post('/stories', taskController.createStory);
router.patch('/stories/:id/status', taskController.updateStoryStatus);

module.exports = router;
