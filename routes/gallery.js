const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');

/**
 * Public Gallery Routes
 */
router.get('/', galleryController.getGallery);                         // Get all approved projects
router.get('/featured', galleryController.getFeaturedProjects);        // Get featured projects
router.get('/faculty/:faculty', galleryController.getProjectsByFaculty); // Get projects by faculty
router.get('/technology/:technology', galleryController.getProjectsByTechnology); // Get projects by technology
router.get('/:id', galleryController.getProjectDetails);               // Get project details by ID

module.exports = router;
