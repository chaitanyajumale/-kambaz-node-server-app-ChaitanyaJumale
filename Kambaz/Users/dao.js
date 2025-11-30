import model from "./model.js";
import { v4 as uuidv4 } from "uuid";

export default function UsersDao() {
  const createUser = (user) => {
    const newUser = { 
      ...user, 
      _id: user._id || uuidv4() 
    };
    return model.create(newUser);
  };
  
  const findAllUsers = () => model.find();
  
  const findUserById = (userId) => model.findById(userId);
  
  const findUserByUsername = (username) => model.findOne({ username: username });
  
  const findUserByCredentials = (username, password) =>
    model.findOne({ username, password });
  
  const findUsersByRole = (role) => model.find({ role });
  
  const findUsersByPartialName = (partialName) => {
    const regex = new RegExp(partialName, "i");
    return model.find({
      $or: [{ firstName: { $regex: regex } }, { lastName: { $regex: regex } }],
    });
  };
  
  const updateUser = (userId, userUpdates) => {
    return model.updateOne({ _id: userId }, { $set: userUpdates });
  };
  
  const deleteUser = (userId) => model.deleteOne({ _id: userId });
  
  const findCoursesForUser = (userId) => {
    return [];
  };
  
  const enrollUserInCourse = (userId, courseId) => {
    return { _id: uuidv4(), user: userId, course: courseId };
  };
  
  const unenrollUserFromCourse = (userId, courseId) => {
  };
  
  return {
    createUser, 
    findAllUsers, 
    findUserById, 
    findUserByUsername, 
    findUserByCredentials, 
    findUsersByRole,
    findUsersByPartialName,
    updateUser, 
    deleteUser,
    findCoursesForUser,
    enrollUserInCourse,
    unenrollUserFromCourse
  };
}