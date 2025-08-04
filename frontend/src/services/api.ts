import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login if unauthorized
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Course API functions
export const courseAPI = {
  getAllCourses: (params?: any) => api.get('/courses', { params }),
  getCourse: (id: string) => api.get(`/courses/${id}`),
  createCourse: (data: any) => api.post('/courses', data),
  updateCourse: (id: string, data: any) => api.put(`/courses/${id}`, data),
  deleteCourse: (id: string) => api.delete(`/courses/${id}`),
  getFeaturedCourses: () => api.get('/courses/featured'),
  getCategories: () => api.get('/courses/categories'),
  getInstructorCourses: (params?: any) => api.get('/courses/instructor/my-courses', { params }),
  togglePublish: (id: string) => api.patch(`/courses/${id}/publish`),
};

// Enrollment API functions
export const enrollmentAPI = {
  enrollInCourse: (courseId: string) => api.post(`/enrollments/enroll/${courseId}`),
  getMyEnrollments: (params?: any) => api.get('/enrollments/my-enrollments', { params }),
  getEnrollmentProgress: (courseId: string) => api.get(`/enrollments/progress/${courseId}`),
  updateLessonProgress: (courseId: string, lessonId: string, data: any) => 
    api.put(`/enrollments/progress/${courseId}/lesson/${lessonId}`, data),
  unenrollFromCourse: (courseId: string) => api.delete(`/enrollments/unenroll/${courseId}`),
  getCourseEnrollments: (courseId: string, params?: any) => 
    api.get(`/enrollments/course/${courseId}`, { params }),
};

// Review API functions
export const reviewAPI = {
  createReview: (courseId: string, data: any) => api.post(`/reviews/course/${courseId}`, data),
  updateReview: (reviewId: string, data: any) => api.put(`/reviews/${reviewId}`, data),
  deleteReview: (reviewId: string) => api.delete(`/reviews/${reviewId}`),
  getCourseReviews: (courseId: string, params?: any) => 
    api.get(`/reviews/course/${courseId}`, { params }),
  getMyReviews: (params?: any) => api.get('/reviews/my-reviews', { params }),
  markReviewHelpful: (reviewId: string, isHelpful: boolean) => 
    api.post(`/reviews/${reviewId}/helpful`, { isHelpful }),
};

// Auth API functions
export const authAPI = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (data: any) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

export default api;