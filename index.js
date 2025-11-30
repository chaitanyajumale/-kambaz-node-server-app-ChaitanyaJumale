import express from 'express';
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import session from "express-session";
import Hello from "./Hello.js";
import Lab5 from "./lab5/index.js";
import db from "./Kambaz/Database/index.js";
import UserRoutes from "./Kambaz/Users/routes.js";
import CourseRoutes from "./Kambaz/Courses/routes.js";
import ModulesRoutes from "./Kambaz/Modules/routes.js";
import AssignmentRoutes from "./Kambaz/Assignments/routes.js";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes.js";
import QuizRoutes from "./Kambaz/Quizzes/routes.js";

const CONNECTION_STRING = process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz"
mongoose.connect(CONNECTION_STRING);
const app = express();

app.use(
  cors({
    credentials: true,
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json());
const sessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};

if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
    // domain: ".onrender.com",
  };
}

app.use(session(sessionOptions));

// Debug endpoint to check session
app.get('/api/debug/session', (req, res) => {
  console.log('=== SESSION DEBUG ===');
  console.log('Session ID:', req.sessionID);
  console.log('Session Data:', req.session);
  console.log('Current User:', req.session["currentUser"]);
  console.log('Cookies received:', req.headers.cookie);
  console.log('===================');
  
  res.json({
    sessionId: req.sessionID,
    sessionExists: !!req.session,
    currentUser: req.session["currentUser"] || null,
    cookiesReceived: req.headers.cookie || 'none',
    sessionData: req.session
  });
});

// Testinfg setting session
app.post('/api/debug/set-session', (req, res) => {
  req.session["testValue"] = "test-" + Date.now();
  req.session["currentUser"] = { _id: "123", username: "test" };
  console.log('Set test session:', req.session);
  res.json({ 
    message: 'Session set', 
    session: req.session,
    sessionId: req.sessionID 
  });
});

// Testing if session persists
app.get('/api/debug/check-session', (req, res) => {
  console.log('Checking session persistence:', req.session);
  res.json({
    testValue: req.session["testValue"] || 'not found',
    currentUser: req.session["currentUser"] || 'not found',
    sessionId: req.sessionID
  });
});

// Routes
UserRoutes(app, db);
CourseRoutes(app, db);
ModulesRoutes(app, db);
AssignmentRoutes(app, db);
EnrollmentRoutes(app, db);
Lab5(app);
Hello(app);

app.listen(process.env.PORT || 4000);
