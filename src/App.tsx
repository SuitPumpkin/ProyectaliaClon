import { useEffect, useRef, useState } from 'react';
import {
  BookOpen, CheckCircle2, ChevronDown, ChevronUp, CircleHelp, Clock3,
  FileText, Image, LayoutDashboard, ListChecks, PanelLeft, Target, TrendingUp, X,
} from 'lucide-react';
import RichTextEditor from './components/RichTextEditor';

type EvidenceTab = 'texto' | 'imagen' | 'pdf';
type Theme = 'paper' | 'glassmorphism' | 'classic';
type ViewMode = 'classic' | 'enhanced';
type ActivityKind = 'activity' | 'resource';
type ContentFilter = 'all' | ActivityKind;

const themeOptions: { value: Theme; label: string; description: string }[] = [
  { value: 'paper', label: 'Paper', description: 'Pizarrón y notas' },
  { value: 'glassmorphism', label: 'Liquid Glass', description: 'Vidrio translúcido' },
  { value: 'classic', label: 'Clásico', description: 'Interfaz oscura' },
];

const activities = [
  {
    kind: 'activity' as ActivityKind,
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
    kind: 'activity' as ActivityKind,
    number: 2,
    title: 'Abstracción de un problema cotidiano',
    score: '9',
    maxScore: '10',
    evaluated: true,
    evidence: '',
    instructions: <><h2>Abstracción</h2><p>Identifica un problema de tu entorno y descríbelo utilizando conceptos de programación.</p><h3>Entregable:</h3><ul><li>Descripción del problema.</li><li>Modelo abstracto de la solución.</li></ul></>,
  },
  {
    kind: 'activity' as ActivityKind,
    number: 3,
    title: 'Modelo de datos de ejemplo',
    score: '7',
    maxScore: '10',
    evaluated: true,
    evidence: '',
    instructions: <><h1>Introducción al Modelado de Bases de Datos</h1><p>Aprenderás los conceptos básicos del modelado de bases de datos y los aplicarás en una hoja de cálculo.</p><hr /><h3>Teoría</h3><p>Este tipo de bases de datos se llama <strong>relacional</strong> porque se basa en relacionar entidades.</p><ul><li><strong>Entidad</strong>: objeto o concepto que queremos representar.</li><li><strong>Clave primaria</strong>: identificador único de cada registro.</li><li><strong>Clave foránea</strong>: campo que conecta una tabla con otra.</li></ul></>,
  },
  {
    kind: 'activity' as ActivityKind,
    number: 4,
    title: 'Algoritmo para una situación cotidiana',
    score: '',
    maxScore: '10',
    evaluated: false,
    evidence: '',
    instructions: <><p>Diseña un algoritmo para resolver un problema cotidiano y representa su flujo.</p></>,
  },
];

const resources = [
  {
    number: 5,
    kind: 'resource' as ActivityKind,
    title: 'Guía rápida de pensamiento computacional',
    score: '',
    maxScore: '',
    evaluated: false,
    evidence: '',
    instructions: <><h2>Material de consulta</h2><p>Revisa esta guía para reforzar los conceptos de pensamiento computacional vistos en clase.</p></>,
  },
  {
    number: 6,
    kind: 'resource' as ActivityKind,
    title: 'Lectura: diseño de soluciones',
    score: '',
    maxScore: '',
    evaluated: false,
    evidence: '',
    instructions: <><h2>Lectura recomendada</h2><p>Un recurso de apoyo para diseñar soluciones claras, iterativas y fáciles de comunicar.</p></>,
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

function ViewModeToggle({ mode, onChange }: { mode: ViewMode; onChange: (mode: ViewMode) => void }) {
  return (
    <div className="view-mode-toggle" role="radiogroup" aria-label="Versión de la interfaz">
      <button type="button" className={mode === 'classic' ? 'view-mode-option view-mode-option--active' : 'view-mode-option'} onClick={() => onChange('classic')} aria-pressed={mode === 'classic'}>
        Clásica
      </button>
      <button type="button" className={mode === 'enhanced' ? 'view-mode-option view-mode-option--active' : 'view-mode-option'} onClick={() => onChange('enhanced')} aria-pressed={mode === 'enhanced'}>
        UX mejorada
      </button>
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

type ActivityData = typeof activities[number] | typeof resources[number];

function Activity({ activity, enhanced = false }: { activity: ActivityData; enhanced?: boolean }) {
  const [open, setOpen] = useState(activity.number === 1);
  return (
    <section className={`activity ${enhanced ? `activity--enhanced activity--${activity.kind}` : ''}`}>
      <button className="activity-header" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="activity-title"><span className="activity-number">{activity.kind === 'resource' ? <BookOpen size={15} /> : activity.number}</span><span>{activity.title}<small className="activity-kind-label">{activity.kind === 'resource' ? 'Recurso' : 'Actividad'}</small></span></span>
        <span className={activity.evaluated ? 'score score--good' : 'score score--pending'}>{activity.kind === 'resource' ? <span className="resource-label">Consulta</span> : activity.evaluated ? <>👾 <big>{activity.score}</big><small>/{activity.maxScore}</small></> : <>— <small>/{activity.maxScore}</small></>}{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
      </button>
      <div className={`activity-content ${open ? 'activity-content--open' : ''}`} aria-hidden={!open}>
        {activity.evaluated && <p className="evaluation">2026-08-14 11:32: Evaluado con {activity.score}/{activity.maxScore} puntos por Docente de ejemplo.</p>}
        <details className="sub-details">
          <summary>Instrucciones</summary>
          <div className="markdown-body">{activity.instructions}</div>
        </details>
        {activity.kind === 'activity' && activity.evidence && <details className="sub-details" open><summary>Evidencias (1)</summary><div className="evidence"><time>2026-08-19 10:14:00</time><pre>{activity.evidence}</pre></div></details>}
        {activity.kind === 'activity' && <EvidenceForm />}
      </div>
    </section>
  );
}

function EnhancedSidebar({
  theme, onThemeChange, mode, onModeChange, filter, onFilterChange,
}: {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  filter: ContentFilter;
  onFilterChange: (filter: ContentFilter) => void;
}) {
  const filters: { value: ContentFilter; label: string; icon: typeof LayoutDashboard }[] = [
    { value: 'all', label: 'Todo', icon: LayoutDashboard },
    { value: 'activity', label: 'Actividades', icon: ListChecks },
    { value: 'resource', label: 'Recursos', icon: BookOpen },
  ];

  return (
    <aside className="enhanced-sidebar" aria-label="Resumen de la materia">
      <div className="sidebar-brand">
        <PanelLeft size={18} />
        <div><strong>Materia de ejemplo</strong><small><Clock3 size={13} /> Vespertino, de 3 a 5</small></div>
      </div>
      <nav className="sidebar-nav">
        {filters.map(({ value, label, icon: Icon }) => (
          <button key={value} type="button" className={filter === value ? 'sidebar-nav-item sidebar-nav-item--active' : 'sidebar-nav-item'} onClick={() => onFilterChange(value)} aria-pressed={filter === value}>
            <Icon size={17} />{label}
          </button>
        ))}
      </nav>
      <div className="sidebar-controls">
        <ViewModeToggle mode={mode} onChange={onModeChange} />
        <ThemePicker theme={theme} onChange={onThemeChange} />
      </div>
      <div className="sidebar-metrics">
        <p className="sidebar-section-label">Resumen del curso</p>
        <div className="sidebar-stat"><CheckCircle2 size={16} /><span>Entregadas</span><strong>7</strong></div>
        <div className="sidebar-stat"><ListChecks size={16} /><span>Evaluadas</span><strong>5</strong></div>
        <div className="sidebar-stat"><TrendingUp size={16} /><span>Pronóstico</span><strong>26</strong></div>
        <div className="sidebar-stat"><Target size={16} /><span>Acumulada</span><strong>22</strong></div>
        <div className="progress-copy"><span>Progreso</span><strong>75%</strong></div>
        <div className="progress-track"><span style={{ width: '75%' }} /></div>
        <small className="progress-note">3 de 4 actividades</small>
      </div>
    </aside>
  );
}

function EnhancedView({ theme, onThemeChange, mode, onModeChange }: { theme: Theme; onThemeChange: (theme: Theme) => void; mode: ViewMode; onModeChange: (mode: ViewMode) => void }) {
  const [filter, setFilter] = useState<ContentFilter>('all');
  const visibleItems = [...activities, ...resources].filter((item) => filter === 'all' || item.kind === filter);

  return (
    <>
      <EnhancedSidebar theme={theme} onThemeChange={onThemeChange} mode={mode} onModeChange={onModeChange} filter={filter} onFilterChange={setFilter} />
      <main className="main-content enhanced-main" id="actividades">
        <div className="enhanced-intro"><div><p className="eyebrow">PANEL DE ACTIVIDADES</p><h2>{filter === 'all' ? 'Tu aprendizaje, de un vistazo' : filter === 'activity' ? 'Actividades' : 'Recursos'}</h2></div><span className="activity-count"><ListChecks size={16} /> {activities.length} actividades · {resources.length} recursos</span></div>
        <div className="activities">{visibleItems.map((activity) => <Activity key={activity.number} activity={activity} enhanced />)}</div>
      </main>
    </>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>('classic');
  const [mode, setMode] = useState<ViewMode>('classic');
  return (
    <div className={`aula-page theme-${theme} view-${mode}`}>
      {mode === 'enhanced' ? <EnhancedView theme={theme} onThemeChange={setTheme} mode={mode} onModeChange={setMode} /> : <>
        <header className="site-header"><div className="header-inner"><h1>Actividades</h1><div className="header-actions"><ViewModeToggle mode={mode} onChange={setMode} /><ThemePicker theme={theme} onChange={setTheme} /><button className="header-button" aria-label="Cerrar"><X size={24} /></button></div></div></header>
        <main className="main-content">
          <section className="course-summary"><h2>Materia de ejemplo <small>(Grupo vespertino)</small></h2><div className="summary-stats"><div><p>Actividades entregadas: <strong>7</strong></p><p>Pronóstico de calificación: <strong>26</strong> <CircleHelp size={14} aria-label="El pronóstico se calcula sumando las actividades que entregaste pero no se han calificado." /></p></div><div><p>Actividades evaluadas: <strong>5</strong></p><p>Calificación acumulada: <b>22</b></p></div></div></section>
          <div className="activities">{activities.map((activity) => <Activity key={activity.number} activity={activity} />)}</div>
        </main>
      </>}
    </div>
  );
}

export default App;
