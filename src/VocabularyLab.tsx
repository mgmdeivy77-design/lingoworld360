import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BookPlus, Clock3, RotateCcw, Search, Trash2 } from 'lucide-react';

type Word = { id: string; term: string; meaning: string; example: string; interval: number; dueAt: number; reviews: number; createdAt: number };
type Rating = 'again' | 'hard' | 'good' | 'easy';
const KEY = 'lingoworld-vocabulary-v1';
const DAY = 86400000;
function readWords(): Word[] { try { const value = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(value) ? value.filter((x: any) => x && typeof x.id === 'string' && typeof x.term === 'string' && typeof x.meaning === 'string') : []; } catch { return []; } }
export default function VocabularyLab({ targetLanguage }: { targetLanguage: string }) {
 const [words,setWords] = useState<Word[]>(readWords);
 const [term,setTerm] = useState(''); const [meaning,setMeaning] = useState(''); const [example,setExample] = useState('');
 const [search,setSearch] = useState(''); const [reviewId,setReviewId] = useState<string|null>(null); const [revealed,setRevealed] = useState(false); const [notice,setNotice] = useState('');
 useEffect(()=>{localStorage.setItem(KEY,JSON.stringify(words));},[words]);
 const now = Date.now();
 const due = useMemo(()=>words.filter(w=>w.dueAt<=now).sort((a,b)=>a.dueAt-b.dueAt),[words,now]);
 const current = reviewId ? words.find(w=>w.id===reviewId) : due[0];
 const filtered = words.filter(w=>`${w.term} ${w.meaning} ${w.example}`.toLowerCase().includes(search.toLowerCase()));
 const add = (e:FormEvent)=>{e.preventDefault(); if(!term.trim()||!meaning.trim())return; const w:Word={id:crypto.randomUUID(),term:term.trim(),meaning:meaning.trim(),example:example.trim(),interval:0,dueAt:Date.now(),reviews:0,createdAt:Date.now()}; setWords(p=>[w,...p]);setTerm('');setMeaning('');setExample('');setNotice('Palabra guardada. Ya está disponible para repaso.');};
 const rate=(rating:Rating)=>{if(!current)return;const intervals:Record<Rating,number>={again:0,hard:1,good:current.interval===0?1:Math.max(2,Math.round(current.interval*2)),easy:current.interval===0?3:Math.max(4,Math.round(current.interval*2.5))};const days=intervals[rating];const nextDue=Date.now()+(rating==='again'?10*60*1000:days*DAY);setWords(p=>p.map(w=>w.id===current.id?{...w,interval:days,dueAt:nextDue,reviews:w.reviews+1}:w));setReviewId(null);setRevealed(false);setNotice(rating==='again'?'La repasaremos de nuevo pronto.':'Repaso registrado.');};
 const startReview=()=>{setReviewId(null);setRevealed(false);};
 return <section className="content vocab-page">
  <div className="eyebrow">RETENCIÓN Y VOCABULARIO</div><h1>Mi vocabulario</h1><p className="intro">Guarda expresiones útiles y repásalas en intervalos. La repetición ayuda a recordar; no sustituye practicar su uso en conversaciones.</p>
  <div className="vocab-stats"><div><b>{words.length}</b><span>Guardadas</span></div><div><b>{due.length}</b><span>Pendientes hoy</span></div><div><b>{words.filter(w=>w.interval>=3).length}</b><span>Consolidándose</span></div></div>
  <div className="vocab-columns"><div className="panel vocab-review"><div className="panel-title"><span className="panel-symbol purple"><RotateCcw/></span><h3>Repaso activo</h3><small>REPETICIÓN ESPACIADA</small></div>
   {current ? <><div className="review-counter">{due.length} elemento{due.length===1?'':'s'} pendiente{due.length===1?'':'s'}</div><div className="flashcard"><span className="flashcard-label">{targetLanguage.toUpperCase()}</span><h2>{current.term}</h2>{current.example&&<p className="flash-example">{current.example}</p>}{revealed?<div className="flash-answer"><span>Significado</span><b>{current.meaning}</b></div>:<button className="primary" onClick={()=>setRevealed(true)}>Mostrar significado</button>}</div>{revealed&&<div className="rating-row"><button onClick={()=>rate('again')}>Otra vez</button><button onClick={()=>rate('hard')}>Difícil</button><button onClick={()=>rate('good')}>Bien</button><button onClick={()=>rate('easy')}>Fácil</button></div>}</> : <div className="empty-review"><div>🎯</div><b>{words.length?'¡Todo al día!':'Empieza creando tu vocabulario'}</b><p>{words.length?'No tienes palabras pendientes de repaso ahora.':'Añade palabras o expresiones que encuentres en tus conversaciones.'}</p><button className="secondary" onClick={startReview}>Actualizar repaso</button></div>}
   {notice&&<p className="vocab-notice">{notice}</p>}
  </div>
  <div className="panel vocab-add"><div className="panel-title"><span className="panel-symbol blue"><BookPlus/></span><h3>Añadir palabra o expresión</h3></div><form onSubmit={add}><label>Palabra o frase en {targetLanguage}</label><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="e.g. Could I have…?" maxLength={100} required/><label>Significado en español</label><input value={meaning} onChange={e=>setMeaning(e.target.value)} placeholder="¿Me podría dar…?" maxLength={180} required/><label>Ejemplo opcional</label><textarea value={example} onChange={e=>setExample(e.target.value)} placeholder="Could I have a coffee, please?" maxLength={240} rows={3}/><button className="primary" type="submit"><BookPlus size={15}/> Guardar en mi vocabulario</button></form></div></div>
  <div className="section-head below"><div><h2>Tu colección</h2><p>Palabras y expresiones que has guardado.</p></div></div>
  <div className="vocab-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar en mi vocabulario…"/></div>
  <div className="vocab-list">{filtered.length?filtered.map(w=><article className="vocab-item" key={w.id}><div><b>{w.term}</b><p>{w.meaning}</p>{w.example&&<small>{w.example}</small>}<span className="vocab-meta"><Clock3 size={12}/> {w.dueAt<=now?'Pendiente de repaso':`Próximo repaso: ${new Date(w.dueAt).toLocaleDateString()}`} · {w.reviews} repasos</span></div><button className="icon-delete" aria-label={`Eliminar ${w.term}`} onClick={()=>{setWords(p=>p.filter(x=>x.id!==w.id));if(reviewId===w.id)setReviewId(null);}}><Trash2 size={16}/></button></article>):<div className="empty-list">No hay resultados. Añade una palabra o cambia la búsqueda.</div>}</div>
  <p className="disclaimer">Los datos se guardan en este navegador y dispositivo. Si borras los datos del navegador o cambias de dispositivo, esta colección local podría perderse. La programación de repasos es una ayuda sencilla, no una medición científica de dominio.</p>
 </section>;
}
