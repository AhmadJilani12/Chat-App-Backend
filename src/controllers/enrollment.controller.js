import Enrollment from '../models/enrollment.model.js';
import Course from '../models/course.model.js';
import User from '../models/user.model.js';

// Enroll in a course
export const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (!course.isPublished) {
      return res.status(400).json({ message: 'Course is not available for enrollment' });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Create enrollment
    const enrollment = new Enrollment({
      student: studentId,
      course: courseId,
      amountPaid: course.price
    });

    await enrollment.save();

    // Update course enrollment count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrollmentCount: 1 }
    });

    // Update instructor's total students count
    await User.findByIdAndUpdate(course.instructor, {
      $inc: { 'instructorProfile.totalStudents': 1 }
    });

    const populatedEnrollment = await Enrollment.findById(enrollment._id)
      .populate('course', 'title thumbnail instructor')
      .populate('student', 'fullName email');

    res.status(201).json({
      message: 'Successfully enrolled in course',
      enrollment: populatedEnrollment
    });
  } catch (error) {
    console.error('Error enrolling in course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's enrollments
export const getUserEnrollments = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;

    const filter = { student: studentId };
    
    if (status === 'completed') {
      filter.isCompleted = true;
    } else if (status === 'in-progress') {
      filter.isCompleted = false;
    }

    const enrollments = await Enrollment.find(filter)
      .populate('course', 'title thumbnail instructor duration averageRating modules')
      .populate({
        path: 'course',
        populate: {
          path: 'instructor',
          select: 'fullName profilePic'
        }
      })
      .sort({ lastAccessed: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Enrollment.countDocuments(filter);

    res.json({
      enrollments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get specific enrollment with progress
export const getEnrollmentProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId
    })
      .populate({
        path: 'course',
        select: 'title modules',
        populate: {
          path: 'modules.lessons',
          select: 'title duration order'
        }
      })
      .lean();

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    res.json(enrollment);
  } catch (error) {
    console.error('Error fetching enrollment progress:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update lesson progress
export const updateLessonProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { watchTime, completed = false } = req.body;
    const studentId = req.user.id;

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId
    });

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Find existing progress for this lesson
    const existingProgressIndex = enrollment.progress.findIndex(
      p => p.lessonId.toString() === lessonId
    );

    if (existingProgressIndex >= 0) {
      // Update existing progress
      enrollment.progress[existingProgressIndex].watchTime = watchTime || enrollment.progress[existingProgressIndex].watchTime;
      enrollment.progress[existingProgressIndex].completed = completed;
      enrollment.progress[existingProgressIndex].lastWatched = new Date();
      
      if (completed && !enrollment.progress[existingProgressIndex].completedAt) {
        enrollment.progress[existingProgressIndex].completedAt = new Date();
      }
    } else {
      // Add new progress entry
      enrollment.progress.push({
        lessonId,
        watchTime: watchTime || 0,
        completed,
        completedAt: completed ? new Date() : null,
        lastWatched: new Date()
      });
    }

    // Update last accessed
    enrollment.lastAccessed = new Date();

    // Calculate completion percentage
    const course = await Course.findById(courseId).lean();
    let totalLessons = 0;
    course.modules.forEach(module => {
      totalLessons += module.lessons.length;
    });

    const completedLessons = enrollment.progress.filter(p => p.completed).length;
    enrollment.completionPercentage = Math.round((completedLessons / totalLessons) * 100);

    // Check if course is completed
    if (enrollment.completionPercentage === 100 && !enrollment.isCompleted) {
      enrollment.isCompleted = true;
      enrollment.completedAt = new Date();
    }

    await enrollment.save();

    res.json({
      message: 'Progress updated successfully',
      completionPercentage: enrollment.completionPercentage,
      isCompleted: enrollment.isCompleted
    });
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get course enrollments (for instructors)
export const getCourseEnrollments = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const instructorId = req.user.id;

    // Verify instructor owns the course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor.toString() !== instructorId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const enrollments = await Enrollment.find({ course: courseId })
      .populate('student', 'fullName email profilePic')
      .sort({ enrolledAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Enrollment.countDocuments({ course: courseId });

    // Calculate stats
    const completedCount = await Enrollment.countDocuments({ 
      course: courseId, 
      isCompleted: true 
    });

    const averageCompletion = await Enrollment.aggregate([
      { $match: { course: course._id } },
      { $group: { _id: null, avgCompletion: { $avg: '$completionPercentage' } } }
    ]);

    res.json({
      enrollments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      stats: {
        totalEnrollments: total,
        completedEnrollments: completedCount,
        averageCompletion: averageCompletion[0]?.avgCompletion || 0
      }
    });
  } catch (error) {
    console.error('Error fetching course enrollments:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Unenroll from course
export const unenrollFromCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const enrollment = await Enrollment.findOneAndDelete({
      student: studentId,
      course: courseId
    });

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Update course enrollment count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrollmentCount: -1 }
    });

    // Update instructor's total students count
    const course = await Course.findById(courseId);
    await User.findByIdAndUpdate(course.instructor, {
      $inc: { 'instructorProfile.totalStudents': -1 }
    });

    res.json({ message: 'Successfully unenrolled from course' });
  } catch (error) {
    console.error('Error unenrolling from course:', error);
    res.status(500).json({ message: 'Server error' });
  }
};