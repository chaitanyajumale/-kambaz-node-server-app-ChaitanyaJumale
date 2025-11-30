import CoursesDao from "./dao.js";
import EnrollmentsDao from "../Enrollments/dao.js";

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = async (req, res) => {
    const courses = await dao.findAllCourses();
    res.json(courses);
  };

  const findCoursesForEnrolledUser = async (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    const courses = await enrollmentsDao.findCoursesForUser(userId);
    res.json(courses);
  };

  const createCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    
    if (!currentUser) {
      res.status(401).json({ message: "Must be logged in" });
      return;
    }
    
    if (currentUser.role !== "FACULTY") {
      res.status(403).json({ message: "Only faculty can create courses" });
      return;
    }
    
    const newCourse = await dao.createCourse(req.body);
    await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    res.json(newCourse);
  };

  const deleteCourse = async (req, res) => {
    const { courseId } = req.params;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    const status = await dao.deleteCourse(courseId);
    res.json(status);
  };

  const updateCourse = async (req, res) => {
    const { courseId } = req.params;
    const courseUpdates = req.body;
    const status = await dao.updateCourse(courseId, courseUpdates);
    res.json(status);
  };

  const findCourseById = async (req, res) => {
    const courseId = req.params.courseId;
    const course = await dao.findCourseById(courseId);
    if (course) {
      res.json(course);
    } else {
      res.status(404).json({ message: "Course not found" });
    }
  };

  const findModulesForCourse = async (req, res) => {
    const courseId = req.params.courseId;
    const modules = await dao.findModulesForCourse(courseId);
    res.json(modules);
  };
  
  const createModule = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const courseId = req.params.courseId;
    
    if (!currentUser || currentUser.role !== "FACULTY") {
      res.status(403).json({ message: "Only faculty can create modules" });
      return;
    }
    
    const moduleData = {
      ...req.body,
      course: courseId
    };
    
    const newModule = await dao.createModule(moduleData);
    res.json(newModule);
  };

  const findAssignmentsForCourse = async (req, res) => {
    const courseId = req.params.courseId;
    const assignments = await dao.findAssignmentsForCourse(courseId);
    res.json(assignments);
  };
  
  const createAssignment = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const courseId = req.params.courseId;
    
    if (!currentUser || currentUser.role !== "FACULTY") {
      res.status(403).json({ message: "Only faculty can create assignments" });
      return;
    }
    
    const assignment = {
      ...req.body,
      course: courseId
    };
    
    const newAssignment = await dao.createAssignment(assignment);
    res.json(newAssignment);
  };

  app.get("/api/courses", findAllCourses);
  app.get("/api/courses/:userId/enrolled", findCoursesForEnrolledUser);
  app.post("/api/courses", createCourse);
  app.get("/api/courses/:courseId", findCourseById);
  app.put("/api/courses/:courseId", updateCourse);
  app.delete("/api/courses/:courseId", deleteCourse);

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModule);
  
  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignment);
}