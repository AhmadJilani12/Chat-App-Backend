import express from 'express';
import {
  enrollInCourse,
  getUserEnrollments,
  getEnrollmentProgress,
  updateLessonProgress,
  getCourseEnrollments,
  unenrollFromCourse
} from '../controllers/enrollment.controller.js';
import { protectRoute } from '../middleware/auth.middleware.js';

const router = express.Router();

// All enrollment routes require authentication
router.use(protectRoute);

// Student enrollment routes
router.post('/enroll/:courseId', enrollInCourse);
router.get('/my-enrollments', getUserEnrollments);
router.get('/progress/:courseId', getEnrollmentProgress);
router.put('/progress/:courseId/lesson/:lessonId', updateLessonProgress);
router.delete('/unenroll/:courseId', unenrollFromCourse);

// Instructor enrollment routes
router.get('/course/:courseId', getCourseEnrollments);

export default router;