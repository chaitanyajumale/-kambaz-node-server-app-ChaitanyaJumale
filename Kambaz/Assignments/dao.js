import model from "./model.js";
import { v4 as uuidv4 } from "uuid";

export default function AssignmentsDao() {
  const findAssignmentsForCourse = (courseId) => {
    return model.find({ course: courseId });
  };

  const createAssignment = (assignment) => {
    const newAssignment = {
      ...assignment,
      _id: assignment._id || uuidv4()
    };
    return model.create(newAssignment);
  };

  const updateAssignment = (assignmentId, assignmentUpdates) => {
    return model.updateOne({ _id: assignmentId }, { $set: assignmentUpdates });
  };

  const deleteAssignment = (assignmentId) => {
    return model.deleteOne({ _id: assignmentId });
  };

  const findAssignmentById = (assignmentId) => {
    return model.findOne({ _id: assignmentId });
  };

  return {
    findAssignmentsForCourse,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    findAssignmentById
  };
}