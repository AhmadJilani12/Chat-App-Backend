import express from 'express';
import authRoutes from './routes/auth.route.js';
import messageRoute from './routes/message.route.js';
import courseRoutes from './routes/course.route.js';
import enrollmentRoutes from './routes/enrollment.route.js';
import reviewRoutes from './routes/review.route.js';
import cors from 'cors';
import {app , server}  from './lib/socket.js';
import dotenv from 'dotenv';
import {connectDB}  from './lib/db.js';
import cookieParser from 'cookie-parser';
import { allowedOrigins } from './lib/cors.config.js';
import path from "path";

dotenv.config();

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoute);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/reviews", reviewRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Course Platform API is running",
    timestamp: new Date().toISOString()
  });
});

// Default route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Course Platform API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      courses: "/api/courses",
      enrollments: "/api/enrollments",
      reviews: "/api/reviews",
      messages: "/api/messages",
      health: "/api/health"
    }
  });
});

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📚 Course Platform API available at http://localhost:${PORT}`);
    connectDB();
});



