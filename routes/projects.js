const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authMiddleware, adminMiddleware } = require('../middleware/authentication');
const { validate, projectSchema, projectUpdateSchema } = require('../middleware/validation');

/**
 * Public routes
 * ----------------
 * No authentication required
 */
router.get('/', projectController.getAllProjects);
router.get('/:id', projectController.getProjectById);

/**
 * Protected routes
 * ----------------
 * Require authentication (authMiddleware)
 */
router.use(authMiddleware);

router.post('/', validate(projectSchema), projectController.createProject);
router.get('/my/projects', projectController.getMyProjects);
router.put('/:id', validate(projectUpdateSchema), projectController.updateProject);

/**
 * Admin-only routes
 * -----------------
 * Require both authentication + admin role
 */
router.delete('/:id', adminMiddleware, projectController.deleteProject);
router.patch('/:id/status', adminMiddleware, projectController.updateProjectStatus);

module.exports = router;
