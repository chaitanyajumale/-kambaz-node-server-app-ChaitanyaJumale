import { v4 as uuidv4 } from "uuid";
import model from "../Courses/model.js";  // Use COURSE model only

export default function ModulesDao() {
  async function findModulesForCourse(courseId) {
    console.log("DAO: Finding modules for course:", courseId);
    const course = await model.findById(courseId);
    console.log("DAO: Course found:", !!course);
    console.log("DAO: Modules count:", course?.modules?.length || 0);
    return course?.modules || [];
  }

  async function createModule(courseId, module) {
    const newModule = { ...module, _id: uuidv4() };
    await model.updateOne(
      { _id: courseId },
      { $push: { modules: newModule } }
    );
    return newModule;
  }

  async function deleteModule(courseId, moduleId) {
    const status = await model.updateOne(
      { _id: courseId },
      { $pull: { modules: { _id: moduleId } } }
    );
    return status;
  }

  async function updateModule(courseId, moduleId, moduleUpdates) {
    const course = await model.findById(courseId);
    const module = course.modules.id(moduleId);
    Object.assign(module, moduleUpdates);
    await course.save();
    return module;
  }

  async function findModuleById(moduleId) {
    const course = await model.findOne({ "modules._id": moduleId });
    if (!course) return null;
    return course.modules.find((m) => m._id === moduleId);
  }

  return {
    findModulesForCourse,
    createModule,
    deleteModule,
    updateModule,
    findModuleById
  };
}