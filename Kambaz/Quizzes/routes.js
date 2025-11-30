import QuizzesDao from "./dao.js";

export default function QuizRoutes(app, db) {
  const dao = QuizzesDao(db);
  
  // ==================== QUIZ ROUTES ====================
  
  // Get all quizzes for a course
  const findQuizzesForCourse = (req, res) => {
    const { courseId } = req.params;
    const currentUser = req.session["currentUser"];
    
    let quizzes = dao.findQuizzesForCourse(courseId);
    
    // Students only see published quizzes
    if (currentUser && currentUser.role === "STUDENT") {
      quizzes = quizzes.filter((quiz) => quiz.published);
    }
    
    res.json(quizzes);
  };
  
  // Get specific quiz
  const findQuizById = (req, res) => {
    const { quizId } = req.params;
    const quiz = dao.findQuizById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    
    res.json(quiz);
  };
  
  // Create quiz (FACULTY only)
  const createQuiz = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { courseId } = req.params;
    
    if (!currentUser) {
      return res.status(401).json({ message: "Must be logged in" });
    }
    
    if (currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can create quizzes" });
    }
    
    const quiz = {
      ...req.body,
      course: courseId,
      _id: Date.now().toString()
    };
    
    const newQuiz = dao.createQuiz(quiz);
    res.json(newQuiz);
  };
  
  // Update quiz (FACULTY only)
  const updateQuiz = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser) {
      return res.status(401).json({ message: "Must be logged in" });
    }
    
    if (currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can update quizzes" });
    }
    
    const updatedQuiz = dao.updateQuiz(quizId, req.body);
    res.json(updatedQuiz);
  };
  
  // Delete quiz (FACULTY only)
  const deleteQuiz = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser) {
      return res.status(401).json({ message: "Must be logged in" });
    }
    
    if (currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can delete quizzes" });
    }
    
    dao.deleteQuiz(quizId);
    res.sendStatus(204);
  };
  
  // Publish quiz (FACULTY only)
  const publishQuiz = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser || currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can publish quizzes" });
    }
    
    const quiz = dao.publishQuiz(quizId);
    res.json(quiz);
  };
  
  // Unpublish quiz (FACULTY only)
  const unpublishQuiz = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser || currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can unpublish quizzes" });
    }
    
    const quiz = dao.unpublishQuiz(quizId);
    res.json(quiz);
  };
  
  // ==================== QUESTION ROUTES ====================
  
  // Get all questions for a quiz
  const findQuestionsForQuiz = (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];
    
    let questions = dao.findQuestionsForQuiz(quizId);
    
    // For students, don't send correct answers unless taking quiz
    if (currentUser && currentUser.role === "STUDENT") {
      questions = questions.map((q) => {
        const { correctAnswer, possibleAnswers, choices, ...rest } = q;
        
        // For multiple choice, remove correct flag
        if (q.type === "multiple-choice") {
          return {
            ...rest,
            choices: choices?.map(({ correct, ...choice }) => choice)
          };
        }
        
        return rest;
      });
    }
    
    res.json(questions);
  };
  
  // Create question (FACULTY only)
  const createQuestion = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser || currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can create questions" });
    }
    
    const question = {
      ...req.body,
      quizId,
      _id: Date.now().toString()
    };
    
    const newQuestion = dao.createQuestion(question);
    res.json(newQuestion);
  };
  
  // Update question (FACULTY only)
  const updateQuestion = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { questionId } = req.params;
    
    if (!currentUser || currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can update questions" });
    }
    
    const updatedQuestion = dao.updateQuestion(questionId, req.body);
    res.json(updatedQuestion);
  };
  
  // Delete question (FACULTY only)
  const deleteQuestion = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { questionId } = req.params;
    
    if (!currentUser || currentUser.role !== "FACULTY") {
      return res.status(403).json({ message: "Only faculty can delete questions" });
    }
    
    dao.deleteQuestion(questionId);
    res.sendStatus(204);
  };
  
  // ==================== ATTEMPT ROUTES ====================
  
  // Get attempts for a quiz (current user only)
  const findAttemptsForQuiz = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser) {
      return res.status(401).json({ message: "Must be logged in" });
    }
    
    const attempts = dao.findAttemptsForQuiz(quizId, currentUser._id);
    res.json(attempts);
  };
  
  // Start quiz attempt
  const startAttempt = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser) {
      return res.status(401).json({ message: "Must be logged in" });
    }
    
    // Check if quiz exists and is published (for students)
    const quiz = dao.findQuizById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    
    if (currentUser.role === "STUDENT" && !quiz.published) {
      return res.status(403).json({ message: "Quiz is not available" });
    }
    
    // Check attempt limit
    const existingAttempts = dao.findAttemptsForQuiz(quizId, currentUser._id);
    if (quiz.multipleAttempts && quiz.maxAttempts) {
      if (existingAttempts.length >= quiz.maxAttempts) {
        return res.status(400).json({ 
          message: `Maximum attempts (${quiz.maxAttempts}) reached` 
        });
      }
    }
    
    const attempt = {
      quizId,
      userId: currentUser._id,
      answers: []
    };
    
    const newAttempt = dao.createAttempt(attempt);
    res.json(newAttempt);
  };
  
  // Submit quiz attempt
  const submitAttempt = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { attemptId } = req.params;
    const { answers } = req.body;
    
    if (!currentUser) {
      return res.status(401).json({ message: "Must be logged in" });
    }
    
    const attempt = dao.findAttemptById(attemptId);
    if (!attempt) {
      return res.status(404).json({ message: "Attempt not found" });
    }
    
    if (attempt.userId !== currentUser._id) {
      return res.status(403).json({ message: "Not your attempt" });
    }
    
    if (attempt.submittedAt) {
      return res.status(400).json({ message: "Already submitted" });
    }
    
    const submittedAttempt = dao.submitAttempt(attemptId, answers);
    res.json(submittedAttempt);
  };
  
  // Get latest attempt with grading
  const getLatestAttempt = (req, res) => {
    const currentUser = req.session["currentUser"];
    const { quizId } = req.params;
    
    if (!currentUser) {
      return res.status(401).json({ message: "Must be logged in" });
    }
    
    const attempt = dao.getLatestAttempt(quizId, currentUser._id);
    if (!attempt) {
      return res.status(404).json({ message: "No attempts found" });
    }
    
    res.json(attempt);
  };
  
  // ==================== ROUTE REGISTRATION ====================
  
  // Quiz routes
  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuiz);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
  app.put("/api/quizzes/:quizId/publish", publishQuiz);
  app.put("/api/quizzes/:quizId/unpublish", unpublishQuiz);
  
  // Question routes
  app.get("/api/quizzes/:quizId/questions", findQuestionsForQuiz);
  app.post("/api/quizzes/:quizId/questions", createQuestion);
  app.put("/api/questions/:questionId", updateQuestion);
  app.delete("/api/questions/:questionId", deleteQuestion);
  
  // Attempt routes
  app.get("/api/quizzes/:quizId/attempts", findAttemptsForQuiz);
  app.post("/api/quizzes/:quizId/attempts", startAttempt);
  app.put("/api/attempts/:attemptId/submit", submitAttempt);
  app.get("/api/quizzes/:quizId/attempts/latest", getLatestAttempt);
}