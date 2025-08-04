import Course from '../models/course.model.js';
import Enrollment from '../models/enrollment.model.js';
import Review from '../models/review.model.js';
import User from '../models/user.model.js';
import mongoose from 'mongoose';

// Get all courses with pagination and filtering
export const getAllCourses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      level,
      minPrice,
      maxPrice,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      featured
    } = req.query;

    const filter = { isPublished: true };

    // Apply filters
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (featured === 'true') filter.isFeatured = true;
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Search functionality
    if (search) {
      filter.$text = { $search: search };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const courses = await Course.find(filter)
      .populate('instructor', 'fullName profilePic instructorProfile')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Course.countDocuments(filter);

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get course by ID with detailed information
export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const course = await Course.findById(id)
      .populate('instructor', 'fullName profilePic bio instructorProfile socialLinks')
      .lean();

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is enrolled
    let isEnrolled = false;
    let userProgress = null;
    
    if (userId) {
      const enrollment = await Enrollment.findOne({
        student: userId,
        course: id
      });
      
      if (enrollment) {
        isEnrolled = true;
        userProgress = enrollment;
      }
    }

    // Get recent reviews
    const reviews = await Review.find({ course: id, isApproved: true })
      .populate('student', 'fullName profilePic')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({
      course,
      isEnrolled,
      userProgress,
      reviews
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new course (Instructor only)
export const createCourse = async (req, res) => {
  try {
    const instructorId = req.user.id;

    // Check if user is an instructor
    const instructor = await User.findById(instructorId);
    if (!instructor.isInstructor && instructor.role !== 'admin') {
      return res.status(403).json({ message: 'Only instructors can create courses' });
    }

    const courseData = {
      ...req.body,
      instructor: instructorId
    };

    const course = new Course(courseData);
    await course.save();

    // Update instructor's total courses count
    await User.findByIdAndUpdate(instructorId, {
      $inc: { 'instructorProfile.totalCourses': 1 }
    });

    const populatedCourse = await Course.findById(course._id)
      .populate('instructor', 'fullName profilePic');

    res.status(201).json(populatedCourse);
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update course (Instructor/Admin only)
export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check authorization
    if (course.instructor.toString() !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this course' });
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      { ...req.body, lastUpdated: new Date() },
      { new: true, runValidators: true }
    ).populate('instructor', 'fullName profilePic');

    res.json(updatedCourse);
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete course (Instructor/Admin only)
export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check authorization
    if (course.instructor.toString() !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this course' });
    }

    // Check if course has enrollments
    const enrollmentCount = await Enrollment.countDocuments({ course: id });
    if (enrollmentCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete course with active enrollments' 
      });
    }

    await Course.findByIdAndDelete(id);
    await Review.deleteMany({ course: id });

    // Update instructor's total courses count
    await User.findByIdAndUpdate(course.instructor, {
      $inc: { 'instructorProfile.totalCourses': -1 }
    });

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get instructor's courses
export const getInstructorCourses = async (req, res) => {
  try {
    const instructorId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const courses = await Course.find({ instructor: instructorId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Course.countDocuments({ instructor: instructorId });

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching instructor courses:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get course categories
export const getCourseCategories = async (req, res) => {
  try {
    const categories = await Course.distinct('category', { isPublished: true });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get featured courses
export const getFeaturedCourses = async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const courses = await Course.find({ 
      isPublished: true, 
      isFeatured: true 
    })
      .populate('instructor', 'fullName profilePic')
      .sort({ averageRating: -1, enrollmentCount: -1 })
      .limit(parseInt(limit))
      .lean();

    res.json(courses);
  } catch (error) {
    console.error('Error fetching featured courses:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Toggle course publish status
export const togglePublishStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check authorization
    if (course.instructor.toString() !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    course.isPublished = !course.isPublished;
    await course.save();

    res.json({ message: `Course ${course.isPublished ? 'published' : 'unpublished'} successfully` });
  } catch (error) {
    console.error('Error toggling publish status:', error);
    res.status(500).json({ message: 'Server error' });
  }
};