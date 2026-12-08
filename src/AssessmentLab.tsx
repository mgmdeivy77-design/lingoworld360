import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, BookOpenCheck, CheckCircle2, ClipboardCheck, RotateCcw, Target } from 'lucide-react';
import { readAssessmentAttempts, saveAssessmentAttempt, type AssessmentAnswer, type AssessmentAttempt, type AssessmentSkill } from './assessmentStore';

type Question = { id: string; skill: AssessmentSkill; prompt: string; options: string[]; correct: number; explanation: string; passage?: string };
const questions: Question[] = [
  { id:'v1', skill:'vocabulary', prompt:'What does “borrow” mean?', options:['Prestar algo a alguien','Tomar algo prestado','Comprar algo','Devolver algo'], correct:1, explanation:'“Borrow” significa tomar algo prestado. “Lend” significa prestar.' },
  { id:'v2', skill:'vocabulary', prompt:'Choose the best meaning of “quiet”.', options:['Ruidoso','Rápido','Tranquilo o silencioso','Peligroso'], correct:2, explanation:'“Quiet” describe un lugar o una persona con poco ruido.' },
  { id:'v3', skill:'vocabulary', prompt:'At a café, what is a “receipt”?', options:['Un menú','Un recibo','Una mesa','Una propina'], correct:1, explanation:'A “receipt” is the paper or digital record of a payment.' },
  { id:'g1', skill:'grammar', prompt:'She ___ to work every morning.', options:['go','going','goes','gone'], correct:2, explanation:'En presente simple, he/she/it lleva normalmente -s en el verbo: “goes”.' },
  { id:'g2', skill:'grammar', prompt:'We ___ dinner when the phone rang.', options:['have','were having','are having','has'], correct:1, explanation:'La acción en progreso en el pasado se expresa con past continuous: “were having”.' },
  { id:'g3', skill:'grammar', prompt:'There isn’t ___ milk in the fridge.', options:['some','many','any','a few'], correct:2, explanation:'En oraciones negativas se usa habitualmente “any” con sustantivos incontables.' },
  { id:'s1', skill:'sentence', prompt:'Choose the most natural and correct request.', options:['Give me a coffee.','Could I have a coffee, please?','I want coffee now.','You give coffee me?'], correct:1, explanation:'“Could I have…?” es una forma natural y cortés de pedir algo.' },
  { id:'s2', skill:'sentence', prompt:'Put the words in the correct order: “usually / bus / takes / the / He”.', options:['Usually takes he the bus.','He takes usually the bus.','He usually takes the bus.','The bus he takes usually.'], correct:2, explanation:'El adverbio de frecuencia suele colocarse antes del verbo principal: “He usually takes the bus”.' },
  { id:'s3', skill:'sentence', prompt:'Complete the response: “Would you like some tea?” — “___”', options:['Yes, I do like.','Yes, please.','Yes, I would like tea yesterday.','I like yes.'], correct:1, explanation:'“Yes, please” es una respuesta breve y natural para aceptar un ofrecimiento.' },
  { id:'r1', skill:'reading', passage:'Anna works in a small bookshop near the station. She starts at nine in the morning and finishes at five. On Saturdays, the shop closes at two.', prompt:'Where does Anna work?', options:['At a school','At a bookshop','At a station','At a café'], correct:1, explanation:'El texto indica que Anna trabaja en una pequeña librería cerca de la estación.' },
  { id:'r2', skill:'reading', passage:'Anna works in a small bookshop near the station. She starts at nine in the morning and finishes at five. On Saturdays, the shop closes at two.', prompt:'What time does the shop close on Saturdays?', options:['At nine','At five','At two','At seven'], correct:2, explanation:'La última oración dice que los sábados la tienda cierra a las dos.' },
  { id:'r3', skill:'reading', passage:'Anna works in a small bookshop near the station. She starts at nine in the morning and finishes at five. On Saturdays, the shop closes at two.', prompt:'Which statement is true?', options:['Anna works near the airport.','Anna finishes at five on regular workdays.','The shop opens at two on Saturdays.','Anna works only on Saturdays.'], correct:1, explanation:'El texto dice que Anna termina a las cinco. No aporta información sobre el aeropuerto.' },
];
const skillNames: Record<AssessmentSkill, string> = { vocabulary:'Vocabulario', grammar:'Gramática', sentence:'Construcción de oraciones', reading:'Comprensión lectora' };
const skillOrder: AssessmentSkill[] = ['vocabulary','grammar','sentence','reading'];
function band(score:number) { if(score>=90)return 'Desempeño sólido en esta prueba'; if(score>=75)return 'Buen desempeño'; if(score>=50)return 'En desarrollo'; return 'Necesita más práctica'; }
function makeAttempt(answers: AssessmentAnswer[]): AssessmentAttempt {
  const correctCount = answers.filter(a=>a.correct).length;
  const skillScores = Object.fromEntries(skillOrder.map(skill=>{const group=answers.filter(a=>a.skill===skill);return [skill,{correct:group.filter(a=>a.correct).length,total:group.length}];})) as AssessmentAttempt['skillScores'];
  return { id:crypto.randomUUID(), completedAt:Date.now(), score:Math.round(correctCount/answers.length*100), correctCount, total:answers.length, answers, skillScores };
}

export default function AssessmentLab({ targetLanguage, level }: { targetLanguage:string; level:string }) {
  const [attempts,setAttempts] = useState<AssessmentAttempt[]>(readAssessmentAttempts);
  const [active,setActive] = useState(false);
  const [index,setIndex] = useState(0);
  const [answers,setAnswers] = useState<Record<string,number>>({});
  const [result,setResult] = useState<AssessmentAttempt|null>(null);
  const [showReview,setShowReview] = useState(false);
  const current = questions[index];
  const completed = Object.keys(answers).length;
  const last = attempts[0];
  const questionById = useMemo(()=>new Map(questions.map(q=>[q.id,q])),[]);
  const englishTarget = /english|inglés/i.test(targetLanguage);

  const start = () => { setAnswers({}); setIndex(0); setResult(null); setShowReview(false); setActive(true); };
  const finish = () => {
    const evaluated = questions.map(q=>({questionId:q.id,selectedIndex:answers[q.id] ?? -1,correct:answers[q.id]===q.correct,skill:q.skill}));
    const attempt = makeAttempt(evaluated);
    saveAssessmentAttempt(attempt); setAttempts(readAssessmentAttempts()); setResult(attempt); setActive(false);
  };

  if (!englishTarget) return <section className="content assessment-page"><div className="eyebrow">EVALUACIÓN FORMATIVA</div><h1>Evaluar mi progreso</h1><div className="panel assessment-intro"><div className="assessment-intro-icon"><Target size={25}/></div><div><h3>Evaluación disponible inicialmente para inglés</h3><p>El banco actual de preguntas está escrito para evaluar inglés. Para evitar mostrarte ejercicios de un idioma distinto a {targetLanguage}, esta evaluación permanecerá desactivada hasta que incorporemos preguntas específicas para ese idioma.</p></div></div></section>;

  return <section className="content assessment-page">
    <div className="eyebrow">EVALUACIÓN FORMATIVA</div>
    <h1>Evaluar mi progreso</h1>
    <p className="intro">Comprueba cómo aplicas conocimientos de {targetLanguage}. Esta prueba inicial evalúa vocabulario, gramática, construcción de oraciones y comprensión lectora mediante respuestas objetivas.</p>

    {!active && !result && <>
      <div className="assessment-intro panel"><div className="assessment-intro-icon"><Target size={25}/></div><div><h3>Prueba de conocimientos · 12 preguntas</h3><p>Tu nivel de perfil actual es {level}. Esta primera prueba es común para todos los perfiles y contiene ejercicios de vocabulario, gramática y comprensión de situaciones cotidianas; no ajusta su dificultad automáticamente. Toma aproximadamente 5–8 minutos y puedes repetirla cuando quieras.</p><div className="assessment-tags"><span>4 áreas</span><span>12 preguntas</span><span>Sin límite de tiempo</span></div></div></div>
      <div className="assessment-caution"><b>Qué mide y qué no mide</b><p>El resultado refleja tu desempeño en estos ejercicios concretos. No es una certificación, no determina por sí solo tu nivel MCER/CEFR y no evalúa pronunciación, conversación espontánea ni comprensión auditiva.</p></div>
      {last && <div className="panel assessment-last"><div><span className="panel-symbol purple"><Award/></span><div><b>Tu última evaluación</b><small>{new Date(last.completedAt).toLocaleString()}</small></div></div><strong>{last.score}%</strong><span>{last.correctCount} de {last.total} respuestas correctas · {band(last.score)}</span></div>}
      <button className="primary assessment-start" onClick={start}><ClipboardCheck size={17}/> {attempts.length?'Realizar nueva evaluación':'Comenzar evaluación'} <ArrowRight size={16}/></button>
      {attempts.length>0&&<div className="panel assessment-history"><h3>Historial de evaluaciones</h3>{attempts.slice(0,5).map(item=><div className="assessment-history-row" key={item.id}><span>{new Date(item.completedAt).toLocaleDateString()}</span><b>{item.score}%</b><small>{item.correctCount}/{item.total} correctas</small></div>)}</div>}
    </>}

    {active && <div className="panel assessment-question-panel">
      <div className="assessment-progress-head"><span>Pregunta {index+1} de {questions.length}</span><span>{Math.round(completed/questions.length*100)}% respondido</span></div>
      <div className="assessment-progress"><i style={{width:`${(index+1)/questions.length*100}%`}}/></div>
      <div className="assessment-skill-label">{skillNames[current.skill]}</div>
      {current.passage&&<div className="assessment-passage">{current.passage}</div>}
      <h2>{current.prompt}</h2>
      <div className="assessment-options">{current.options.map((option,i)=><button key={i} className={answers[current.id]===i?'selected':''} onClick={()=>setAnswers(prev=>({...prev,[current.id]:i}))}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div>
      <div className="assessment-controls"><button className="secondary" onClick={()=>setIndex(i=>Math.max(0,i-1))} disabled={index===0}><ArrowLeft size={15}/> Anterior</button>{index<questions.length-1?<button className="primary" onClick={()=>setIndex(i=>i+1)} disabled={answers[current.id]===undefined}>Siguiente <ArrowRight size={15}/></button>:<button className="primary" onClick={finish} disabled={completed!==questions.length}><CheckCircle2 size={15}/> Ver resultados</button>}</div>
      <p className="assessment-hint">Selecciona una respuesta para continuar. Puedes volver atrás y cambiar tus respuestas antes de finalizar.</p>
    </div>}

    {result && <>
      <div className="assessment-result panel"><div className="assessment-result-icon"><Award size={29}/></div><div className="eyebrow">RESULTADO DE TU EVALUACIÓN</div><div className="assessment-score">{result.score}<small>%</small></div><h2>{band(result.score)}</h2><p>Respondiste correctamente {result.correctCount} de {result.total} preguntas.</p><div className="assessment-skill-results">{skillOrder.map(skill=>{const data=result.skillScores[skill];return <div key={skill}><div><span>{skillNames[skill]}</span><b>{data.correct}/{data.total}</b></div><div className="assessment-skill-track"><i style={{width:`${data.total?data.correct/data.total*100:0}%`}}/></div></div>})}</div><p className="assessment-result-note">Interpreta este resultado como una fotografía de tu desempeño en esta prueba, no como una medida definitiva de dominio del idioma. Para evaluar comunicación real también necesitaremos tareas de escucha y conversación.</p><div className="assessment-result-actions"><button className="secondary" onClick={()=>setShowReview(v=>!v)}><BookOpenCheck size={15}/>{showReview?'Ocultar revisión':'Revisar respuestas'}</button><button className="primary" onClick={start}><RotateCcw size={15}/> Repetir prueba</button></div></div>
      {showReview&&<div className="assessment-review">{result.answers.map((answer,i)=>{const q=questionById.get(answer.questionId)!;return <article className="panel assessment-review-item" key={answer.questionId}><div className="assessment-review-head"><b>{i+1}. {q.prompt}</b><span className={answer.correct?'correct':'incorrect'}>{answer.correct?'Correcta':'Incorrecta'}</span></div><p>Tu respuesta: {answer.selectedIndex>=0?q.options[answer.selectedIndex]:'Sin respuesta'}</p><p>Respuesta correcta: <b>{q.options[q.correct]}</b></p><small>{q.explanation}</small></article>})}</div>}
      <button className="assessment-back" onClick={()=>{setResult(null);setShowReview(false);}}>Volver al resumen</button>
    </>}
  </section>;
}
