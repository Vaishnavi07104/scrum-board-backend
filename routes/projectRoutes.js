const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const authenticate = require('../middleware/authMiddleware');

router.use(authenticate);

router.post('/', projectController.createProject);
router.get('/', projectController.getProjects);
router.post('/join', projectController.joinProject); // New route
router.get('/:id', projectController.getProjectDetails);

module.exports = router;
