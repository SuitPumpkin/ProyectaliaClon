import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown, ChevronUp, CircleHelp, FileText, Image, X,
} from 'lucide-react';
import RichTextEditor from './components/RichTextEditor';

type EvidenceTab = 'texto' | 'imagen' | 'pdf';
type Theme = 'paper' | 'glassmorphism' | 'classic';

const themeOptions: { value: Theme; label: string; description: string }[] = [
  { value: 'paper', label: 'Paper', description: 'Pizarrón y notas' },
  { value: 'glassmorphism', label: 'Liquid Glass', description: 'Vidrio translúcido' },
  { value: 'classic', label: 'Clásico', description: 'Interfaz oscura' },
];

const activities = [
  {
    number: 1,
    title: 'Mapa de ideas y propósito',
    score: '8',
    maxScore: '10',
    evaluated: true,
    evidence: 'Ejemplo de respuesta de texto para una actividad.\n\nhttps://ejemplo.test/recurso',
    instructions: (
      <>
        <h2>Parte 1:</h2>
        <p>Para crear tu Ikigai, primero dibuja cuatro círculos que se superpongan en un diagrama de Venn, asignando un color diferente a cada uno. En cada círculo debes listar las respuestas a las siguientes preguntas clave:</p>
        <ul>
          <li>Lo que amas: Escribe las actividades que disfrutas, que te hacen feliz y por las que perderías la noción del tiempo.</li>
          <li>Lo que se te da bien: Lista tus habilidades, talentos naturales y aptitudes que has desarrollado.</li>
          <li>Por lo que te pueden pagar: Identifica las habilidades y conocimientos valiosos por los que el mercado pagaría.</li>
          <li>Lo que el mundo necesita: Describe las cosas que puedes aportar para mejorar el mundo o resolver problemas.</li>
        </ul>
        <p>Una vez completados los círculos, analiza las intersecciones para descubrir aspectos específicos de tu propósito.</p>
        <img src="/docs/Ejemplo%20AulaPargo_files/istockphoto-610047156-612x612_3p21.jpg" alt="Diagrama de Ikigai" />
        <h2>Parte 2:</h2>
        <p>Considera la programación como una herramienta o como un superpoder y responde:</p>
        <blockquote>¿Cómo podría utilizar la tecnología para potenciar algo de lo que está en mi Ikigai?</blockquote>
        <h3>Entregable:</h3>
        <ul><li>Ikigai personal</li><li>Ideas de proyectos que respondan a cómo puedes usar la programación.</li></ul>
      </>
    ),
  },
  {
    number: 2,
    title: 'Abstracción de un problema cotidiano',
    score: '9',
    maxScore: '10',
    evaluated: true,
    evidence: '',
    instructions: <><h2>Abstracción</h2><p>Identifica un problema de tu entorno y descríbelo utilizando conceptos de programación.</p><h3>Entregable:</h3><ul><li>Descripción del problema.</li><li>Modelo abstracto de la solución.</li></ul></>,
  },
  {
    number: 3,
    title: 'Modelo de datos de ejemplo',
    score: '7',
    maxScore: '10',
    evaluated: true,
    evidence: '',
    instructions: <><h1>Introducción al Modelado de Bases de Datos</h1><p>Aprenderás los conceptos básicos del modelado de bases de datos y los aplicarás en una hoja de cálculo.</p><hr /><h3>Teoría</h3><p>Este tipo de bases de datos se llama <strong>relacional</strong> porque se basa en relacionar entidades.</p><ul><li><strong>Entidad</strong>: objeto o concepto que queremos representar.</li><li><strong>Clave primaria</strong>: identificador único de cada registro.</li><li><strong>Clave foránea</strong>: campo que conecta una tabla con otra.</li></ul></>,
  },
  {
    number: 4,
    title: 'Algoritmo para una situación cotidiana',
    score: '',
    maxScore: '10',
    evaluated: false,
    evidence: '',
    instructions: <><p>Diseña un algoritmo para resolver un problema cotidiano y representa su flujo.</p></>,
  },
];

function ThemePicker({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const selectedTheme = themeOptions.find((option) => option.value === theme) ?? themeOptions[2];

  useEffect(() => {
    if (!isOpen) return undefined;
    const closePicker = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', closePicker);
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      document.removeEventListener('mousedown', closePicker);
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, [isOpen]);

  return (
    <div ref={pickerRef} className={`theme-picker theme-picker--${theme}`}>
      <span className="theme-picker-label">Tema</span>
      <button className="theme-picker-trigger" type="button" aria-haspopup="listbox" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span className={`theme-preview theme-preview--${theme}`} aria-hidden="true"><i /><i /><i /></span>
        <span>{selectedTheme.label}</span>
        <ChevronDown size={14} className={isOpen ? 'theme-chevron theme-chevron--open' : 'theme-chevron'} />
      </button>
      {isOpen && <div className="theme-menu" role="listbox" aria-label="Seleccionar tema">
        {themeOptions.map((option) => <button className={option.value === theme ? 'theme-option theme-option--selected' : 'theme-option'} type="button" role="option" aria-selected={option.value === theme} key={option.value} onClick={() => { onChange(option.value); setIsOpen(false); }}>
          <span className={`theme-preview theme-preview--${option.value}`} aria-hidden="true"><i /><i /><i /></span>
          <span className="theme-option-copy"><strong>{option.label}</strong><small>{option.description}</small></span>
          {option.value === theme && <span className="theme-option-check">✓</span>}
        </button>)}
      </div>}
    </div>
  );
}

function EvidenceToggle({ value, onChange }: { value: EvidenceTab; onChange: (value: EvidenceTab) => void }) {
  const options: { value: EvidenceTab; label: string }[] = [
    { value: 'texto', label: 'Texto' },
    { value: 'imagen', label: 'Imagen' },
    { value: 'pdf', label: 'PDF' },
  ];

  return (
    <div className={`liquid-toggle liquid-toggle--${value}`} role="radiogroup" aria-label="Tipo de evidencia">
      <span className="liquid-toggle-indicator" aria-hidden="true" />
      {options.map((option) => (
        <label className="liquid-toggle-option" key={option.value}>
          <input
            type="radio"
            name="evidence-type"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.value === 'texto' ? <FileText size={14} /> : option.value === 'imagen' ? <Image size={14} /> : null}{option.label}</span>
        </label>
      ))}
    </div>
  );
}

function EvidenceForm() {
  const [tab, setTab] = useState<EvidenceTab>('texto');
  const [saved, setSaved] = useState(false);

  const save = (markdown: string) => {
    if (!markdown.trim()) return;
    console.log('Evidencia Markdown:', markdown);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <details className="sub-details" open>
      <summary>Agregar evidencia</summary>
      <div className="evidence-tabs">
        <EvidenceToggle value={tab} onChange={setTab} />
        {tab === 'texto' && <div className="evidence-form rich-evidence-form"><label>Agregar respuesta de texto:</label><RichTextEditor onSave={save} />{saved && <span className="saved-evidence">Respuesta guardada en Markdown</span>}</div>}
        {tab === 'imagen' && <div className="evidence-form"><label>Agregar evidencia en imagen:<input type="file" accept="image/*" /></label><button>Subir</button></div>}
        {tab === 'pdf' && <div className="evidence-form"><label>Agregar evidencia en pdf:<input type="file" accept="application/pdf" /></label><button>Subir</button></div>}
      </div>
    </details>
  );
}

function Activity({ activity }: { activity: typeof activities[number] }) {
  const [open, setOpen] = useState(activity.number === 1);
  return (
    <section className="activity">
      <button className="activity-header" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="activity-title"><span className="activity-number">{activity.number}</span>{activity.title}</span>
        <span className={activity.evaluated ? 'score score--good' : 'score score--pending'}>{activity.evaluated ? <>👾 <big>{activity.score}</big><small>/{activity.maxScore}</small></> : <>— <small>/{activity.maxScore}</small></>}{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
      </button>
      <div className={`activity-content ${open ? 'activity-content--open' : ''}`} aria-hidden={!open}>
        {activity.evaluated && <p className="evaluation">2026-08-14 11:32: Evaluado con {activity.score}/{activity.maxScore} puntos por Docente de ejemplo.</p>}
        <details className="sub-details">
          <summary>Instrucciones</summary>
          <div className="markdown-body">{activity.instructions}</div>
        </details>
        {activity.evidence && <details className="sub-details" open><summary>Evidencias (1)</summary><div className="evidence"><time>2026-08-19 10:14:00</time><pre>{activity.evidence}</pre></div></details>}
        <EvidenceForm />
      </div>
    </section>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>('classic');
  return (
    <div className={`aula-page theme-${theme}`}>
      <header className="site-header"><div className="header-inner"><h1>Actividades</h1><div className="header-actions"><ThemePicker theme={theme} onChange={setTheme} /><button className="header-button" aria-label="Cerrar"><X size={24} /></button></div></div></header>
      <main className="main-content">
        <section className="course-summary"><h2>Materia de ejemplo <small>(Grupo vespertino)</small></h2><div className="summary-stats"><div><p>Actividades entregadas: <strong>7</strong></p><p>Pronóstico de calificación: <strong>26</strong> <CircleHelp size={14} aria-label="El pronóstico se calcula sumando las actividades que entregaste pero no se han calificado." /></p></div><div><p>Actividades evaluadas: <strong>5</strong></p><p>Calificación acumulada: <b>22</b></p></div></div></section>
        <div className="activities">{activities.map((activity) => <Activity key={activity.number} activity={activity} />)}</div>
      </main>
    </div>
  );
}

export default App;
