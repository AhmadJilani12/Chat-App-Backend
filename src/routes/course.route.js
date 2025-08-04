import express from 'express';
import {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getInstructorCourses,
  getCourseCategories,
  getFeaturedCourses,
  togglePublishStatus
} from '../controllers/course.controller.js';
import { protectRoute } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllCourses);
router.get('/categories', getCourseCategories);
router.get('/featured', getFeaturedCourses);
router.get('/:id', getCourseById);

// Protected routes
router.post('/', protectRoute, createCourse);
router.put('/:id', protectRoute, updateCourse);
router.delete('/:id', protectRoute, deleteCourse);
router.get('/instructor/my-courses', protectRoute, getInstructorCourses);
router.patch('/:id/publish', protectRoute, togglePublishStatus);

export default router;