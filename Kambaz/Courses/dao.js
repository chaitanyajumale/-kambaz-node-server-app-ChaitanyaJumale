import model from "./model.js";
import { v4 as uuidv4 } from "uuid";
import AssignmentsDao from "../Assignments/dao.js";

export default function CoursesDao() {
  const assignmentsDao = AssignmentsDao();
  
  const findAllCourses = () => {
    return model.find({}, { name: 1, description: 1 });
  };
  
  const findCourseById = (courseId) => {
    return model.findById(courseId);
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
  
  // REMOVE THESE TWO - They're in ModulesDao
  // const findModulesForCourse = (courseId) => {
  //   return [];
  // };
  // const createModule = (moduleData) => {
  //   return { _id: uuidv4(), ...moduleData };
  // };

  const findAssignmentsForCourse = (courseId) => {
    return assignmentsDao.findAssignmentsForCourse(courseId);
  };
  
  const createAssignment = (assignment) => {
    return assignmentsDao.createAssignment(assignment);
  };

  const updateAssignment = (assignmentId, assignmentUpdates) => {
    return assignmentsDao.updateAssignment(assignmentId, assignmentUpdates);
  };

  const deleteAssignment = (assignmentId) => {
    return assignmentsDao.deleteAssignment(assignmentId);
  };

  const findAssignmentById = (assignmentId) => {
    return assignmentsDao.findAssignmentById(assignmentId);
  };
  
  return {
    findAllCourses,
    findCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    findAssignmentsForCourse,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    findAssignmentById
  };
}