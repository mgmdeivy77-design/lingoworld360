export type EvidenceCategory = 'grammar' | 'vocabulary' | 'expression' | 'general';
export type EvidenceOutcome = 'correction-provided' | 'no-correction-provided';

export type LearningEvidence = {
  id: string;
  createdAt: number;
  source: 'sarah-conversation';
  scenario: string;
  learnerText: string;
  tutorReply: string;
  correctedSentence: string;
  feedback: string;
  category: EvidenceCategory;
  outcome: EvidenceOutcome;
  confirmed: true;
};

export const LEARNING_EVIDENCE_KEY = 'lingoworld-learning-evidence-v1';

export function readEvidence(): LearningEvidence[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(LEARNING_EVIDENCE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is LearningEvidence => Boolean(
      item && typeof item.id === 'string' && typeof item.createdAt === 'number' &&
      typeof item.learnerText === 'string' && typeof item.tutorReply === 'string' &&
      item.confirmed === true
    ));
  } catch {
    return [];
  }
}

export function classifyEvidence(learnerText: string, correctedSentence: string, feedback: string): EvidenceCategory {
  const text = `${learnerText} ${correctedSentence} ${feedback}`.toLowerCase();
  if (/\b(preposition|preposición|in the|on the|at the|to the|for the|word order|orden de palabras|tense|tiempo verbal|past simple|present perfect|verb|verbo|grammar|gramática)\b/.test(text)) return 'grammar';
  if (/\b(word|vocabulary|vocabulario|meaning|significado|phrase|palabra|expresión|expression)\b/.test(text)) return 'vocabulary';
  if (correctedSentence.trim() || /natural|naturally|sounds better|more polite|more common|suena más|más natural|expresión idiomática/.test(text)) return 'expression';
  return 'general';
}

export function saveEvidence(input: Omit<LearningEvidence, 'id' | 'createdAt' | 'source' | 'confirmed'>): void {
  try {
    const existing = readEvidence();
    const evidence: LearningEvidence = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      source: 'sarah-conversation',
      confirmed: true,
    };
    localStorage.setItem(LEARNING_EVIDENCE_KEY, JSON.stringify([evidence, ...existing].slice(0, 1000)));
  } catch {
    // La conversación debe seguir funcionando aunque el almacenamiento local falle.
  }
}

export function deleteEvidence(id: string): void {
  try {
    localStorage.setItem(LEARNING_EVIDENCE_KEY, JSON.stringify(readEvidence().filter(item => item.id !== id)));
  } catch { /* No interrumpir la experiencia de aprendizaje. */ }
}

export function clearEvidence(): void {
  try { localStorage.removeItem(LEARNING_EVIDENCE_KEY); } catch { /* No-op seguro. */ }
}
