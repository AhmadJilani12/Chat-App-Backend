# CourseHub - Online Learning Platform

A comprehensive course platform similar to Coursera, built with modern web technologies. This platform allows instructors to create and manage courses while students can enroll, learn, and track their progress.

## 🚀 Features

### For Students
- **Browse & Search Courses** - Discover courses by category, level, and rating
- **Enroll in Courses** - Join courses and track learning progress
- **Video Learning** - Stream course videos with progress tracking
- **Interactive Dashboard** - Monitor learning progress and achievements
- **Course Reviews** - Rate and review completed courses
- **Certificates** - Earn certificates upon course completion

### For Instructors
- **Course Creation** - Build comprehensive courses with modules and lessons
- **Content Management** - Upload videos, documents, and resources
- **Student Analytics** - Track student engagement and progress
- **Revenue Tracking** - Monitor course sales and earnings
- **Course Management** - Edit, publish, and manage course content

### For Administrators
- **Platform Management** - Oversee all courses and users
- **Analytics Dashboard** - Platform-wide statistics and insights
- **User Management** - Manage instructor and student accounts
- **Content Moderation** - Review and approve course content

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication and authorization
- **Cloudinary** - Media storage and management
- **Socket.io** - Real-time communication
- **Multer** - File upload handling

### Frontend
- **React 18** - Frontend library
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Hook Form** - Form handling
- **Zustand** - State management
- **React Player** - Video player component

## 📁 Project Structure

```
course-platform/
├── src/                          # Backend source code
│   ├── controllers/              # Route controllers
│   │   ├── course.controller.js
│   │   ├── enrollment.controller.js
│   │   └── review.controller.js
│   ├── models/                   # Database models
│   │   ├── user.model.js
│   │   ├── course.model.js
│   │   ├── enrollment.model.js
│   │   └── review.model.js
│   ├── routes/                   # API routes
│   │   ├── auth.route.js
│   │   ├── course.route.js
│   │   ├── enrollment.route.js
│   │   └── review.route.js
│   ├── middleware/               # Custom middleware
│   │   ├── auth.middleware.js
│   │   └── upload.middleware.js
│   ├── lib/                      # Utility libraries
│   │   ├── db.js
│   │   ├── socket.js
│   │   └── cors.config.js
│   ├── scripts/                  # Utility scripts
│   │   └── seedData.js
│   └── index.js                  # Main server file
├── frontend/                     # React frontend
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   ├── pages/                # Page components
│   │   ├── contexts/             # React contexts
│   │   ├── services/             # API services
│   │   └── App.tsx               # Main app component
│   ├── public/
│   └── package.json
├── package.json                  # Backend dependencies
├── .env.example                  # Environment variables template
└── README.md                     # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd course-platform
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your environment variables:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A secure secret key for JWT tokens
   - `CLOUDINARY_*` - Your Cloudinary credentials (optional, for file uploads)

5. **Seed the database with sample data**
   ```bash
   npm run seed
   ```

6. **Start the development servers**
   
   Option 1: Start both backend and frontend together
   ```bash
   npm run dev:full
   ```
   
   Option 2: Start separately
   ```bash
   # Terminal 1 - Backend
   npm run dev
   
   # Terminal 2 - Frontend
   npm run client
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5001

## 🔐 Sample Accounts

After running the seed script, you can use these accounts:

- **Admin**: admin@coursehub.com / admin123
- **Instructor**: john.doe@example.com / password123
- **Student**: student@example.com / password123

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - Get all courses (with filtering)
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create new course (instructor only)
- `PUT /api/courses/:id` - Update course (instructor only)
- `DELETE /api/courses/:id` - Delete course (instructor only)
- `GET /api/courses/featured` - Get featured courses
- `GET /api/courses/categories` - Get course categories

### Enrollments
- `POST /api/enrollments/enroll/:courseId` - Enroll in course
- `GET /api/enrollments/my-enrollments` - Get user enrollments
- `GET /api/enrollments/progress/:courseId` - Get course progress
- `PUT /api/enrollments/progress/:courseId/lesson/:lessonId` - Update lesson progress

### Reviews
- `POST /api/reviews/course/:courseId` - Create course review
- `GET /api/reviews/course/:courseId` - Get course reviews
- `PUT /api/reviews/:reviewId` - Update review
- `DELETE /api/reviews/:reviewId` - Delete review

## 🎨 Frontend Features

### Responsive Design
- Mobile-first design approach
- Responsive navigation and layouts
- Touch-friendly interactions

### Modern UI/UX
- Clean and intuitive interface
- Loading states and animations
- Form validation and error handling
- Toast notifications

### Authentication
- JWT-based authentication
- Protected routes
- Role-based access control
- Persistent login state

## 🔧 Development

### Backend Development
```bash
# Start backend in development mode
npm run dev

# Run database seeder
npm run seed
```

### Frontend Development
```bash
# Start frontend development server
cd frontend
npm start

# Build for production
npm run build
```

### Code Style
- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety (frontend)

## 🚀 Deployment

### Backend Deployment
1. Set up production environment variables
2. Build the application: `npm run build`
3. Start the server: `npm start`

### Frontend Deployment
1. Build the React app: `cd frontend && npm run build`
2. Serve the built files using a web server

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

## 🔮 Future Enhancements

- **Live Video Streaming** - Real-time instructor-led sessions
- **Discussion Forums** - Course-specific discussion boards
- **Mobile App** - Native mobile applications
- **Payment Integration** - Stripe/PayPal integration
- **Advanced Analytics** - Detailed learning analytics
- **Multilingual Support** - Multiple language support
- **Offline Learning** - Download courses for offline viewing

---

**Happy Learning! 🎓**