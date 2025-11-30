import EnrollmentsDao from "./dao.js";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();

  const findEnrollmentsForUser = async (req, res) => {
    const currentUser = req.session["currentUser"];
    
    if (!currentUser) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    
    const enrollments = await dao.findEnrollmentsForUser(currentUser._id);
    res.json(enrollments);
  };

  const enrollUserInCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const courseId = req.params.courseId;
    
    if (!currentUser) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const isEnrolled = await dao.isUserEnrolledInCourse(currentUser._id, courseId);
    if (isEnrolled) {
      res.status(400).json({ message: "Already enrolled" });
      return;
    }
    
    const enrollment = await dao.enrollUserInCourse(currentUser._id, courseId);
    res.json(enrollment);
  };

  const unenrollUserFromCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const courseId = req.params.courseId;
    
    if (!currentUser) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    
    await dao.unenrollUserFromCourse(currentUser._id, courseId);
    res.sendStatus(204);
  };

  const getAllEnrollments = async (req, res) => {
    const enrollments = await dao.getAllEnrollments();
    res.json(enrollments);
  };

  app.get("/api/enrollments", findEnrollmentsForUser);
  app.post("/api/enrollments/:courseId", enrollUserInCourse);
  app.delete("/api/enrollments/:courseId", unenrollUserFromCourse);
  app.get("/api/enrollments/debug/all", getAllEnrollments);
}