import { useMemo, useState } from 'react';
import { ClipboardList, Trash2, CalendarDays, MessageCircle, CheckCircle2 } from 'lucide-react';
import { clearEvidence, deleteEvidence, readEvidence, type EvidenceCategory } from './learningEvidence';

const labels: Record<EvidenceCategory, string> = {
  grammar: 'Gramática', vocabulary: 'Vocabulario', expression: 'Expresión', general: 'General',
};

export default function LearningEvidenceLab() {
  const [items, setItems] = useState(readEvidence);
  const [filter, setFilter] = useState<'all' | EvidenceCategory>('all');
  const filtered = useMemo(() => filter === 'all' ? items : items.filter(item => item.category === filter), [items, filter]);
  const corrections = items.filter(item => item.outcome === 'correction-provided').length;
  const days = new Set(items.map(item => new Date(item.createdAt).toDateString())).size;
  const removeOne = (id: string) => { deleteEvidence(id); setItems(readEvidence()); };
  const removeAll = () => {
    if (window.confirm('¿Eliminar todas las evidencias guardadas en este dispositivo? Esta acción no se puede deshacer.')) {
      clearEvidence(); setItems([]);
    }
  };

  return <section className="content evidence-page">
    <div className="eyebrow">SEGUIMIENTO DEL APRENDIZAJE</div>
    <h1>Mis evidencias</h1>
    <p className="intro">Un registro de lo que has escrito y de la retroalimentación recibida de Sarah. Estas evidencias ayudan a observar tu práctica; por sí solas no demuestran dominio ni diagnostican una dificultad.</p>
    <div className="evidence-stats">
      <div><b>{items.length}</b><span>Interacciones registradas</span></div>
      <div><b>{corrections}</b><span>Con corrección sugerida</span></div>
      <div><b>{days}</b><span>Días con práctica</span></div>
    </div>
    <div className="evidence-toolbar">
      <label htmlFor="evidence-filter">Filtrar evidencias</label>
      <select id="evidence-filter" value={filter} onChange={event => setFilter(event.target.value as typeof filter)}>
        <option value="all">Todas</option>
        {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <button className="evidence-clear" onClick={removeAll} disabled={!items.length}><Trash2 size={14}/> Eliminar todo</button>
    </div>
    {filtered.length ? <div className="evidence-list">
      {filtered.map(item => <article className="evidence-card" key={item.id}>
        <div className="evidence-card-head"><span><CalendarDays size={13}/> {new Date(item.createdAt).toLocaleString()}</span><span className="evidence-category">{labels[item.category]}</span></div>
        <div className="evidence-block"><small>TU MENSAJE ENVIADO</small><p>{item.learnerText}</p></div>
        <div className="evidence-block tutor"><small>RESPUESTA DE SARAH</small><p>{item.tutorReply}</p></div>
        {item.correctedSentence && <div className="evidence-correction"><small>FORMA SUGERIDA</small><p>{item.correctedSentence}</p></div>}
        {item.feedback && <p className="evidence-feedback">{item.feedback}</p>}
        <div className="evidence-card-foot"><span>{item.outcome === 'correction-provided' ? <><CheckCircle2 size={13}/> Sarah ofreció una corrección</> : <><MessageCircle size={13}/> No se registró una corrección</>}</span><button onClick={() => removeOne(item.id)} aria-label="Eliminar evidencia"><Trash2 size={14}/></button></div>
      </article>)}
    </div> : <div className="evidence-empty"><ClipboardList size={30}/><b>{items.length ? 'No hay evidencias en esta categoría' : 'Todavía no hay evidencias'}</b><p>{items.length ? 'Prueba otro filtro para ver tus registros.' : 'Cuando envíes una respuesta a Sarah y recibas su respuesta, la interacción confirmada aparecerá aquí.'}</p></div>}
    <p className="disclaimer">Privacidad: las evidencias se guardan localmente en este navegador y dispositivo. Las transcripciones provisionales del micrófono no se registran; solo se guarda el texto que envías y que Sarah logra responder correctamente.</p>
  </section>;
}
