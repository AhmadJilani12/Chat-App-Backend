import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import { connectDB } from '../lib/db.js';
import User from '../models/user.model.js';
import Course from '../models/course.model.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleUsers = [
  {
    email: 'admin@coursehub.com',
    fullName: 'Admin User',
    password: 'admin123',
    role: 'admin',
    isInstructor: true,
    bio: 'Platform administrator and lead instructor',
    profilePic: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
  },
  {
    email: 'john.doe@example.com',
    fullName: 'John Doe',
    password: 'password123',
    role: 'instructor',
    isInstructor: true,
    bio: 'Full-stack developer with 10+ years of experience',
    expertise: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
    profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    instructorProfile: {
      rating: 4.8,
      totalStudents: 15420,
      totalCourses: 12,
      totalReviews: 2340,
      yearsExperience: 10,
      education: 'Computer Science, MIT',
      certifications: ['AWS Certified', 'Google Cloud Professional']
    }
  },
  {
    email: 'sarah.wilson@example.com',
    fullName: 'Sarah Wilson',
    password: 'password123',
    role: 'instructor',
    isInstructor: true,
    bio: 'UI/UX designer and design systems expert',
    expertise: ['UI/UX Design', 'Figma', 'Design Systems', 'User Research'],
    profilePic: 'https://images.unsplash.com/photo-1494790108755-2616b612b176?w=400&h=400&fit=crop&crop=face',
    instructorProfile: {
      rating: 4.9,
      totalStudents: 8750,
      totalCourses: 8,
      totalReviews: 1250,
      yearsExperience: 8,
      education: 'Design, Parsons School of Design',
      certifications: ['Adobe Certified Expert', 'Google UX Certificate']
    }
  },
  {
    email: 'student@example.com',
    fullName: 'Jane Student',
    password: 'password123',
    role: 'student',
    profilePic: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
  }
];

const sampleCourses = [
  {
    title: 'Complete React Developer Course',
    description: 'Master React from the ground up with this comprehensive course covering hooks, context, testing, and more.',
    shortDescription: 'Learn React from beginner to advanced with hands-on projects and real-world applications.',
    category: 'Programming',
    level: 'Intermediate',
    price: 79.99,
    originalPrice: 129.99,
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=450&fit=crop',
    language: 'English',
    duration: 3600, // 60 hours
    requirements: ['Basic JavaScript knowledge', 'HTML & CSS fundamentals'],
    learningOutcomes: [
      'Build modern React applications',
      'Understand hooks and context',
      'Implement state management',
      'Deploy React apps to production'
    ],
    tags: ['React', 'JavaScript', 'Frontend', 'Web Development'],
    isPublished: true,
    isFeatured: true,
    modules: [
      {
        title: 'React Fundamentals',
        description: 'Learn the basics of React components and JSX',
        order: 1,
        lessons: [
          {
            title: 'Introduction to React',
            description: 'What is React and why use it?',
            duration: 20,
            order: 1,
            isPreview: true,
          },
          {
            title: 'Setting up Development Environment',
            description: 'Install Node.js, npm, and create-react-app',
            duration: 15,
            order: 2,
          },
          {
            title: 'Your First React Component',
            description: 'Create and render your first component',
            duration: 25,
            order: 3,
          }
        ]
      },
      {
        title: 'React Hooks',
        description: 'Master useState, useEffect, and custom hooks',
        order: 2,
        lessons: [
          {
            title: 'useState Hook',
            description: 'Managing component state with useState',
            duration: 30,
            order: 1,
          },
          {
            title: 'useEffect Hook',
            description: 'Side effects and lifecycle methods',
            duration: 35,
            order: 2,
          }
        ]
      }
    ]
  },
  {
    title: 'UI/UX Design Masterclass',
    description: 'Complete guide to user interface and user experience design principles, tools, and best practices.',
    shortDescription: 'Learn UI/UX design from scratch with Figma, user research, and design systems.',
    category: 'Design',
    level: 'Beginner',
    price: 89.99,
    originalPrice: 149.99,
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=450&fit=crop',
    language: 'English',
    duration: 2400, // 40 hours
    requirements: ['No prior design experience needed', 'Computer with internet connection'],
    learningOutcomes: [
      'Create beautiful user interfaces',
      'Conduct user research',
      'Design responsive layouts',
      'Use Figma professionally'
    ],
    tags: ['UI Design', 'UX Design', 'Figma', 'Design Systems'],
    isPublished: true,
    isFeatured: true,
    modules: [
      {
        title: 'Design Fundamentals',
        description: 'Core principles of good design',
        order: 1,
        lessons: [
          {
            title: 'Introduction to UI/UX Design',
            description: 'Understanding the difference between UI and UX',
            duration: 25,
            order: 1,
            isPreview: true,
          },
          {
            title: 'Design Principles',
            description: 'Color theory, typography, and layout',
            duration: 30,
            order: 2,
          }
        ]
      }
    ]
  },
  {
    title: 'Data Science with Python',
    description: 'Learn data analysis, visualization, and machine learning using Python, Pandas, and Scikit-learn.',
    shortDescription: 'Master data science fundamentals with Python and build real-world projects.',
    category: 'Data Science',
    level: 'Intermediate',
    price: 99.99,
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=450&fit=crop',
    language: 'English',
    duration: 4800, // 80 hours
    requirements: ['Basic Python knowledge', 'Statistics fundamentals'],
    learningOutcomes: [
      'Analyze data with Pandas',
      'Create visualizations',
      'Build machine learning models',
      'Deploy ML applications'
    ],
    tags: ['Python', 'Data Science', 'Machine Learning', 'Pandas'],
    isPublished: true,
    isFeatured: true,
    modules: [
      {
        title: 'Python for Data Science',
        description: 'Essential Python libraries for data analysis',
        order: 1,
        lessons: [
          {
            title: 'NumPy Fundamentals',
            description: 'Working with arrays and mathematical operations',
            duration: 45,
            order: 1,
            isPreview: true,
          }
        ]
      }
    ]
  },
  {
    title: 'Digital Marketing Strategy',
    description: 'Comprehensive guide to digital marketing including SEO, social media, content marketing, and analytics.',
    shortDescription: 'Learn digital marketing strategies to grow your business online.',
    category: 'Marketing',
    level: 'Beginner',
    price: 69.99,
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=450&fit=crop',
    language: 'English',
    duration: 1800, // 30 hours
    requirements: ['No prior marketing experience needed'],
    learningOutcomes: [
      'Create marketing strategies',
      'Master SEO techniques',
      'Run social media campaigns',
      'Analyze marketing metrics'
    ],
    tags: ['Digital Marketing', 'SEO', 'Social Media', 'Analytics'],
    isPublished: true,
    modules: [
      {
        title: 'Marketing Fundamentals',
        description: 'Understanding digital marketing landscape',
        order: 1,
        lessons: [
          {
            title: 'Introduction to Digital Marketing',
            description: 'Overview of digital marketing channels',
            duration: 20,
            order: 1,
            isPreview: true,
          }
        ]
      }
    ]
  }
];

async function seedDatabase() {
  try {
    await connectDB();
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const hashedPassword = await bcryptjs.hash('password123', 12);
    const usersWithHashedPasswords = sampleUsers.map(user => ({
      ...user,
      password: hashedPassword
    }));

    const createdUsers = await User.insertMany(usersWithHashedPasswords);
    console.log(`👥 Created ${createdUsers.length} users`);

    // Find instructors
    const instructors = createdUsers.filter(user => user.isInstructor);
    
    // Create courses with instructor references
    const coursesWithInstructors = sampleCourses.map((course, index) => ({
      ...course,
      instructor: instructors[index % instructors.length]._id,
      enrollmentCount: Math.floor(Math.random() * 1000) + 100,
      averageRating: 4 + Math.random(),
      totalReviews: Math.floor(Math.random() * 500) + 50
    }));

    const createdCourses = await Course.insertMany(coursesWithInstructors);
    console.log(`📚 Created ${createdCourses.length} courses`);

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📝 Sample Accounts:');
    console.log('Admin: admin@coursehub.com / admin123');
    console.log('Instructor: john.doe@example.com / password123');
    console.log('Student: student@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeder if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}

export default seedDatabase;