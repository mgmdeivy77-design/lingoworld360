import { useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, CalendarDays, CheckCircle2, Clock3, Languages, MessageSquareText, RotateCcw, Target } from 'lucide-react';
import { readEvidence, type EvidenceCategory, type LearningEvidence } from './learningEvidence';
import { readAssessmentAttempts } from './assessmentStore';

type VocabularyItem = {
  id: string;
  term: string;
  meaning: string;
  interval: number;
  dueAt: number;
  reviews: number;
  createdAt?: number;
};

const VOCABULARY_KEY = 'lingoworld-vocabulary-v1';
const categoryLabels: Record<EvidenceCategory, string> = {
  grammar: 'Gramática', vocabulary: 'Vocabulario', expression: 'Expresión', general: 'General',
};

function readVocabulary(): VocabularyItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(VOCABULARY_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is VocabularyItem => Boolean(
      item && typeof item.id === 'string' && typeof item.term === 'string' &&
      typeof item.meaning === 'string' && typeof item.dueAt === 'number'
    )).map(item => ({ ...item, reviews: typeof item.reviews === 'number' ? item.reviews : 0 }));
  } catch {
    return [];
  }
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function getActiveStreak(items: LearningEvidence[]): number {
  const activeDays = new Set(items.map(item => dayKey(new Date(item.createdAt))));
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!activeDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (activeDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function LearningDashboard({ targetLanguage, dailyGoal }: { targetLanguage: string; dailyGoal: number }) {
  const [evidence, setEvidence] = useState<LearningEvidence[]>(readEvidence);
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>(readVocabulary);
  const [assessments, setAssessments] = useState(readAssessmentAttempts);

  useEffect(() => {
    const refresh = () => {
      setEvidence(readEvidence());
      setVocabulary(readVocabulary());
      setAssessments(readAssessmentAttempts());
    };
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const now = Date.now();
  const dueWords = vocabulary.filter(word => word.dueAt <= now).length;
  const reviewCount = vocabulary.reduce((sum, word) => sum + (word.reviews || 0), 0);
  const activeDays = new Set(evidence.map(item => dayKey(new Date(item.createdAt)))).size;
  const streak = getActiveStreak(evidence);
  const categoryCounts = (Object.keys(categoryLabels) as EvidenceCategory[]).map(category => ({
    category,
    count: evidence.filter(item => item.category === category).length,
  }));
  const categoryTotal = categoryCounts.reduce((sum, item) => sum + item.count, 0);
  const week = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const count = evidence.filter(item => dayKey(new Date(item.createdAt)) === dayKey(date)).length;
      return { key: dayKey(date), label: date.toLocaleDateString('es', { weekday: 'short' }).replace('.', ''), count };
    });
  }, [evidence]);
  const maxWeek = Math.max(1, ...week.map(day => day.count));
  const recent = evidence.slice(0, 5);
  const lastAssessment = assessments[0];

  return <section className="content learning-dashboard">
    <div className="eyebrow">TU PROGRESO REAL</div>
    <h1>Mi aprendizaje</h1>
    <p className="intro">Un panorama de tu práctica de {targetLanguage}: conversaciones registradas y vocabulario que estás repasando. Los datos reflejan actividad, no una certificación de dominio del idioma.</p>

    <div className="dashboard-metrics">
      <article className="dashboard-metric"><span className="panel-symbol purple"><MessageSquareText/></span><div><b>{evidence.length}</b><span>Interacciones confirmadas</span></div></article>
      <article className="dashboard-metric"><span className="panel-symbol blue"><Languages/></span><div><b>{vocabulary.length}</b><span>Palabras y expresiones guardadas</span></div></article>
      <article className="dashboard-metric"><span className="panel-symbol orange"><CalendarDays/></span><div><b>{activeDays}</b><span>Días con conversación registrada</span></div></article>
      <article className="dashboard-metric"><span className="panel-symbol green"><RotateCcw/></span><div><b>{reviewCount}</b><span>Repasos registrados en vocabulario</span></div></article>
    </div>

    <div className="dashboard-grid">
      <section className="panel dashboard-panel">
        <div className="panel-title"><span className="panel-symbol blue"><CalendarDays/></span><h3>Actividad de los últimos 7 días</h3></div>
        {evidence.length ? <>
          <div className="dashboard-chart" role="img" aria-label="Interacciones confirmadas por día durante los últimos siete días">
            {week.map(day => <div className="dashboard-bar-column" key={day.key} title={`${day.count} interacciones`}><b>{day.count || ''}</b><div className="dashboard-bar-track"><i style={{ height: `${day.count ? Math.max(8, day.count / maxWeek * 100) : 0}%` }}/></div><span>{day.label}</span></div>)}
          </div>
          <p className="dashboard-note">Cada registro corresponde a una interacción enviada y respondida por Sarah. No se contabilizan borradores ni dictados sin enviar.</p>
        </> : <EmptyState text="Cuando converses con Sarah y recibas una respuesta, tus interacciones aparecerán aquí."/>}
      </section>

      <section className="panel dashboard-panel">
        <div className="panel-title"><span className="panel-symbol purple"><Target/></span><h3>Temas presentes en tus evidencias</h3></div>
        {categoryTotal ? <div className="category-breakdown">
          {categoryCounts.map(item => <div className="category-row" key={item.category}><div><span>{categoryLabels[item.category]}</span><b>{item.count}</b></div><div className="category-track"><i style={{ width: `${item.count / categoryTotal * 100}%` }}/></div></div>)}
          <p className="dashboard-note">La clasificación es automática y orientativa. Indica el tema asignado a cada registro; no mide tu nivel ni demuestra que tengas una dificultad.</p>
        </div> : <EmptyState text="Aún no hay evidencias suficientes para mostrar temas de práctica."/>}
      </section>

      <section className="panel dashboard-panel">
        <div className="panel-title"><span className="panel-symbol green"><BookOpen/></span><h3>Tu vocabulario</h3></div>
        <div className="vocab-dashboard-stats"><div><b>{vocabulary.length}</b><span>Guardadas</span></div><div><b>{dueWords}</b><span>Pendientes ahora</span></div><div><b>{reviewCount}</b><span>Repasos acumulados</span></div></div>
        <button className="secondary full" onClick={() => window.dispatchEvent(new CustomEvent('lingoworld:navigate', { detail: 'vocabulary' }))}>Ir a Mi vocabulario</button>
      </section>

      <section className="panel dashboard-panel">
        <div className="panel-title"><span className="panel-symbol purple"><Award/></span><h3>Evaluación de conocimientos</h3></div>
        {lastAssessment ? <><div className="streak-highlight"><b>{lastAssessment.score}%</b><span>Última prueba · {lastAssessment.correctCount}/{lastAssessment.total} correctas</span></div><p className="dashboard-note">Resultado orientativo de ejercicios de vocabulario, gramática, oraciones y lectura. No equivale a una certificación de nivel.</p></> : <EmptyState text="Todavía no has realizado la evaluación inicial de conocimientos."/>}
        <button className="secondary full" onClick={() => window.dispatchEvent(new CustomEvent('lingoworld:navigate', { detail: 'assessment' }))}>{lastAssessment ? 'Repetir evaluación' : 'Comenzar evaluación'}</button>
      </section>

      <section className="panel dashboard-panel">
        <div className="panel-title"><span className="panel-symbol orange"><Clock3/></span><h3>Constancia de práctica</h3></div>
        <div className="streak-highlight"><b>{streak}</b><span>{streak === 1 ? 'día consecutivo' : 'días consecutivos'}</span></div>
        <p className="dashboard-note">Se calcula con días que contienen al menos una conversación registrada con Sarah. Si hoy aún no has conversado, se conserva la racha hasta ayer.</p>
        <p className="dashboard-note">Tu objetivo configurado es de {dailyGoal} minutos diarios, pero la aplicación todavía no registra duración real de cada sesión; por eso no mostramos minutos como progreso medido.</p>
      </section>
    </div>

    <section className="panel dashboard-panel recent-panel">
      <div className="panel-title"><span className="panel-symbol purple"><CheckCircle2/></span><h3>Interacciones recientes</h3></div>
      {recent.length ? <div className="recent-evidence-list">{recent.map(item => <article className="recent-evidence" key={item.id}><div><b>{item.learnerText.length > 110 ? `${item.learnerText.slice(0, 110)}…` : item.learnerText}</b><span>{new Date(item.createdAt).toLocaleString()} · {categoryLabels[item.category]}</span></div><span className={item.outcome === 'correction-provided' ? 'recent-status suggested' : 'recent-status'}>{item.outcome === 'correction-provided' ? 'Con sugerencia' : 'Sin sugerencia'}</span></article>)}</div> : <EmptyState text="Todavía no hay interacciones registradas. Prueba una conversación con Sarah para comenzar tu historial."/>}
    </section>

    <div className="dashboard-footnote">Privacidad: estos datos se leen del almacenamiento local de este navegador y dispositivo. No hay sincronización entre dispositivos. Las categorías y los indicadores son descriptivos, no evaluaciones lingüísticas validadas.</div>
  </section>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="dashboard-empty"><BookOpen size={23}/><p>{text}</p></div>;
}

