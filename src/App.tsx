import { useEffect, useMemo, useState, type ReactNode, lazy, Suspense } from "react";
import { Home, BookOpen, Compass, UserRound, Globe2, Target, Clock3, Flame, ChevronRight, Sparkles, Check, Pencil, RotateCcw, Menu, X, GraduationCap, ChartNoAxesColumnIncreasing, Languages, ClipboardList } from "lucide-react";

const CoffeeShopScene = lazy(() => import("./CoffeeShopScene"));
const ConversationPractice = lazy(() => import("./ConversationPractice"));
const VocabularyLab = lazy(() => import("./VocabularyLab"));
const LearningEvidenceLab = lazy(() => import("./LearningEvidenceLab"));
type Page = "home" | "learning" | "explore" | "profile" | "coffee" | "conversation" | "vocabulary" | "evidence";
type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
type Profile = { name:string; nativeLanguage:string; targetLanguage:string; level:Level; dailyGoal:number; reason:string };
type Progress = { completed:number; minutes:number; streak:number; lastVisit:string };
const defaultProfile:Profile = {name:"Estudiante",nativeLanguage:"Español",targetLanguage:"Inglés",level:"A1",dailyGoal:15,reason:"Conversar con confianza"};
const defaultProgress:Progress = {completed:0,minutes:0,streak:0,lastVisit:""};
const descriptions:Record<Level,string> = {
 A1:"Principiante: expresiones cotidianas y frases sencillas.",
 A2:"Elemental: intercambios simples sobre temas familiares.",
 B1:"Intermedio: desenvolverte en situaciones habituales.",
 B2:"Intermedio alto: conversar con fluidez y comprender ideas complejas.",
 C1:"Avanzado: expresarte con flexibilidad y precisión.",
 C2:"Maestría: comprender prácticamente todo y comunicarte con espontaneidad."
};
function load<T,>(key:string,fallback:T):T { try { const raw=localStorage.getItem(key); return raw ? {...fallback,...JSON.parse(raw)} as T : fallback; } catch { return fallback; } }

export default function App() {
 const [page,setPage]=useState<Page>("home");
 const [profile,setProfile]=useState<Profile>(()=>load("lingoworld-profile-v2",defaultProfile));
 const [progress,setProgress]=useState<Progress>(()=>load("lingoworld-progress-v2",defaultProgress));
 const [menu,setMenu]=useState(false);
 const [saved,setSaved]=useState(false);
 const [installEvent,setInstallEvent]=useState<Event|null>(null);
 useEffect(()=>{localStorage.setItem("lingoworld-profile-v2",JSON.stringify(profile));},[profile]);
 useEffect(()=>{localStorage.setItem("lingoworld-progress-v2",JSON.stringify(progress));},[progress]);
 useEffect(()=>{const fn=(e:Event)=>{e.preventDefault();setInstallEvent(e);};window.addEventListener("beforeinstallprompt",fn);return()=>window.removeEventListener("beforeinstallprompt",fn);},[]);
 const greeting=useMemo(()=>{const h=new Date().getHours();return h<12?"Buenos días":h<19?"Buenas tardes":"Buenas noches";},[]);
 const setField=<K extends keyof Profile>(key:K,value:Profile[K])=>setProfile(p=>({...p,[key]:value}));
 const complete=(minutes=5)=>{const today=new Date().toDateString();setProgress(p=>({...p,completed:p.completed+1,minutes:p.minutes+minutes,streak:p.lastVisit===today?p.streak:p.streak+1,lastVisit:today}));};
 const install=async()=>{const e=installEvent as (Event & {prompt?:()=>Promise<void>})|null;if(e?.prompt){await e.prompt();setInstallEvent(null);}else alert("Abre el menú del navegador y selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».");};
 const nav=[{id:"home" as Page,label:"Inicio",icon:Home},{id:"learning" as Page,label:"Mi aprendizaje",icon:BookOpen},{id:"vocabulary" as Page,label:"Mi vocabulario",icon:Languages},{id:"evidence" as Page,label:"Mis evidencias",icon:ClipboardList},{id:"explore" as Page,label:"Explorar mundo",icon:Compass},{id:"profile" as Page,label:"Mi perfil",icon:UserRound}];
 const go=(p:Page)=>{setPage(p);setMenu(false);};
 return <div className="app-shell">
  <aside className={`sidebar ${menu?"open":""}`}>
   <div className="brand"><span className="brand-icon"><Globe2/></span><span>LingoWorld <b>AI</b></span><button className="close-menu" onClick={()=>setMenu(false)} aria-label="Cerrar menú"><X/></button></div>
   <div className="side-caption">TU ESPACIO DE APRENDIZAJE</div>
   <nav>{nav.map(n=><button key={n.id} className={`nav-link ${page===n.id?"active":""}`} onClick={()=>go(n.id)}><n.icon size={19}/>{n.label}{page===n.id&&<i/>}</button>)}</nav>
   <div className="side-bottom"><div className="world-note"><div>🌎</div><strong>Tu mundo, tus palabras</strong><p>Cada conversación te acerca a tu meta.</p></div><button className="install-button" onClick={install}>＋ Instalar aplicación</button><small>LINGOWORLD AI · FASE 7.1.1 RESPONSIVE</small></div>
  </aside>
  {menu&&<button className="scrim" onClick={()=>setMenu(false)} aria-label="Cerrar menú"/>}
  <main className="main">
   <header className="topbar"><button className="menu-button" onClick={()=>setMenu(true)} aria-label="Abrir menú"><Menu/></button><div className="crumb">LingoWorld <span>/</span> {page==="coffee"?"Coffee Shop":page==="conversation"?"Conversación":nav.find(n=>n.id===page)?.label}</div><button className="user-chip" onClick={()=>go("profile")}><span>{profile.name.trim().charAt(0).toUpperCase()||"E"}</span><b>{profile.name}</b><ChevronRight size={15}/></button></header>
   {page==="home"&&<section className="content">
    <div className="welcome"><div><div className="eyebrow">{greeting.toUpperCase()}</div><h1>¡Hola, {profile.name.trim().split(" ")[0]||"estudiante"}! <em>✦</em></h1><p>Tu próximo paso en {profile.targetLanguage.toLowerCase()} comienza aquí.</p></div><span className="level-badge"><GraduationCap size={16}/> Nivel {profile.level}</span></div>
    <div className="hero"><div className="hero-copy"><div className="hero-kicker"><Sparkles size={14}/> TU AVENTURA COMIENZA</div><h2>Aprende un idioma.<br/><span>Abre un mundo.</span></h2><p>Practica a tu ritmo, gana confianza y convierte cada pequeño paso en progreso real.</p><button className="primary" onClick={()=>go("explore")}>Explorar el mundo <ChevronRight size={17}/></button></div><div className="hero-art"><div className="sun"/><div className="hill back"/><div className="hill front"/><div className="character">🧑‍🚀</div><span className="bubble one">Hello!</span><span className="bubble two">¡Hola!</span></div></div>
    <div className="section-head"><div><h2>Tu resumen</h2><p>Así va tu recorrido de aprendizaje.</p></div><button className="link-button" onClick={()=>go("learning")}>Ver progreso <ChevronRight size={15}/></button></div>
    <div className="stats"><Stat icon={<Target/>} label="Actividades" value={`${progress.completed}`} detail="completadas" tone="purple"/><Stat icon={<Clock3/>} label="Tiempo de práctica" value={`${progress.minutes} min`} detail="acumulados" tone="blue"/><Stat icon={<Flame/>} label="Racha actual" value={`${progress.streak} día${progress.streak===1?"":"s"}`} detail="sigue avanzando" tone="orange"/></div>
    <div className="section-head below"><div><h2>Continúa aprendiendo</h2><p>Una actividad breve para hoy.</p></div></div>
    <div className="activity"><div className="activity-emoji">☕</div><div className="activity-copy"><small>PRÁCTICA GUIADA · 5 MIN</small><h3>Una visita a la cafetería</h3><p>Aprende a saludar y pedir tu bebida favorita.</p></div><button className="circle-arrow" onClick={()=>go("explore")} aria-label="Explorar actividad"><ChevronRight/></button></div>
   </section>}
   {page==="learning"&&<section className="content"><div className="eyebrow">TU PROGRESO</div><h1>Mi aprendizaje</h1><p className="intro">Construye un hábito pequeño y constante. Cada sesión cuenta.</p>
    <div className="learning-grid"><div className="panel"><div className="panel-title"><span className="panel-symbol purple"><Target/></span><h3>Objetivo diario</h3><small>PERSONAL</small></div><div className="goal-number">{Math.min(progress.minutes,profile.dailyGoal)}<span> / {profile.dailyGoal} min</span></div><div className="track"><i style={{width:`${Math.min(100,progress.minutes/profile.dailyGoal*100)}%`}}/></div><p className="hint">{progress.minutes>=profile.dailyGoal?"¡Objetivo alcanzado! Excelente trabajo.":`Te faltan ${profile.dailyGoal-progress.minutes} minutos para alcanzar tu objetivo.`}</p><button className="secondary full" onClick={()=>go("profile")}>Ajustar objetivo</button></div>
     <div className="panel"><div className="panel-title"><span className="panel-symbol blue"><ChartNoAxesColumnIncreasing/></span><h3>Actividad acumulada</h3></div><div className="big-number">{progress.completed}<span> actividades</span></div><p className="hint">Has dedicado {progress.minutes} minutos a tu aprendizaje.</p><div className="bars">{[30,48,40,72,55,88,65].map((v,i)=><i key={i} style={{height:`${v}%`}}/>)}</div><div className="days"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div></div></div>
    <div className="section-head below"><div><h2>Actividades disponibles</h2><p>Registra tus prácticas para actualizar tu avance.</p></div></div>
    <Activity emoji="👋" tag="VOCABULARIO · 5 MIN" title="Saludos y presentaciones" description="Practica cómo presentarte y preguntar el nombre de alguien." onComplete={()=>complete(5)}/>
    <Activity emoji="☕" tag="SITUACIÓN REAL · 5 MIN" title="En la cafetería" description="Aprende expresiones para pedir algo de manera amable." onComplete={()=>complete(5)}/>
    <p className="disclaimer">Estas actividades registran progreso de demostración. Ya puedes practicar conversaciones guiadas y probar el tutor IA en Coffee Shop.</p>
   </section>}
   {page==="vocabulary"&&<Suspense fallback={<div className="content">Cargando vocabulario…</div>}><VocabularyLab targetLanguage={profile.targetLanguage}/></Suspense>}
   {page==="evidence"&&<Suspense fallback={<div className="content">Cargando evidencias…</div>}><LearningEvidenceLab/></Suspense>}
   {page==="explore"&&<section className="content"><div className="eyebrow">LUGARES PARA PRACTICAR</div><h1>Explora tu mundo</h1><p className="intro">Escenarios cotidianos para aprender expresiones que podrás usar en la vida real.</p><div className="world-grid">
    <World emoji="☕" title="Coffee Shop" desc="Explora una cafetería tridimensional." onClick={()=>go("coffee")}/><World emoji="✈️" title="Airport" desc="Muévete por un aeropuerto." onClick={()=>complete(5)}/><World emoji="🛍️" title="Shopping" desc="Pregunta precios y tallas." onClick={()=>complete(5)}/><World emoji="🏙️" title="City Walk" desc="Pide direcciones y explora." onClick={()=>complete(5)}/>
   </div><div className="info-banner"><Sparkles/><div><b>Un mundo que crecerá contigo</b><p>Este primer escenario ya incorpora exploración 3D. Este escenario incluye práctica guiada y un tutor conversacional con IA.</p></div></div></section>}
   {page==="coffee"&&<section className="content"><button className="back-world" onClick={()=>go("explore")}><ChevronRight size={16}/> Volver a explorar</button><Suspense fallback={<div className="scene-loading">Preparando tu cafetería 3D…</div>}><CoffeeShopScene onStartConversation={()=>go("conversation")}/></Suspense></section>}
   {page==="conversation"&&<section className="content"><Suspense fallback={<div className="scene-loading">Preparando la conversación…</div>}><ConversationPractice profile={profile} onComplete={(minutes=5)=>complete(minutes)} onBack={()=>go("coffee")}/></Suspense></section>}
   {page==="profile"&&<section className="content"><div className="eyebrow">CONFIGURACIÓN PERSONAL</div><h1>Mi perfil</h1><p className="intro">Adapta tu experiencia a tus metas y a tu ritmo.</p><div className="profile-grid">
    <div className="panel profile-card"><div className="big-avatar">{profile.name.trim().charAt(0).toUpperCase()||"E"}</div><h2>{profile.name}</h2><p>{profile.nativeLanguage} → {profile.targetLanguage}</p><span className="level-badge"><GraduationCap size={15}/> Nivel {profile.level}</span><div className="summary-row"><span>Objetivo diario</span><b>{profile.dailyGoal} minutos</b></div><div className="summary-row"><span>Actividades</span><b>{progress.completed}</b></div></div>
    <div className="panel form-panel"><div className="panel-title"><span className="panel-symbol purple"><UserRound/></span><h3>Datos de aprendizaje</h3></div>
     <label>¿Cómo te llamamos?<input value={profile.name} maxLength={40} onChange={e=>setField("name",e.target.value)} placeholder="Tu nombre"/></label>
     <div className="form-row"><label>Idioma nativo<select value={profile.nativeLanguage} onChange={e=>setField("nativeLanguage",e.target.value)}>{["Español","English","Français","Português","Otro"].map(x=><option key={x}>{x}</option>)}</select></label><label>Quiero aprender<select value={profile.targetLanguage} onChange={e=>setField("targetLanguage",e.target.value)}>{["Inglés","Español","Francés","Portugués","Italiano"].map(x=><option key={x}>{x}</option>)}</select></label></div>
     <label>Mi nivel actual<select value={profile.level} onChange={e=>setField("level",e.target.value as Level)}>{(["A1","A2","B1","B2","C1","C2"] as Level[]).map(x=><option key={x}>{x}</option>)}</select><small className="field-hint">{descriptions[profile.level]}</small></label>
     <label>Mi objetivo diario: <b>{profile.dailyGoal} minutos</b><input className="range" type="range" min="5" max="60" step="5" value={profile.dailyGoal} onChange={e=>setField("dailyGoal",Number(e.target.value))}/><small className="range-labels"><span>5 min</span><span>60 min</span></small></label>
     <label>¿Para qué quieres aprender?<select value={profile.reason} onChange={e=>setField("reason",e.target.value)}>{["Conversar con confianza","Viajar","Estudiar","Trabajo y carrera","Interés personal"].map(x=><option key={x}>{x}</option>)}</select></label>
     <div className="save-row"><span><Check size={14}/> Los cambios se guardan automáticamente</span><button className="primary compact" onClick={()=>{setSaved(true);window.setTimeout(()=>setSaved(false),2200);}}>{saved?"Guardado":"Guardar cambios"} <Check size={15}/></button></div>
    </div></div><button className="reset" onClick={()=>{if(confirm("¿Restablecer el perfil y el progreso guardados en este dispositivo?")){setProfile(defaultProfile);setProgress(defaultProgress);localStorage.removeItem("lingoworld-profile-v2");localStorage.removeItem("lingoworld-progress-v2");}}}><RotateCcw size={14}/> Restablecer datos locales</button></section>}
   <footer>Hecho para aprender a tu ritmo <span>✦</span> LingoWorld AI</footer>
  </main>
 </div>;
}
function Stat({icon,label,value,detail,tone}:{icon:ReactNode;label:string;value:string;detail:string;tone:string}){return <div className="stat"><span className={`stat-icon ${tone}`}>{icon}</span><div><small>{label}</small><strong>{value}</strong><em>{detail}</em></div></div>}
function Activity({emoji,tag,title,description,onComplete}:{emoji:string;tag:string;title:string;description:string;onComplete:()=>void}){return <div className="activity"><div className="activity-emoji">{emoji}</div><div className="activity-copy"><small>{tag}</small><h3>{title}</h3><p>{description}</p></div><button className="secondary" onClick={onComplete}><Check size={15}/> Completada</button></div>}
function World({emoji,title,desc,onClick}:{emoji:string;title:string;desc:string;onClick:()=>void}){const ready=title==="Coffee Shop";return <button className="world-card" onClick={()=>ready?onClick():alert("Este escenario se habilitará en una fase posterior.")}><div>{emoji}</div><small>{ready?"DISPONIBLE · 3D":"PRÓXIMAMENTE"}</small><h3>{title}</h3><p>{desc}</p><b>{ready?"Entrar al escenario":"Ver escenario"} <ChevronRight size={14}/></b></button>}
