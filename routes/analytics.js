const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authMiddleware, adminMiddleware } = require('../middleware/authentication');

/**
 * Public analytics routes
 */
router.get('/public/summary', analyticsController.getPublicSummary);
router.get('/public/trending-technologies', analyticsController.getPublicTrendingTechnologies);

/**
 * Protected analytics routes (requires login)
 */
router.use(authMiddleware);
router.get('/summary', analyticsController.getSummary);
router.get('/projects-by-faculty', analyticsController.getProjectsByFaculty);
router.get('/trending-technologies', analyticsController.getTrendingTechnologies);

// Admin-only routes
router.get('/user-activity', adminMiddleware, analyticsController.getUserActivity);
router.get('/project-growth', adminMiddleware, analyticsController.getProjectGrowth);

module.exports = router;
