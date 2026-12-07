export type VocabularyWord = {
  id: string;
  term: string;
  meaning: string;
  example: string;
  interval: number;
  dueAt: number;
  reviews: number;
  createdAt: number;
};

export const VOCABULARY_KEY = 'lingoworld-vocabulary-v1';

export function addVocabularyWord(term: string, meaning: string, example = ''): boolean {
  const cleanTerm = term.trim();
  const cleanMeaning = meaning.trim();
  if (!cleanTerm || !cleanMeaning) return false;
  try {
    const raw = localStorage.getItem(VOCABULARY_KEY);
    const words: VocabularyWord[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(words)) return false;
    if (words.some(word => typeof word?.term === 'string' && word.term.trim().toLowerCase() === cleanTerm.toLowerCase())) return false;
    const now = Date.now();
    words.unshift({ id: crypto.randomUUID(), term: cleanTerm, meaning: cleanMeaning, example: example.trim(), interval: 0, dueAt: now, reviews: 0, createdAt: now });
    localStorage.setItem(VOCABULARY_KEY, JSON.stringify(words));
    return true;
  } catch {
    return false;
  }
}
