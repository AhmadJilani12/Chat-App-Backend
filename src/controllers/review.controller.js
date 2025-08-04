import Review from '../models/review.model.js';
import Course from '../models/course.model.js';
import Enrollment from '../models/enrollment.model.js';
import User from '../models/user.model.js';

// Create a review
export const createReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { rating, comment } = req.body;
    const studentId = req.user.id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is enrolled in the course
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId
    });

    if (!enrollment) {
      return res.status(403).json({ message: 'You must be enrolled to review this course' });
    }

    // Check if user has already reviewed this course
    const existingReview = await Review.findOne({
      course: courseId,
      student: studentId
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this course' });
    }

    // Create review
    const review = new Review({
      course: courseId,
      student: studentId,
      rating,
      comment,
      isVerifiedPurchase: true
    });

    await review.save();

    // Update course rating statistics
    await updateCourseRatingStats(courseId);

    const populatedReview = await Review.findById(review._id)
      .populate('student', 'fullName profilePic')
      .lean();

    res.status(201).json({
      message: 'Review created successfully',
      review: populatedReview
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a review
export const updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const studentId = req.user.id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review
    if (review.student.toString() !== studentId) {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }

    review.rating = rating || review.rating;
    review.comment = comment || review.comment;
    await review.save();

    // Update course rating statistics
    await updateCourseRatingStats(review.course);

    const populatedReview = await Review.findById(review._id)
      .populate('student', 'fullName profilePic')
      .lean();

    res.json({
      message: 'Review updated successfully',
      review: populatedReview
    });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a review
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const studentId = req.user.id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review or is admin
    if (review.student.toString() !== studentId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    const courseId = review.course;
    await Review.findByIdAndDelete(reviewId);

    // Update course rating statistics
    await updateCourseRatingStats(courseId);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get reviews for a course
export const getCourseReviews = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const reviews = await Review.find({ 
      course: courseId, 
      isApproved: true 
    })
      .populate('student', 'fullName profilePic')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Review.countDocuments({ 
      course: courseId, 
      isApproved: true 
    });

    // Get rating distribution
    const ratingDistribution = await Review.aggregate([
      { $match: { course: course._id, isApproved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ]);

    res.json({
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      ratingDistribution
    });
  } catch (error) {
    console.error('Error fetching course reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's reviews
export const getUserReviews = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const reviews = await Review.find({ student: studentId })
      .populate('course', 'title thumbnail')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Review.countDocuments({ student: studentId });

    res.json({
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Mark review as helpful
export const markReviewHelpful = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { isHelpful } = req.body;
    const userId = req.user.id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user has already voted
    const existingVoteIndex = review.helpfulVotes.findIndex(
      vote => vote.user.toString() === userId
    );

    if (existingVoteIndex >= 0) {
      // Update existing vote
      review.helpfulVotes[existingVoteIndex].isHelpful = isHelpful;
    } else {
      // Add new vote
      review.helpfulVotes.push({
        user: userId,
        isHelpful
      });
    }

    // Calculate helpful count
    review.helpful = review.helpfulVotes.filter(vote => vote.isHelpful).length;

    await review.save();

    res.json({
      message: 'Vote recorded successfully',
      helpful: review.helpful
    });
  } catch (error) {
    console.error('Error marking review as helpful:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Helper function to update course rating statistics
async function updateCourseRatingStats(courseId) {
  try {
    const reviews = await Review.find({ 
      course: courseId, 
      isApproved: true 
    });

    if (reviews.length === 0) {
      await Course.findByIdAndUpdate(courseId, {
        averageRating: 0,
        totalReviews: 0
      });
      return;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    await Course.findByIdAndUpdate(courseId, {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      totalReviews: reviews.length
    });

    // Update instructor rating
    const course = await Course.findById(courseId);
    const instructorCourses = await Course.find({ instructor: course.instructor });
    
    let totalInstructorReviews = 0;
    let totalInstructorRating = 0;

    for (const instructorCourse of instructorCourses) {
      totalInstructorReviews += instructorCourse.totalReviews;
      totalInstructorRating += instructorCourse.averageRating * instructorCourse.totalReviews;
    }

    const instructorAverageRating = totalInstructorReviews > 0 
      ? totalInstructorRating / totalInstructorReviews 
      : 0;

    await User.findByIdAndUpdate(course.instructor, {
      'instructorProfile.rating': Math.round(instructorAverageRating * 10) / 10,
      'instructorProfile.totalReviews': totalInstructorReviews
    });

  } catch (error) {
    console.error('Error updating course rating stats:', error);
  }
}