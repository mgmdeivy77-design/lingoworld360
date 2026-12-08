export type AssessmentSkill = 'vocabulary' | 'grammar' | 'sentence' | 'reading';
export type AssessmentAnswer = { questionId: string; selectedIndex: number; correct: boolean; skill: AssessmentSkill };
export type AssessmentAttempt = {
  id: string;
  completedAt: number;
  score: number;
  correctCount: number;
  total: number;
  answers: AssessmentAnswer[];
  skillScores: Record<AssessmentSkill, { correct: number; total: number }>;
};

export const ASSESSMENT_KEY = 'lingoworld-assessment-attempts-v1';

export function readAssessmentAttempts(): AssessmentAttempt[] {
  try {
    const value = JSON.parse(localStorage.getItem(ASSESSMENT_KEY) || '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is AssessmentAttempt => Boolean(
      item && typeof item.id === 'string' && typeof item.completedAt === 'number' &&
      typeof item.score === 'number' && typeof item.correctCount === 'number' &&
      typeof item.total === 'number' && Array.isArray(item.answers) && item.skillScores
    ));
  } catch { return []; }
}

export function saveAssessmentAttempt(attempt: AssessmentAttempt): void {
  try {
    const attempts = readAssessmentAttempts();
    localStorage.setItem(ASSESSMENT_KEY, JSON.stringify([attempt, ...attempts].slice(0, 30)));
  } catch { /* No interrumpir la experiencia si el almacenamiento local no está disponible. */ }
}
