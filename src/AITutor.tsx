import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, RotateCcw, Send, Sparkles } from 'lucide-react';

type Profile = { name: string; nativeLanguage: string; targetLanguage: string; level: string };
type Message = { role: 'user' | 'assistant'; content: string; translation?: string; correction?: string; correctedSentence?: string; explanation?: string; encouragement?: string; followUpQuestion?: string; followUpTranslation?: string; provider?: string };
type ApiResult = { reply: string; translation: string; correction: string; correctedSentence: string; explanation: string; followUpQuestion: string; followUpTranslation: string; encouragement: string; isAnswerAppropriate: boolean; provider: string; fallback?: boolean };

export default function AITutor({ profile, onBack, onComplete }: { profile: Profile; onBack: () => void; onComplete: (minutes?: number) => void }) {
  const greeting: Message = useMemo(() => ({ role: 'assistant', content: `Hi ${profile.name.trim().split(' ')[0] || 'there'}! Welcome to our coffee shop. What would you like to order today?`, translation: `¡Hola! Bienvenido a nuestra cafetería. ¿Qué te gustaría pedir?`, provider: 'LingoWorld' }), [profile.name]);
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const userTurns = messages.filter(m => m.role === 'user').length;
  const limitReached = userTurns >= 8;
  const send = async () => {
    const text = draft.trim();
    if (!text || busy || finished || limitReached) return;
    if (text.length > 1200) { setError('Tu respuesta es demasiado larga. Usa un máximo de 1,200 caracteres.'); return; }
    setError(''); setDraft(''); setBusy(true);
    const prior = messages;
    const nextHistory = prior.map(m => ({ role: m.role, content: m.content }));
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    try {
      const response = await fetch('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        message: text, history: nextHistory, level: profile.level, nativeLanguage: profile.nativeLanguage, targetLanguage: profile.targetLanguage, scenario: 'Coffee Shop',
      }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || 'No se pudo conectar con el tutor.');
      const result = data as ApiResult;
      setMessages(prev => [...prev, { role: 'assistant', content: result.reply, translation: result.translation, correction: result.correction, correctedSentence: result.correctedSentence, explanation: result.explanation, encouragement: result.encouragement, followUpQuestion: result.followUpQuestion, followUpTranslation: result.followUpTranslation, provider: result.fallback ? 'OpenAI · respaldo' : result.provider }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocurrió un error. Inténtalo de nuevo.');
      setMessages(prev => prev.filter((m, i) => !(i === prev.length - 1 && m.role === 'user' && m.content === text)));
      setDraft(text);
    } finally { setBusy(false); }
  };
  const restart = () => { setMessages([greeting]); setDraft(''); setError(''); setFinished(false); };

  return <section className="ai-tutor-page">
    <button className="back-world" onClick={onBack}><ArrowLeft size={16}/> Volver a Coffee Shop</button>
    <div className="conversation-heading"><div><span className="cafe-kicker">LINGOWORLD · TUTOR CON IA</span><h1>☕ Conversa con Sarah</h1><p>Escribe libremente en {profile.targetLanguage}. Sarah te ayudará según tu nivel {profile.level}.</p></div><span className="cafe-level">{profile.level}</span></div>
    {!finished ? <>
      <div className="ai-session-meta"><span><span className="online-dot"/> Sarah está lista para practicar</span><span>{userTurns}/8 intercambios</span></div>
      <div className="ai-chat-panel">
        <div className="ai-chat-top"><div className="sarah-avatar">👩🏻‍🍳</div><div><b>Sarah</b><small>AI language tutor · Coffee Shop</small></div><span className="ai-powered"><Sparkles size={13}/> AI</span></div>
        <div className="ai-message-list" aria-live="polite">
          {messages.map((m, i) => <article key={`${i}-${m.role}`} className={`ai-message ${m.role}`}>
            <div className="ai-message-role">{m.role === 'assistant' ? 'SARAH' : 'TÚ'}</div>
            <p>{m.content}</p>
            {m.translation && <div className="ai-translation">{m.translation}</div>}
            {m.followUpQuestion && <div className="ai-next-question"><b>Sarah te pregunta:</b><p>{m.followUpQuestion}</p><small>{m.followUpTranslation}</small></div>}
            {m.correction && <div className="ai-feedback"><b><CheckCircle2 size={13}/> Retroalimentación</b><p>{m.correction}</p>{m.correctedSentence && <p className="ai-corrected"><strong>Forma natural:</strong> {m.correctedSentence}</p>}{m.explanation && <p>{m.explanation}</p>}{m.encouragement && <em>{m.encouragement}</em>}</div>}
            {m.provider && m.role === 'assistant' && i > 0 && <small className="ai-provider">Modelo: {m.provider}</small>}
          </article>)}
          {busy && <div className="ai-thinking"><LoaderCircle size={16}/> Sarah está pensando…</div>}
        </div>
        {error && <div className="ai-error" role="alert">{error}</div>}
        <form className="ai-compose" onSubmit={e => { e.preventDefault(); void send(); }}>
          <textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} placeholder={limitReached ? 'Has completado los 8 intercambios de esta sesión.' : `Escribe tu respuesta en ${profile.targetLanguage}…`} maxLength={1200} rows={2} disabled={busy || limitReached}/>
          <button className="primary" type="submit" disabled={!draft.trim() || busy || limitReached}><Send size={16}/> Enviar</button>
        </form>
        <div className="ai-compose-hint"><span>Enter para enviar · Shift + Enter para nueva línea</span><span>{draft.length}/1200</span></div>
      </div>
      <div className="ai-session-actions"><button className="secondary" onClick={restart}><RotateCcw size={14}/> Reiniciar</button><button className="primary" onClick={() => { setFinished(true); onComplete(Math.max(3, Math.min(10, userTurns + 2))); }} disabled={userTurns === 0}>Terminar práctica <ArrowRight size={15}/></button></div>
      <p className="conversation-note">Sarah adapta sus respuestas al nivel indicado en tu perfil. Esta experiencia requiere que las API Keys estén configuradas en el servidor de Vercel.</p>
    </> : <div className="completion-card"><div className="completion-icon">🌟</div><span className="cafe-kicker">SESIÓN CON IA COMPLETADA</span><h2>¡Buen trabajo, {profile.name.trim().split(' ')[0] || 'estudiante'}!</h2><p>Has practicado una conversación abierta en {profile.targetLanguage}. Revisa las correcciones y vuelve a intentarlo para consolidar lo aprendido.</p><div className="score-grid"><div><b>{userTurns}</b><small>Tus intervenciones</small></div><div><b>{Math.max(3, Math.min(10, userTurns + 2))} min</b><small>Tiempo registrado estimado</small></div></div><div className="completion-actions"><button className="secondary" onClick={restart}><RotateCcw size={15}/> Practicar otra vez</button><button className="primary" onClick={onBack}>Volver al escenario <ArrowRight size={16}/></button></div></div>}
  </section>;
}
