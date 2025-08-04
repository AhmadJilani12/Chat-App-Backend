import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profilePic: {
    type: String,
    default: ""
  },
  role: {
    type: String,
    enum: ['student', 'instructor', 'admin'],
    default: 'student'
  },
  bio: {
    type: String,
    maxlength: 500
  },
  expertise: [String],
  website: String,
  socialLinks: {
    linkedin: String,
    twitter: String,
    youtube: String,
    github: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isInstructor: {
    type: Boolean,
    default: false
  },
  instructorProfile: {
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalStudents: {
      type: Number,
      default: 0
    },
    totalCourses: {
      type: Number,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    yearsExperience: Number,
    education: String,
    certifications: [String]
  },
  preferences: {
    newsletter: {
      type: Boolean,
      default: true
    },
    courseUpdates: {
      type: Boolean,
      default: true
    },
    language: {
      type: String,
      default: 'en'
    }
  },
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isInstructor: 1 });

const User = mongoose.model("User", userSchema);

export default User;