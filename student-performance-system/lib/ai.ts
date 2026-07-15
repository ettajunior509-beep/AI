export interface PredictionInput {
  attendance: number;
  assignment: number;
  cat: number;
  quiz: number;
  previousGpa: number;
  practical: number;
  participation: 'Low' | 'Medium' | 'High';
  studyHours: number;
  exam?: number;
}

export interface PredictionOutput {
  predictedStatus: 'Pass' | 'At Risk' | 'Fail';
  predictionConfidence: number; // percentage
  riskLevel: 'Low' | 'Medium' | 'High';
  recommendations: string[];
}

export function predictStudentPerformance(input: PredictionInput): PredictionOutput {
  // Normalize and compute a weighted score (max 100)
  const wAttendance = (input.attendance / 100) * 15;
  const wAssignment = (input.assignment / 100) * 15;
  const wCat = (input.cat / 100) * 20;
  const wQuiz = (input.quiz / 100) * 10;
  const wGpa = (Math.min(input.previousGpa, 4.0) / 4.0) * 15;
  const wPractical = (input.practical / 100) * 10;
  
  let wParticipation = 2;
  if (input.participation === 'High') wParticipation = 10;
  else if (input.participation === 'Medium') wParticipation = 6;
  
  const wStudy = (Math.min(input.studyHours, 8) / 8) * 5;

  let totalScore = wAttendance + wAssignment + wCat + wQuiz + wGpa + wPractical + wParticipation + wStudy;

  // If exam score is already provided, it heavily weighs into final outcome
  if (input.exam !== undefined && input.exam !== null) {
    // Standard system: Exam is 60% and Continuous Assessment (CA) is 40%
    const caScore = (wAttendance + wAssignment + wCat + wQuiz + wPractical + wParticipation + wStudy) / 85 * 40;
    const examScore = (input.exam / 100) * 60;
    totalScore = caScore + examScore;
  }

  // Predict status based on thresholds
  let predictedStatus: 'Pass' | 'At Risk' | 'Fail';
  let riskLevel: 'Low' | 'Medium' | 'High';
  let confidence = 70;

  if (totalScore >= 60) {
    predictedStatus = 'Pass';
    riskLevel = totalScore >= 75 ? 'Low' : 'Medium';
    // Higher score -> higher confidence of passing
    confidence = Math.min(99, Math.round(75 + (totalScore - 60) * 0.6));
  } else if (totalScore >= 40) {
    predictedStatus = 'At Risk';
    riskLevel = 'Medium';
    // Mid ranges have moderate prediction confidence
    confidence = Math.min(95, Math.round(65 + Math.abs(50 - totalScore) * 1.5));
  } else {
    predictedStatus = 'Fail';
    riskLevel = 'High';
    // Lower score -> higher confidence of failing
    confidence = Math.min(99, Math.round(75 + (40 - totalScore) * 0.6));
  }

  // Generate Recommendations
  const recommendations: string[] = [];

  if (predictedStatus === 'Fail' || predictedStatus === 'At Risk') {
    recommendations.push('Attend remedial/tutorial classes for extra guidance.');
    recommendations.push('Schedule a one-on-one session with your course lecturer to address difficult topics.');
  }

  if (input.attendance < 75) {
    recommendations.push(`Improve attendance rate (currently ${input.attendance}%, minimum target 75%).`);
  } else {
    recommendations.push('Maintain consistent lecture attendance.');
  }

  if (input.assignment < 60) {
    recommendations.push('Complete and submit outstanding assignments on time to avoid losing continuous assessment marks.');
  } else {
    recommendations.push('Keep submitting high-quality assignments on time.');
  }

  if (input.cat < 50) {
    recommendations.push('Review class notes daily and prepare thoroughly for Continuous Assessment Tests (CATs).');
  }

  if (input.studyHours < 3) {
    recommendations.push(`Increase daily self-study hours (currently ${input.studyHours} hrs/day, target at least 3 hrs/day).`);
  }

  if (input.participation === 'Low') {
    recommendations.push('Engage more actively in class discussions, ask questions, and contribute.');
  }

  if (predictedStatus === 'Pass') {
    if (totalScore >= 80) {
      recommendations.push('Maintain current excellent study habits.');
      recommendations.push('Join advanced learning groups or research projects.');
      recommendations.push('Mentor weaker students in your class to consolidate your understanding.');
    } else {
      recommendations.push('Practice more past exam questions to secure an A.');
      recommendations.push('Consider forming a study group to discuss complex topics.');
    }
  }

  return {
    predictedStatus,
    predictionConfidence: confidence,
    riskLevel,
    recommendations
  };
}
