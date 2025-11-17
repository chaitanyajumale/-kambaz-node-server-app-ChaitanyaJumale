const assignment = {
  id: 1, 
  title: "NodeJS Assignment",
  description: "Create a NodeJS server with ExpressJS",
  due: "2021-10-10", 
  completed: false, 
  score: 0,
};

export default function WorkingWithObjects(app) {
  // Get the entire assignment object
  const getAssignment = (req, res) => {
    res.json(assignment);
  };
  
  // Get just the assignment title
  const getAssignmentTitle = (req, res) => {
    res.json(assignment.title);
  };
  
  // Update the assignment title
  const setAssignmentTitle = (req, res) => {
    const { newTitle } = req.params;
    assignment.title = newTitle;
    res.json(assignment);
  };
  
  // Register routes
  app.get("/lab5/assignment", getAssignment);
  app.get("/lab5/assignment/title", getAssignmentTitle);
  app.get("/lab5/assignment/title/:newTitle", setAssignmentTitle);
}