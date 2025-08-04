import express from 'express';
import {
  createReview,
  updateReview,
  deleteReview,
  getCourseReviews,
  getUserReviews,
  markReviewHelpful
} from '../controllers/review.controller.js';
import { protectRoute } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public routes
router.get('/course/:courseId', getCourseReviews);

// Protected routes
router.use(protectRoute);

router.post('/course/:courseId', createReview);
router.put('/:reviewId', updateReview);
router.delete('/:reviewId', deleteReview);
router.get('/my-reviews', getUserReviews);
router.post('/:reviewId/helpful', markReviewHelpful);

export default router;