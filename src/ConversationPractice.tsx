import { useEffect, useMemo, useRef, useState } from 'react';
import AITutor from './AITutor';
import { ArrowLeft, ArrowRight, Check, Lightbulb, MessageCircle, RotateCcw, Sparkles } from 'lucide-react';

type Choice = { text: string; translation: string; correct: boolean; feedback: string };
type Turn = { speaker: 'Sarah' | 'Tú'; prompt: string; translation: string; choices: Choice[] };
const turns: Turn[] = [
  { speaker: 'Sarah', prompt: 'Hi there! Welcome to our coffee shop. What can I get for you?', translation: '¡Hola! Bienvenido a nuestra cafetería. ¿Qué puedo ofrecerte?', choices: [
    { text: 'Hi! Could I have a latte, please?', translation: '¡Hola! ¿Me podría dar un latte, por favor?', correct: true, feedback: 'Muy bien. “Could I have…?” es una forma amable y natural de pedir algo.' },
    { text: 'I am a coffee shop.', translation: 'Yo soy una cafetería.', correct: false, feedback: 'Esa frase describe quién eres. Para pedir una bebida, puedes usar “Could I have…?”' },
    { text: 'Where are you from?', translation: '¿De dónde eres?', correct: false, feedback: 'Es una pregunta válida, pero no responde a lo que la empleada te está preguntando.' },
  ]},
  { speaker: 'Sarah', prompt: 'Of course! What size would you like: small, medium, or large?', translation: '¡Por supuesto! ¿Qué tamaño deseas: pequeño, mediano o grande?', choices: [
    { text: 'A medium, please.', translation: 'Uno mediano, por favor.', correct: true, feedback: 'Correcto. Puedes responder con el tamaño y “please”.' },
    { text: 'I like medium.', translation: 'Me gusta mediano.', correct: false, feedback: 'Se entiende la idea, pero al ordenar es más natural decir “A medium, please”.' },
    { text: 'It is on the table.', translation: 'Está sobre la mesa.', correct: false, feedback: 'La frase no responde a la pregunta sobre el tamaño.' },
  ]},
  { speaker: 'Sarah', prompt: 'Would you like anything to eat with that?', translation: '¿Te gustaría algo de comer con eso?', choices: [
    { text: 'No, thank you. Just the latte.', translation: 'No, gracias. Solo el latte.', correct: true, feedback: 'Excelente. “Just…” sirve para aclarar que deseas solamente eso.' },
    { text: 'Yes, I am fourteen.', translation: 'Sí, tengo catorce años.', correct: false, feedback: 'Esa respuesta habla de tu edad. Para rechazar amablemente, di “No, thank you”.' },
    { text: 'How much is the airport?', translation: '¿Cuánto cuesta el aeropuerto?', correct: false, feedback: 'No corresponde a la pregunta. Puedes aceptar o rechazar algo de comer.' },
  ]},
  { speaker: 'Sarah', prompt: 'That will be four dollars and fifty cents. How would you like to pay?', translation: 'Serán cuatro dólares con cincuenta. ¿Cómo deseas pagar?', choices: [
    { text: 'By card, please.', translation: 'Con tarjeta, por favor.', correct: true, feedback: 'Muy bien. “By card” significa pagar con tarjeta.' },
    { text: 'At seven o’clock.', translation: 'A las siete.', correct: false, feedback: 'La empleada pregunta el método de pago, no la hora.' },
    { text: 'I am fine, thanks.', translation: 'Estoy bien, gracias.', correct: false, feedback: 'Es una respuesta común a “How are you?”, pero aquí preguntan cómo pagarás.' },
  ]},
  { speaker: 'Sarah', prompt: 'Perfect! Your latte will be ready in a moment. Have a lovely day!', translation: '¡Perfecto! Tu latte estará listo en un momento. ¡Que tengas un buen día!', choices: [
    { text: 'Thank you! You too.', translation: '¡Gracias! Igualmente.', correct: true, feedback: '¡Excelente cierre! “You too” devuelve amablemente el buen deseo.' },
    { text: 'I want the menu yesterday.', translation: 'Quiero el menú ayer.', correct: false, feedback: 'Para despedirte de forma natural, puedes agradecer y decir “You too”.' },
    { text: 'What is your name coffee?', translation: '¿Cuál es tu nombre café?', correct: false, feedback: 'La expresión no es natural. En esta situación basta con agradecer.' },
  ]},
];

export default function ConversationPractice({ onComplete, onBack, profile }: { onComplete: (minutes?: number) => void; onBack: () => void; profile: { name: string; nativeLanguage: string; targetLanguage: string; level: string } }) {
  const [aiMode, setAiMode] = useState(false);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const turn = turns[step];
  const choice = selected === null ? null : turn.choices[selected];
  const score = useMemo(() => answers.filter(Boolean).length, [answers]);
  const choose = (index: number) => { if (selected !== null) return; setSelected(index); setAnswers(a => [...a, turn.choices[index].correct]); };
  const next = () => { if (step === turns.length - 1) { setFinished(true); onComplete(5); } else { setStep(s => s + 1); setSelected(null); setShowHint(false); } };
  const restart = () => { setStep(0); setSelected(null); setAnswers([]); setShowHint(false); setFinished(false); };

  if (aiMode) return <AITutor profile={profile} onBack={onBack} onComplete={onComplete} />;

  return <section className="conversation-page">
    <button className="back-world" onClick={onBack}><ArrowLeft size={16}/> Volver a Coffee Shop</button>
    <div className="conversation-heading"><div><span className="cafe-kicker">LINGOWORLD · CONVERSACIÓN GUIADA</span><h1>☕ Una visita a la cafetería</h1><p>Habla con Sarah y practica cómo pedir tu bebida en inglés.</p></div><span className="cafe-level">NIVEL A1–A2</span></div>
    <button className="ai-mode-launch" onClick={() => setAiMode(true)}><span><Sparkles size={16}/> Nueva experiencia</span><b>Conversar libremente con Sarah (IA) <ArrowRight size={15}/></b></button>
    {!finished ? <>
      <div className="conversation-progress"><div><span>Situación {step + 1} de {turns.length}</span><b>{Math.round((step / turns.length) * 100)}%</b></div><i><span style={{ width: `${(step / turns.length) * 100}%` }}/></i></div>
      <div className="chat-panel">
        <div className="chat-scene"><div className="sarah-avatar">👩🏻‍🍳</div><div><b>Sarah</b><small>Barista · Coffee Shop</small></div><span className="online-dot"/></div>
        <div className="chat-message"><div className="message-label">SARAH</div><p>{turn.prompt}</p><span>{turn.translation}</span></div>
        <div className="reply-title"><MessageCircle size={16}/> ¿Qué responderías?</div>
        <div className="reply-options">{turn.choices.map((c, i) => <button key={c.text} className={`reply-option ${selected === i ? (c.correct ? 'correct' : 'incorrect') : ''} ${selected !== null && c.correct ? 'reveal-correct' : ''}`} onClick={() => choose(i)} disabled={selected !== null}><span className="choice-letter">{String.fromCharCode(65 + i)}</span><span><b>{c.text}</b><small>{c.translation}</small></span>{selected === i && (c.correct ? <Check size={18}/> : <span>×</span>)}</button>)}</div>
        {choice && <div className={`answer-feedback ${choice.correct ? 'good' : 'try-again'}`}><b>{choice.correct ? '¡Muy bien!' : 'Vamos a aprender de esta respuesta'}</b><p>{choice.feedback}</p></div>}
        {showHint && <div className="hint-box"><Lightbulb size={16}/><span>Consejo: escucha la pregunta y elige una respuesta que encaje con la situación. La cortesía es importante al pedir algo.</span></div>}
        <div className="chat-actions"><button className="hint-button" onClick={() => setShowHint(v => !v)}><Lightbulb size={15}/>{showHint ? 'Ocultar consejo' : 'Necesito una pista'}</button><button className="primary" onClick={next} disabled={selected === null}>{step === turns.length - 1 ? 'Finalizar práctica' : 'Continuar'} <ArrowRight size={16}/></button></div>
      </div>
      <p className="conversation-note">Práctica guiada con respuestas preparadas. También puedes probar la conversación libre con Sarah, impulsada por IA.</p>
    </> : <div className="completion-card"><div className="completion-icon">🎉</div><span className="cafe-kicker">CONVERSACIÓN COMPLETADA</span><h2>¡Lo hiciste muy bien!</h2><p>Terminaste tu visita a la cafetería. Cada intento te ayuda a comunicarte con más confianza.</p><div className="score-grid"><div><b>{score}/{turns.length}</b><small>Respuestas correctas</small></div><div><b>5 min</b><small>Tiempo de práctica</small></div></div><div className="completion-actions"><button className="secondary" onClick={restart}><RotateCcw size={15}/> Practicar otra vez</button><button className="primary" onClick={onBack}>Volver al escenario <ArrowRight size={16}/></button></div></div>}
  </section>;
}
