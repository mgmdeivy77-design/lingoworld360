import { useEffect, useState } from "react";
import {
  BookOpen, Globe2, Headphones, Mic, Sparkles, Trophy, UserRound,
  Volume2, ChevronRight, Menu, X, Wifi, WifiOff
} from "lucide-react";

type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

const levels: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [level, setLevel] = useState<Level>("A1");
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [installMessage, setInstallMessage] = useState("");
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handlePrompt);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handlePrompt);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) {
      setInstallMessage("En Chrome Android: abre el menú ⋮ y selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».");
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallMessage(choice.outcome === "accepted" ? "Instalación aceptada." : "Puedes instalarla más tarde desde el navegador.");
    setInstallPrompt(null);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="LingoWorld AI inicio">
          <span className="brand-mark"><Globe2 size={22} /></span>
          <span>LingoWorld<span className="brand-ai"> AI</span></span>
        </a>
        <div className="header-actions">
          <span className={`connection ${online ? "online" : "offline"}`} title={online ? "Con conexión" : "Sin conexión"}>
            {online ? <Wifi size={16} /> : <WifiOff size={16} />}
          </span>
          <button className="icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menú">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="mobile-menu">
          <a href="#world" onClick={() => setMenuOpen(false)}>Mundo</a>
          <a href="#learning" onClick={() => setMenuOpen(false)}>Mi aprendizaje</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>Acerca del proyecto</a>
        </nav>
      )}

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> TU MUNDO, TU IDIOMA</div>
          <h1>Aprende hablando.<br /><span>Explora sin límites.</span></h1>
          <p>Practica idiomas en situaciones de la vida real, conversa con personajes inteligentes y avanza a tu propio ritmo.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#world">Explorar el mundo <ChevronRight size={18} /></a>
            <button className="secondary-button" onClick={installApp}>Instalar aplicación</button>
          </div>
          {installMessage && <p className="install-note" role="status">{installMessage}</p>}
        </div>

        <div className="world-preview" id="world">
          <div className="scene-sun" />
          <div className="cloud cloud-one" />
          <div className="cloud cloud-two" />
          <div className="scene-hill hill-back" />
          <div className="scene-hill hill-front" />
          <div className="scene-path" />
          <div className="scene-building">
            <div className="awning"><span /><span /><span /><span /><span /></div>
            <div className="building-sign">CAFÉ</div>
            <div className="window"><span className="window-light" /></div>
            <div className="door" />
          </div>
          <div className="tree tree-left"><i /><b /></div>
          <div className="tree tree-right"><i /><b /></div>
          <div className="avatar">
            <div className="avatar-hair" />
            <div className="avatar-face"><span className="eye eye-left" /><span className="eye eye-right" /><span className="smile" /></div>
            <div className="avatar-body"><span className="arm arm-left" /><span className="arm arm-right" /></div>
          </div>
          <div className="scene-label"><span className="pulse-dot" /> PRÓXIMAMENTE · COFFEE SHOP</div>
          <div className="speech-bubble">Hello! Welcome! 👋</div>
        </div>
      </section>

      <section className="learning-panel" id="learning">
        <div className="section-heading">
          <div>
            <div className="eyebrow">TU PUNTO DE PARTIDA</div>
            <h2>Prepara tu aprendizaje</h2>
            <p>Esta configuración será utilizada para personalizar tus futuras prácticas.</p>
          </div>
          <span className="profile-icon"><UserRound size={22} /></span>
        </div>

        <div className="setup-grid">
          <article className="setup-card">
            <span className="card-icon purple"><Globe2 /></span>
            <h3>Idioma que aprenderás</h3>
            <p>Idioma inicial del proyecto</p>
            <div className="language-choice"><span className="flag">🇬🇧</span><span>Inglés</span><span className="tag">Inicial</span></div>
          </article>
          <article className="setup-card">
            <span className="card-icon orange"><Trophy /></span>
            <h3>Tu nivel aproximado</h3>
            <p>Puedes cambiarlo cuando quieras.</p>
            <div className="level-picker" role="group" aria-label="Selecciona tu nivel">
              {levels.map((item) => (
                <button key={item} className={level === item ? "level active" : "level"} onClick={() => setLevel(item)} aria-pressed={level === item}>{item}</button>
              ))}
            </div>
            <small className="selection-note">Nivel seleccionado: {level}</small>
          </article>
        </div>
      </section>

      <section className="features" id="about">
        <div className="eyebrow">APRENDIZAJE INMERSIVO</div>
        <h2>Más que memorizar palabras</h2>
        <div className="feature-grid">
          <article><span className="feature-icon"><Mic /></span><h3>Habla</h3><p>Practica conversaciones con voz y texto.</p></article>
          <article><span className="feature-icon"><BookOpen /></span><h3>Comprende</h3><p>Aprende expresiones dentro de su contexto.</p></article>
          <article><span className="feature-icon"><Headphones /></span><h3>Escucha</h3><p>Entrena tu comprensión auditiva.</p></article>
          <article><span className="feature-icon"><Volume2 /></span><h3>Mejora</h3><p>Recibe retroalimentación para avanzar.</p></article>
        </div>
      </section>

      <footer className="footer">
        <div className="brand"><span className="brand-mark"><Globe2 size={18} /></span><span>LingoWorld<span className="brand-ai"> AI</span></span></div>
        <p>Una experiencia de aprendizaje en construcción.</p>
        <small>Fase 1 · Fundamentos del proyecto</small>
      </footer>
    </main>
  );
}