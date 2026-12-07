import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, Mic, RotateCcw, Send, Sparkles, Volume2, VolumeX, BookmarkPlus } from 'lucide-react';
import { classifyEvidence, saveEvidence } from './learningEvidence';
import { addVocabularyWord } from './vocabularyStore';

type Profile = { name: string; nativeLanguage: string; targetLanguage: string; level: string };
type Message = { role: 'user' | 'assistant'; content: string; translation?: string; correction?: string; correctedSentence?: string; explanation?: string; encouragement?: string; followUpQuestion?: string; followUpTranslation?: string; provider?: string };
type ApiResult = { reply: string; translation: string; correction: string; correctedSentence: string; explanation: string; followUpQuestion: string; followUpTranslation: string; encouragement: string; isAnswerAppropriate: boolean; provider: string; fallback?: boolean };
type SpeechRecognitionResult = { isFinal: boolean; [index: number]: { transcript: string } };
type SpeechRecognitionEvent = { resultIndex: number; results: ArrayLike<SpeechRecognitionResult> };
type Recognition = { lang: string; interimResults: boolean; continuous: boolean; onresult: ((event: SpeechRecognitionEvent) => void) | null; onerror: ((event: { error: string }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void; abort: () => void };
type RecognitionConstructor = new () => Recognition;
type SpeechWindow = Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };

function speechLocale(language: string) {
  const value = language.toLowerCase();
  if (value.includes('english') || value.includes('inglés')) return 'en-US';
  if (value.includes('español') || value.includes('spanish')) return 'es-ES';
  if (value.includes('français') || value.includes('francés')) return 'fr-FR';
  if (value.includes('português') || value.includes('portugués')) return 'pt-BR';
  if (value.includes('italiano') || value.includes('italian')) return 'it-IT';
  return 'en-US';
}

export default function AITutor({ profile, onBack, onComplete }: { profile: Profile; onBack: () => void; onComplete: (minutes?: number) => void }) {
  const greeting: Message = useMemo(() => ({ role: 'assistant', content: `Hi ${profile.name.trim().split(' ')[0] || 'there'}! Welcome to our coffee shop. What would you like to order today?`, translation: `¡Hola! Bienvenido a nuestra cafetería. ¿Qué te gustaría pedir?`, provider: 'LingoWorld' }), [profile.name]);
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [slowVoice, setSlowVoice] = useState(false);
  const [savedCorrections, setSavedCorrections] = useState<string[]>([]);
  const [saveNotice, setSaveNotice] = useState('');
  const recognitionRef = useRef<Recognition | null>(null);
  const userTurns = messages.filter(m => m.role === 'user').length;
  const limitReached = userTurns >= 8;
  const locale = speechLocale(profile.targetLanguage);

  useEffect(() => {
    const w = window as SpeechWindow;
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      recognitionRef.current?.abort();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const speak = (text: string, slow = slowVoice) => {
    if (!('speechSynthesis' in window)) { setError('Este navegador no ofrece síntesis de voz. Puedes seguir leyendo las respuestas.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = slow ? 0.78 : 0.94;
    utterance.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const matching = voices.find(v => v.lang.toLowerCase() === locale.toLowerCase()) || voices.find(v => v.lang.toLowerCase().startsWith(locale.slice(0, 2)));
    if (matching) utterance.voice = matching;
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    const w = window as SpeechWindow;
    const RecognitionApi = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!RecognitionApi) { setError('El reconocimiento de voz no está disponible en este navegador. Prueba Chrome actualizado y permite el acceso al micrófono.'); return; }
    if (listening) { recognitionRef.current?.stop(); return; }
    setError('');
    const recognition = new RecognitionApi();
    recognition.lang = locale;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = event => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalText += transcript;
        else interimText += transcript;
      }
      if (finalText.trim()) setDraft(current => `${current.trim()}${current.trim() ? ' ' : ''}${finalText.trim()}`.slice(0, 1200));
      else if (interimText.trim()) setError(`Reconociendo: “${interimText.trim()}”`);
    };
    recognition.onerror = event => {
      const messages: Record<string, string> = { 'not-allowed': 'No se concedió permiso para usar el micrófono.', 'no-speech': 'No se detectó voz. Inténtalo de nuevo y habla cerca del micrófono.', 'audio-capture': 'No se encontró un micrófono disponible.', network: 'El reconocimiento de voz tuvo un problema de conexión.' };
      setError(messages[event.error] || `Problema con el micrófono: ${event.error}.`);
      setListening(false);
    };
    recognition.onend = () => { setListening(false); recognitionRef.current = null; };
    recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); }
    catch { setListening(false); setError('No se pudo iniciar el micrófono. Espera un momento e inténtalo otra vez.'); }
  };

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
      const assistantMessage: Message = { role: 'assistant', content: result.reply, translation: result.translation, correction: result.correction, correctedSentence: result.correctedSentence, explanation: result.explanation, encouragement: result.encouragement, followUpQuestion: result.followUpQuestion, followUpTranslation: result.followUpTranslation, provider: result.fallback ? 'OpenAI · respaldo' : result.provider };
      setMessages(prev => [...prev, assistantMessage]);
      saveEvidence({
        scenario: 'Coffee Shop', learnerText: text, tutorReply: result.reply,
        correctedSentence: result.correctedSentence || '',
        feedback: [result.correction, result.explanation].filter(Boolean).join(' '),
        category: classifyEvidence(text, result.correctedSentence || '', [result.correction, result.explanation].filter(Boolean).join(' ')),
        outcome: result.correctedSentence || result.correction ? 'correction-provided' : 'no-correction-provided',
      });
      if (voiceEnabled) speak(`${result.reply} ${result.followUpQuestion}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocurrió un error. Inténtalo de nuevo.');
      setMessages(prev => prev.filter((m, i) => !(i === prev.length - 1 && m.role === 'user' && m.content === text)));
      setDraft(text);
    } finally { setBusy(false); }
  };
  const restart = () => { window.speechSynthesis?.cancel(); setMessages([greeting]); setDraft(''); setError(''); setFinished(false); setSavedCorrections([]); setSaveNotice(''); };
  const toggleVoice = () => { setVoiceEnabled(value => { if (value) window.speechSynthesis?.cancel(); return !value; }); };

  return <section className="ai-tutor-page">
    <button className="back-world" onClick={onBack}><ArrowLeft size={16}/> Volver a Coffee Shop</button>
    <div className="conversation-heading"><div><span className="cafe-kicker">LINGOWORLD · TUTOR CON IA</span><h1>☕ Conversa con Sarah</h1><p>Escribe o habla en {profile.targetLanguage}. Sarah te ayudará según tu nivel {profile.level}.</p></div><span className="cafe-level">{profile.level}</span></div>
    {!finished ? <>
      <div className="ai-session-meta"><span><span className="online-dot"/> Sarah está lista para practicar</span><span>{userTurns}/8 intercambios</span></div>
      <div className="ai-chat-panel">
        <div className="ai-chat-top"><div className="sarah-avatar">👩🏻‍🍳</div><div><b>Sarah</b><small>AI language tutor · Coffee Shop</small></div><span className="ai-powered"><Sparkles size={13}/> AI</span></div>
        <div className="ai-voice-settings">
          <button type="button" className={`voice-toggle ${voiceEnabled ? 'active' : ''}`} onClick={toggleVoice}>{voiceEnabled ? <Volume2 size={15}/> : <VolumeX size={15}/>} {voiceEnabled ? 'Sarah habla' : 'Voz desactivada'}</button>
          <button type="button" className={`voice-toggle ${slowVoice ? 'active' : ''}`} onClick={() => setSlowVoice(v => !v)}> {slowVoice ? 'Velocidad lenta' : 'Velocidad normal'}</button>
          {!speechSupported && <small>Dictado no compatible en este navegador; puedes escribir.</small>}
        </div>
        <div className="ai-message-list" aria-live="polite">
          {messages.map((m, i) => <article key={`${i}-${m.role}`} className={`ai-message ${m.role}`}>
            <div className="ai-message-role">{m.role === 'assistant' ? 'SARAH' : 'TÚ'}</div>
            <p>{m.content}</p>
            {m.role === 'assistant' && <button type="button" className="message-speak" onClick={() => speak(`${m.content} ${m.followUpQuestion || ''}`)} aria-label="Escuchar respuesta de Sarah"><Volume2 size={14}/> Escuchar</button>}

            {m.translation && <div className="ai-translation">{m.translation}</div>}
            {m.followUpQuestion && <div className="ai-next-question"><b>Sarah te pregunta:</b><p>{m.followUpQuestion}</p><small>{m.followUpTranslation}</small></div>}
            {m.followUpQuestion && <button type="button" className="message-save-expression" disabled={savedCorrections.includes(`phrase-${i}`)} onClick={() => { const ok = addVocabularyWord(m.followUpQuestion || '', m.followUpTranslation || 'Traducción pendiente.', m.content); if (ok) { setSavedCorrections(prev => [...prev, `phrase-${i}`]); setSaveNotice('Expresión de Sarah guardada en Mi vocabulario.'); } else { setSaveNotice('Esta expresión ya está guardada o no se pudo guardar.'); } }}><BookmarkPlus size={13}/>{savedCorrections.includes(`phrase-${i}`) ? 'Expresión guardada' : 'Guardar expresión de Sarah'}</button>}
            {m.correction && <div className="ai-feedback"><b><CheckCircle2 size={13}/> Retroalimentación</b><p>{m.correction}</p>{m.correctedSentence && <p className="ai-corrected"><strong>Forma natural:</strong> {m.correctedSentence}</p>}{m.explanation && <p>{m.explanation}</p>}{m.encouragement && <em>{m.encouragement}</em>}{m.correctedSentence && <button type="button" className="save-correction" disabled={savedCorrections.includes(`${i}`)} onClick={() => { const ok = addVocabularyWord(m.correctedSentence || '', m.explanation || m.correction || 'Expresión corregida por Sarah.', m.content); if (ok) { setSavedCorrections(prev => [...prev, `${i}`]); setSaveNotice('Corrección guardada en Mi vocabulario.'); } else { setSaveNotice('Esta expresión ya está guardada o no se pudo guardar.'); } }}><BookmarkPlus size={13}/>{savedCorrections.includes(`${i}`) ? 'Guardada en Mi vocabulario' : 'Guardar corrección'}</button>}</div>}
            {m.provider && m.role === 'assistant' && i > 0 && <small className="ai-provider">Modelo: {m.provider}</small>}
          </article>)}
          {busy && <div className="ai-thinking"><LoaderCircle size={16}/> Sarah está pensando…</div>}
        </div>
        {saveNotice && <div className="vocab-notice" role="status">{saveNotice}</div>}
        {error && <div className="ai-error" role="alert">{error}</div>}
        <form className="ai-compose" onSubmit={e => { e.preventDefault(); void send(); }}>
          <textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} placeholder={limitReached ? 'Has completado los 8 intercambios de esta sesión.' : `Escribe o dicta tu respuesta en ${profile.targetLanguage}…`} maxLength={1200} rows={2} disabled={busy || limitReached}/>
          <button className="primary" type="submit" disabled={!draft.trim() || busy || limitReached}><Send size={16}/> Enviar</button>
        </form>
        <div className="ai-voice-controls">
          <button type="button" className={`mic-button ${listening ? 'listening' : ''}`} onClick={startListening} disabled={busy || limitReached}><Mic size={17}/>{listening ? 'Escuchando… (toca para detener)' : 'Dictar respuesta'}</button>
          <span>Revisa el texto reconocido antes de enviarlo.</span>
        </div>
        <div className="ai-compose-hint"><span>Enter para enviar · Shift + Enter para nueva línea</span><span>{draft.length}/1200</span></div>
      </div>
      <div className="ai-session-actions"><button className="secondary" onClick={restart}><RotateCcw size={14}/> Reiniciar</button><button className="primary" onClick={() => { setFinished(true); window.speechSynthesis?.cancel(); onComplete(Math.max(3, Math.min(10, userTurns + 2))); }} disabled={userTurns === 0}>Terminar práctica <ArrowRight size={15}/></button></div>
      <p className="conversation-note">El dictado depende del navegador y del idioma seleccionado. La transcripción queda editable; Sarah puede leer sus respuestas en voz alta cuando la voz está activada.</p>
    </> : <div className="completion-card"><div className="completion-icon">🌟</div><span className="cafe-kicker">SESIÓN CON IA COMPLETADA</span><h2>¡Buen trabajo, {profile.name.trim().split(' ')[0] || 'estudiante'}!</h2><p>Has practicado una conversación abierta en {profile.targetLanguage}. Revisa las correcciones y vuelve a intentarlo para consolidar lo aprendido.</p><div className="score-grid"><div><b>{userTurns}</b><small>Tus intervenciones</small></div><div><b>{Math.max(3, Math.min(10, userTurns + 2))} min</b><small>Tiempo registrado estimado</small></div></div><div className="completion-actions"><button className="secondary" onClick={restart}><RotateCcw size={15}/> Practicar otra vez</button><button className="primary" onClick={onBack}>Volver al escenario <ArrowRight size={16}/></button></div></div>}
  </section>;
}
