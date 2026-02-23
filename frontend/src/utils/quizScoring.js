


export const calculatePercentage = (correct, total) => {
  if (!total || total === 0) {
    return 0;
  }
  return Math.round((correct / total) * 100);
};


export const getPassingGrade = (percentage, passingThreshold = 70) => {
  return percentage >= passingThreshold;
};


export const generateScoreSummary = (correct, total, options = {}) => {
  const { passingThreshold = 70 } = options;
  
  const percentage = calculatePercentage(correct, total);
  const passed = getPassingGrade(percentage, passingThreshold);
  let performanceLevel = '';
  let performanceMessage = '';
  let performanceEmoji = '';
  
  if (percentage >= 90) {
    performanceLevel = 'excellent';
    performanceMessage = 'Outstanding! You have excellent knowledge of air quality!';
    performanceEmoji = '🌟';
  } else if (percentage >= 80) {
    performanceLevel = 'great';
    performanceMessage = 'Great job! You have a strong understanding of air quality!';
    performanceEmoji = '🎉';
  } else if (percentage >= 70) {
    performanceLevel = 'good';
    performanceMessage = 'Good work! You have a solid grasp of the basics!';
    performanceEmoji = '👍';
  } else if (percentage >= 60) {
    performanceLevel = 'fair';
    performanceMessage = 'Not bad! Review the explanations to improve your knowledge.';
    performanceEmoji = '📚';
  } else {
    performanceLevel = 'needs_improvement';
    performanceMessage = 'Keep learning! Review the material and try again.';
    performanceEmoji = '💪';
  }
  
  return {
    correct,
    total,
    percentage,
    passed,
    performanceLevel,
    performanceMessage,
    performanceEmoji,
    scoreDisplay: `${correct}/${total}`,
    percentageDisplay: `${percentage}%`
  };
};


export const getPerformanceBadge = (percentage) => {
  if (percentage === 100) {
    return { name: 'Perfect Score', icon: '💯', color: 'gold' };
  } else if (percentage >= 90) {
    return { name: 'Expert', icon: '🏆', color: 'gold' };
  } else if (percentage >= 80) {
    return { name: 'Proficient', icon: '⭐', color: 'silver' };
  } else if (percentage >= 70) {
    return { name: 'Competent', icon: '✓', color: 'bronze' };
  } else if (percentage >= 60) {
    return { name: 'Learner', icon: '📖', color: 'gray' };
  } else {
    return { name: 'Beginner', icon: '🌱', color: 'gray' };
  }
};


export const getImprovementSuggestions = (answers, quiz) => {
  if (!answers || !quiz || !quiz.questions) {
    return [];
  }
  
  const incorrectAnswers = answers.filter(answer => !answer.isCorrect);
  const suggestions = [];
  incorrectAnswers.forEach(answer => {
    const question = quiz.questions.find(q => q.id === answer.questionId);
    if (question && question.tip) {
      suggestions.push({
        questionId: answer.questionId,
        question: question.question,
        tip: question.tip,
        explanation: question.explanation
      });
    }
  });
  
  return suggestions;
};


export const formatScore = (correct, total, format = 'both') => {
  const percentage = calculatePercentage(correct, total);
  
  switch (format) {
    case 'fraction':
      return `${correct}/${total}`;
    case 'percentage':
      return `${percentage}%`;
    case 'both':
    default:
      return `${correct}/${total} (${percentage}%)`;
  }
};
