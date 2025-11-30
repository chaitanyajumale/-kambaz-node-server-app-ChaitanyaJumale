import model from "./model.js";
import { v4 as uuidv4 } from "uuid";

export default function CoursesDao() {
  
  const findAllCourses = () => {
    return model.find({}, { name: 1, description: 1 });
  };
  
  const findCourseById = (courseId) => {
    return model.findById(courseId);
  };
  
  const findCoursesForEnrolledUser = async (userId, enrollments) => {
    const courses = await model.find({}, { name: 1, description: 1 });
    const enrolledCourses = courses.filter((course) =>
      enrollments.some(
        (enrollment) =>
          enrollment.user === userId && enrollment.course === course._id
      )
    );
    return enrolledCourses;
  };
  
  const createCourse = (course) => {
    const newCourse = {
      ...course,
      _id: uuidv4(),
      image: course.image || "/images/reactjs.jpg"
    };
    return model.create(newCourse);
  };
  
  const deleteCourse = (courseId) => {
    return model.deleteOne({ _id: courseId });
  };
  
  const updateCourse = (courseId, courseUpdates) => {
    return model.updateOne({ _id: courseId }, { $set: courseUpdates });
  };
  
  const findModulesForCourse = (courseId) => {
    return [];
  };
  
  const createModule = (moduleData) => {
    return { _id: uuidv4(), ...moduleData };
  };

  const findAssignmentsForCourse = (courseId) => {
    return [];
  };
  
  const createAssignment = (assignment) => {
    return { _id: uuidv4(), ...assignment };
  };
  
  return {
    findAllCourses,
    findCourseById,
    findCoursesForEnrolledUser,
    createCourse,
    updateCourse,
    deleteCourse,
    findModulesForCourse,
    createModule,
    findAssignmentsForCourse,
    createAssignment
  };
}