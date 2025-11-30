import { v4 as uuidv4 } from "uuid";

export default function QuizzesDao(db) {
  
  // ==================== QUIZ CRUD ====================
  
  const findAllQuizzes = () => db.quizzes;
  
  const findQuizzesForCourse = (courseId) => 
    db.quizzes.filter((quiz) => quiz.course === courseId);
  
  const findQuizById = (quizId) => 
    db.quizzes.find((quiz) => quiz._id === quizId);
  
  const createQuiz = (quiz) => {
    const newQuiz = { 
      ...quiz, 
      _id: quiz._id || uuidv4(),
      published: quiz.published || false,
      points: quiz.points || 0
    };
    db.quizzes = [...db.quizzes, newQuiz];
    return newQuiz;
  };
  
  const updateQuiz = (quizId, quizUpdates) => {
    db.quizzes = db.quizzes.map((quiz) =>
      quiz._id === quizId ? { ...quiz, ...quizUpdates } : quiz
    );
    return db.quizzes.find((quiz) => quiz._id === quizId);
  };
  
  const deleteQuiz = (quizId) => {
    // Also delete all questions for this quiz
    db.questions = db.questions.filter((q) => q.quizId !== quizId);
    // Also delete all attempts for this quiz
    db.attempts = db.attempts.filter((a) => a.quizId !== quizId);
    // Delete the quiz
    db.quizzes = db.quizzes.filter((quiz) => quiz._id !== quizId);
  };
  
  const publishQuiz = (quizId) => {
    return updateQuiz(quizId, { published: true });
  };
  
  const unpublishQuiz = (quizId) => {
    return updateQuiz(quizId, { published: false });
  };
  
  // ==================== QUESTIONS ====================
  
  const findQuestionsForQuiz = (quizId) =>
    db.questions.filter((question) => question.quizId === quizId);
  
  const findQuestionById = (questionId) =>
    db.questions.find((question) => question._id === questionId);
  
  const createQuestion = (question) => {
    const newQuestion = {
      ...question,
      _id: question._id || uuidv4()
    };
    db.questions = [...db.questions, newQuestion];
    
    // Update quiz total points
    const quizQuestions = findQuestionsForQuiz(question.quizId);
    const totalPoints = quizQuestions.reduce((sum, q) => sum + (q.points || 0), 0);
    updateQuiz(question.quizId, { points: totalPoints });
    
    return newQuestion;
  };
  
  const updateQuestion = (questionId, questionUpdates) => {
    const question = findQuestionById(questionId);
    
    db.questions = db.questions.map((q) =>
      q._id === questionId ? { ...q, ...questionUpdates } : q
    );
    
    // Update quiz total points
    if (question) {
      const quizQuestions = findQuestionsForQuiz(question.quizId);
      const totalPoints = quizQuestions.reduce((sum, q) => sum + (q.points || 0), 0);
      updateQuiz(question.quizId, { points: totalPoints });
    }
    
    return db.questions.find((q) => q._id === questionId);
  };
  
  const deleteQuestion = (questionId) => {
    const question = findQuestionById(questionId);
    
    db.questions = db.questions.filter((q) => q._id !== questionId);
    
    // Update quiz total points
    if (question) {
      const quizQuestions = findQuestionsForQuiz(question.quizId);
      const totalPoints = quizQuestions.reduce((sum, q) => sum + (q.points || 0), 0);
      updateQuiz(question.quizId, { points: totalPoints });
    }
  };
  
  // ==================== ATTEMPTS ====================
  
  const findAttemptsForQuiz = (quizId, userId) =>
    db.attempts.filter((attempt) => 
      attempt.quizId === quizId && attempt.userId === userId
    );
  
  const findAttemptById = (attemptId) =>
    db.attempts.find((attempt) => attempt._id === attemptId);
  
  const createAttempt = (attempt) => {
    const userAttempts = findAttemptsForQuiz(attempt.quizId, attempt.userId);
    
    const newAttempt = {
      ...attempt,
      _id: attempt._id || uuidv4(),
      attemptNumber: userAttempts.length + 1,
      startedAt: attempt.startedAt || new Date().toISOString()
    };
    
    db.attempts = [...db.attempts, newAttempt];
    return newAttempt;
  };
  
  const submitAttempt = (attemptId, answers) => {
    const attempt = findAttemptById(attemptId);
    if (!attempt) return null;
    
    // Calculate score
    const questions = findQuestionsForQuiz(attempt.quizId);
    let score = 0;
    
    answers.forEach((answer) => {
      const question = questions.find((q) => q._id === answer.questionId);
      if (!question) return;
      
      let isCorrect = false;
      
      switch (question.type) {
        case "multiple-choice":
          const correctChoice = question.choices?.find((c) => c.correct);
          isCorrect = answer.answer === correctChoice?.text;
          break;
          
        case "true-false":
          isCorrect = answer.answer === question.correctAnswer;
          break;
          
        case "fill-in-blank":
          const userAnswer = (answer.answer || "").toLowerCase().trim();
          isCorrect = question.possibleAnswers?.some(
            (possible) => possible.toLowerCase().trim() === userAnswer
          );
          break;
      }
      
      if (isCorrect) {
        score += question.points || 0;
      }
    });
    
    // Update attempt
    db.attempts = db.attempts.map((a) =>
      a._id === attemptId
        ? {
            ...a,
            answers,
            score,
            submittedAt: new Date().toISOString()
          }
        : a
    );
    
    return db.attempts.find((a) => a._id === attemptId);
  };
  
  const getLatestAttempt = (quizId, userId) => {
    const attempts = findAttemptsForQuiz(quizId, userId);
    if (attempts.length === 0) return null;
    
    return attempts.reduce((latest, current) =>
      new Date(current.startedAt) > new Date(latest.startedAt) ? current : latest
    );
  };
  
  return {
    // Quiz operations
    findAllQuizzes,
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    publishQuiz,
    unpublishQuiz,
    
    // Question operations
    findQuestionsForQuiz,
    findQuestionById,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    
    // Attempt operations
    findAttemptsForQuiz,
    findAttemptById,
    createAttempt,
    submitAttempt,
    getLatestAttempt
  };
}