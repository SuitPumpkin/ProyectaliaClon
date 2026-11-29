import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, BookOpen, Check, ChevronDown, ChevronRight, Clock3, FileText,
  FolderKanban, GraduationCap, House, ListChecks, LogOut, Menu, Plus, Search,
  Settings, Users, X,
} from 'lucide-react';
import RichTextEditor from './components/RichTextEditor';
import type { BlockData, ConvocationRubric } from './components/MissingViews';
import {
  AuditPage, BlockDetailPage, BootcampPage, ConvocationAdminPage, ConvocationsPage,
  DuplicateCheckpointsPage, GraphPage, NodeDetailPage, PeoplePage, PersonDetailPage,
  CheckpointEvaluationPage, EvaluatorBlocksPage, GroupStudentCheckpointsPage,
  LearningRoutePage, PersonCheckpointsPage, PersonFormPage, ProgramPage,
  ProjectConvocationPage, ProjectManagementPage, RubroDetailPage, RugdlFormPage,
  RecentEvidencePage, SessionsPage, StudentClassPage, TimerPage, TopicManagementPage, TopicTreePage,
  WorkshopsPage,
} from './components/MissingViews';

type Theme = 'paper' | 'glassmorphism' | 'classic';
type Role = 'alumno' | 'docente' | 'superusuario';
type Page = 'landing' | 'workshop' | 'timer' | 'rugdl' | 'inicio' | 'proyectos' | 'proyecto' | 'proyectoConvocatoria' | 'materias' | 'departamentos' | 'academias' | 'academia' | 'materia' | 'actividades' | 'studentClass' | 'grupos' | 'grupoActividades' | 'grupoProyectos' | 'grupoProyecto' | 'grupoCalificaciones' | 'grupoEditar' | 'grupoPersona' | 'checkpointEval' | 'evidencias' | 'recentEvidence' | 'personas' | 'personaRegistro' | 'personaDetalle' | 'personaCheckpoints' | 'convocatorias' | 'convocatoriaAdmin' | 'evaluatorBlocks' | 'programa' | 'bootcamp' | 'grafo' | 'nodo' | 'talleres' | 'auditoria' | 'sesiones' | 'rubro' | 'bloque' | 'checkpointsDuplicados' | 'temas' | 'temaDetalle' | 'temaRuta' | 'temaArbol' | 'login' | 'detalle' | 'actividad';

const themeOptions: { value: Theme; label: string; description: string }[] = [
  { value: 'paper', label: 'Paper', description: 'Pizarrón y notas' },
  { value: 'glassmorphism', label: 'Liquid Glass', description: 'Vidrio translúcido' },
  { value: 'classic', label: 'Clásico', description: 'Interfaz oscura' },
];

const classes = [
  { title: 'Programación', group: 'A · Vespertino', schedule: 'Lun y mié · 15:00–17:00', emoji: '💻' },
  { title: 'Diseño de soluciones', group: 'B · Matutino', schedule: 'Mar y jue · 09:00–11:00', emoji: '🧩' },
];

const curriculum = [
  { title: 'Programación', grade: '1', id: 'CC101', credits: 8, theory: 3, practice: 2 },
  { title: 'Diseño de soluciones', grade: '2', id: 'CC202', credits: 7, theory: 2, practice: 3 },
  { title: 'Modelado de bases de datos', grade: '3', id: 'CC303', credits: 8, theory: 3, practice: 2 },
];

const departments = [
  { id: 1, title: 'Ciencias Computacionales', academies: ['Computación Aplicada', 'Sistemas y Datos'] },
  { id: 2, title: 'Diseño y Comunicación', academies: ['Diseño de Experiencias', 'Comunicación Digital'] },
  { id: 3, title: 'Innovación Educativa', academies: ['Tecnología para el Aprendizaje'] },
];

const academies = [
  { id: 1, title: 'Computación Aplicada', departmentId: 1, subjects: [curriculum[0], curriculum[2]] },
  { id: 2, title: 'Sistemas y Datos', departmentId: 1, subjects: [curriculum[2]] },
  { id: 3, title: 'Diseño de Experiencias', departmentId: 2, subjects: [curriculum[1]] },
  { id: 4, title: 'Comunicación Digital', departmentId: 2, subjects: [curriculum[1]] },
  { id: 5, title: 'Tecnología para el Aprendizaje', departmentId: 3, subjects: [curriculum[0]] },
];

const projects = [
  { key: 'PRY-026', title: 'Plataforma de aprendizaje colaborativo', summary: 'Una propuesta para facilitar el intercambio de conocimiento y el trabajo en equipo entre estudiantes.', tags: ['educación', 'web', 'comunidad'], people: ['Ana López', 'Diego Ruiz'], date: '2026-03-12' },
  { key: 'PRY-024', title: 'Huerto inteligente para espacios escolares', summary: 'Sistema de monitoreo y recomendaciones para el cuidado de huertos en espacios educativos.', tags: ['IoT', 'sustentabilidad'], people: ['Sofía Martín', 'Luis Torres'], date: '2026-02-28' },
  { key: 'PRY-021', title: 'Mapa accesible del campus', summary: 'Herramienta para encontrar espacios, servicios y rutas accesibles dentro del centro universitario.', tags: ['accesibilidad', 'mapas'], people: ['Marco Díaz'], date: '2026-02-07' },
];

const activities = [
  { id: 1, title: 'Mapa de ideas y propósito', status: 'Evaluada', score: '8/10', due: '14 ago 2026', description: 'Explora tus intereses y habilidades mediante un diagrama de Ikigai. Al final, propone una forma de utilizar la tecnología para potenciar tu propósito.' },
  { id: 2, title: 'Abstracción de un problema cotidiano', status: 'Evaluada', score: '9/10', due: '18 ago 2026', description: 'Identifica un problema de tu entorno, describe sus elementos principales y plantea un modelo abstracto de una posible solución.' },
  { id: 3, title: 'Modelo de datos de ejemplo', status: 'Evaluada', score: '7/10', due: '22 ago 2026', description: 'Modela las entidades, atributos y relaciones de un sistema de información de tu elección.' },
  { id: 4, title: 'Algoritmo para una situación cotidiana', status: 'Pendiente', score: '', due: '30 ago 2026', description: 'Diseña un algoritmo para resolver un problema cotidiano y representa los pasos de la solución.' },
];

const menuLinks: { page: Page; label: string; icon: typeof House }[] = [
  { page: 'inicio', label: 'Inicio', icon: House },
  { page: 'temas', label: 'Temas', icon: BookOpen },
  { page: 'proyectos', label: 'Proyectos', icon: FolderKanban },
  { page: 'actividades', label: 'Actividades', icon: ListChecks },
  { page: 'recentEvidence', label: 'Evidencias recientes', icon: Check },
  { page: 'grupos', label: 'Grupos', icon: Users },
  { page: 'departamentos', label: 'Materias y academias', icon: GraduationCap },
  { page: 'personas', label: 'Personas', icon: Users },
  { page: 'convocatorias', label: 'Convocatorias', icon: BookOpen },
  { page: 'grafo', label: 'Árbol de aprendizaje', icon: BookOpen },
  { page: 'auditoria', label: 'Auditoría', icon: FileText },
  { page: 'sesiones', label: 'Sesiones', icon: Users },
];

const pageTitles: Partial<Record<Page, string>> = {
  landing: 'Proyectalia',
  workshop: 'Proyectalia Workshop',
  timer: '3-Minute Countdown',
  rugdl: 'Audiciones RuGDL',
  inicio: 'Proyectalia',
  proyectos: 'Mis proyectos',
  proyecto: 'Proyecto',
  proyectoConvocatoria: 'Horarios de presentación',
  materias: 'Materias y academias',
  actividades: 'Actividades',
  studentClass: 'Checkpoints',
  grupos: 'Mis grupos',
  temas: 'Temas',
  temaDetalle: 'Tema de aprendizaje',
  temaRuta: 'Ruta de aprendizaje',
  temaArbol: 'Ruta de aprendizaje',
  login: 'Iniciar sesión',
  departamentos: 'Departamentos',
  academias: 'Academias',
  academia: 'Academia',
  materia: 'Materia',
  grupoActividades: 'Actividades del grupo',
  grupoProyectos: 'Proyectos del grupo',
  grupoProyecto: 'Proyecto del grupo',
  grupoCalificaciones: 'Calificaciones',
  grupoEditar: 'Editar grupo',
  grupoPersona: 'Checkpoints del alumno',
  checkpointEval: 'Evaluar checkpoint',
  evidencias: 'Evidencias',
  recentEvidence: 'Evidencias recientes',
  personas: 'Personas',
  personaRegistro: 'Registrar persona',
  personaDetalle: 'Personas',
  personaCheckpoints: 'Checkpoints del alumno',
  convocatorias: 'Convocatorias',
  convocatoriaAdmin: 'Convocatoria',
  evaluatorBlocks: 'Seleccione el horario',
  programa: 'Programa',
  bootcamp: 'Evaluación de proyectos',
  grafo: 'Árbol de aprendizaje',
  nodo: 'Nodo de aprendizaje',
  talleres: 'Talleres',
  auditoria: 'Auditoría',
  sesiones: 'Sesiones',
  rubro: 'Rubro',
  bloque: 'Bloque',
  checkpointsDuplicados: 'Checkpoints duplicados',
  detalle: 'Proyectalia',
  actividad: 'Actividades',
};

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

function AppHeader({ page, role, theme, onThemeChange, onMenuOpen, onNavigate }: {
  page: Page;
  role: Role;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onMenuOpen: () => void;
  onNavigate: (page: Page) => void;
}) {
  const isLearningLanes = page === 'actividades' && window.location.pathname.startsWith('/carriles');
  const isStudentCheckpointPage = page === 'actividades' && window.location.pathname.startsWith('/clases/');
  const title = window.location.pathname === '/proyectos/registrar'
    ? 'Proyecto'
    : page === 'personaRegistro' && /^\/personas\/\d+\/editar$/.test(window.location.pathname)
    ? 'Editar persona'
    : isLearningLanes ? 'Carriles de actividades' : isStudentCheckpointPage ? 'Checkpoints' : page === 'proyectos' && role !== 'alumno' ? 'Repositorio de proyectos' : pageTitles[page] ?? 'Proyectalia';
  return (
    <header className="site-header">
      <div className="header-inner proyectalia-header">
        <button className="header-button menu-trigger" type="button" aria-label="Abrir menú principal" onClick={onMenuOpen}><Menu size={23} /></button>
        <h1 className="header-title">{title}</h1>
        <div className="header-actions">
          <ThemePicker theme={theme} onChange={onThemeChange} />
          <button className="header-button header-home" type="button" aria-label="Volver al inicio" onClick={() => onNavigate('inicio')}><X size={23} /></button>
        </div>
      </div>
    </header>
  );
}

function NavigationMenu({ open, role, activePage, onClose, onNavigate, onRoleChange, onSearch }: {
  open: boolean;
  role: Role;
  activePage: Page;
  onClose: () => void;
  onNavigate: (page: Page) => void;
  onRoleChange: (role: Role) => void;
  onSearch: (query: string) => void;
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', closeWithEscape);
    return () => document.removeEventListener('keydown', closeWithEscape);
  }, [open, onClose]);

  if (!open) return null;
  const visibleMenuLinks = role === 'superusuario'
    ? menuLinks
    : role === 'docente'
      ? menuLinks.filter(({ page }) => !['auditoria', 'sesiones'].includes(page))
      : menuLinks.filter(({ page }) => ['inicio', 'proyectos'].includes(page));
  return (
    <div className="nav-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <nav className="nav-dialog" aria-label="Menú principal" aria-modal="true" role="dialog">
        <div className="nav-dialog-header">
          <div className="nav-dialog-brand"><img src="/proyectalia-logo.svg" alt="" /><span>Proyectalia</span></div>
          <button type="button" className="header-button" aria-label="Cerrar menú" onClick={onClose}><X size={23} /></button>
        </div>
        <p className="nav-section-label">NAVEGACIÓN</p>
        <div className="nav-links">
          {visibleMenuLinks.map(({ page, label, icon: Icon }) => (
            <button type="button" key={page} className={activePage === page ? 'nav-link nav-link--active' : 'nav-link'} onClick={() => onNavigate(page)}>
              <Icon size={18} />{label}<ChevronRight size={15} className="nav-link-chevron" />
            </button>
          ))}
        </div>
        <label className="nav-search"><Search size={16} /><input value={query} placeholder="Buscar proyectos..." onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && query.trim()) onSearch(query.trim()); }} /><span>⌘ K</span></label>
        <div className="nav-role-switch">
          <span>Vista de demostración</span>
          <div role="group" aria-label="Cambiar perfil">
            <button type="button" className={role === 'alumno' ? 'role-option role-option--active' : 'role-option'} onClick={() => onRoleChange('alumno')}>Alumno</button>
            <button type="button" className={role === 'docente' ? 'role-option role-option--active' : 'role-option'} onClick={() => onRoleChange('docente')}>Docente</button>
            <button type="button" className={role === 'superusuario' ? 'role-option role-option--active' : 'role-option'} onClick={() => onRoleChange('superusuario')}>Superusuario</button>
          </div>
        </div>
        <button type="button" className="nav-logout" onClick={() => onNavigate('login')}><LogOut size={17} /> Cerrar sesión</button>
      </nav>
    </div>
  );
}

function LandingPage({ onLogin, onWorkshop }: { onLogin: () => void; onWorkshop: () => void }) {
  const features = [
    { title: 'Colaboración', text: 'Trabaja en equipo en proyectos innovadores', icon: Users, color: 'blue' },
    { title: 'Aprendizaje', text: 'Metodología basada en proyectos reales', icon: BookOpen, color: 'purple' },
    { title: 'Innovación', text: 'Desarrolla soluciones creativas y efectivas', icon: Check, color: 'green' },
  ];
  return (
    <main className="landing-page text-white">
      <div className="container mx-auto px-6 py-16">
        <header className="text-center mb-16">
          <img className="mx-auto" src="/assets/img/logo/logo-proyectalia-cuadrado-128.png" alt="Logo de Proyectalia" />
          <h1 className="landing-title text-5xl md:text-7xl font-bold mb-6">Proyectalia</h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-4">Bienvenido(a) a Proyectalia CuGDL</p>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">Un espacio para colaborar en el aprendizaje basado en proyectos.</p>
        </header>
        <section className="text-center mb-20">
          <button type="button" className="landing-login" onClick={onLogin}>Iniciar sesión</button>
          <p className="text-slate-400 mt-8 text-sm">Accede con tu usuario y contraseña institucional.</p>
        </section>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map(({ title, text, icon: Icon, color }) => (
            <article className={`landing-feature landing-feature--${color}`} key={title}>
              <span><Icon size={24} /></span><h2>{title}</h2><p>{text}</p>
            </article>
          ))}
        </div>
        <button type="button" className="landing-workshop-link" onClick={onWorkshop}>Conoce el workshop de Proyectalia <ChevronRight size={16} /></button>
      </div>
    </main>
  );
}

function WorkshopPage() {
  const benefits = [
    { title: 'Visual Curriculum Mapping', text: 'Eliminate fragmented curricula. Learn to represent knowledge as nodes in a dynamic graph, making implicit prerequisites visible and manageable for students.', icon: FolderKanban },
    { title: 'Collaborative Synergy', text: 'Discover a sustainable alternative to black-box AI. Leverage community-driven materials and activities that both students and faculty can peer-review and scale.', icon: Users },
    { title: 'Evidence-Based Leadership', text: 'Equip university leaders with real-time analytics. Turn student progress data into actionable insights for institutional decision-making and course alignment.', icon: ListChecks },
  ];
  return (
    <main className="workshop-page">
      <nav className="workshop-nav"><a className="workshop-brand" href="/"><img src="/assets/img/logo/logo-proyectalia-cuadrado-128.png" alt="" />Proyectalia</a><a href="#benefits">Benefits</a><a className="workshop-pill" href="#benefits">Comming soon!</a></nav>
      <header className="workshop-hero">
        <div className="workshop-hero-art" />
        <div className="workshop-hero-content"><span className="workshop-kicker">Tech / Academic Workshop</span><h1>From Silos to Graphs:<br /><span>Collaborative Intelligence</span></h1><p>Bridge the gap between diverse student profiles and industry requirements. Design adaptive learning routes using Proyectalia's collaborative graph-based model.</p><div className="workshop-actions"><a className="workshop-primary" href="#benefits">Secure My Spot</a><a className="workshop-secondary" href="#benefits">View Benefits</a></div></div>
      </header>
      <section id="benefits" className="workshop-benefits"><h2>Why Attend the Proyectalia Workshop?</h2><p>A new developing framework for the future of Higher Education in Mexico.</p><div>{benefits.map(({ title, text, icon: Icon }) => <article key={title}><span><Icon size={25} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <footer className="workshop-footer"><h2>Ready to transform your curriculum?</h2><p>Join the pilot program and be among the first to implement Proyectalia in your institution.</p><strong>COMING SOON!</strong><small>© 2026 Proyectalia. Jalisco, México.</small></footer>
    </main>
  );
}

function HomePage({ role, onNavigate }: { role: Role; onNavigate: (page: Page, path?: string) => void }) {
  const links = role === 'alumno'
    ? [
      ...classes.map((course, index) => ({ title: course.title, subtitle: course.group, emoji: course.emoji, page: 'studentClass' as Page, path: `/clases/${index + 1}` })),
      { title: 'Mis proyectos', subtitle: 'Explora y comparte tus ideas', emoji: '📁', page: 'proyectos' as Page },
      { title: 'Materias y academias', subtitle: 'Explora la oferta académica', emoji: '📚', page: 'departamentos' as Page },
      { title: 'Convocatoria de proyectos', subtitle: 'Revisa el programa', emoji: '🎤', page: 'programa' as Page },
      { title: 'Cerrar sesión', subtitle: 'Salir de la sesión actual', emoji: '🚪', page: 'login' as Page },
    ]
    : [
      ...classes.map((course) => ({ title: course.title, subtitle: course.group, emoji: course.emoji, page: 'grupos' as Page })),
      { title: 'Mis grupos', subtitle: 'Administra tus grupos', emoji: '🏫', page: 'grupos' as Page },
      { title: 'Actividades', subtitle: 'Consulta y crea actividades', emoji: '📓', page: 'actividades' as Page },
      { title: 'Proyectos', subtitle: 'Explora proyectos', emoji: '📁', page: 'proyectos' as Page },
      { title: 'Convocatorias', subtitle: 'Administra eventos y evaluaciones', emoji: '🎤', page: 'convocatorias' as Page },
      { title: 'Personas', subtitle: 'Busca y administra usuarios', emoji: '👥', page: 'personas' as Page },
      { title: 'Árbol de aprendizaje', subtitle: 'Explora y organiza nodos', emoji: '🧠', page: 'grafo' as Page },
      { title: 'Evaluar proyectos', subtitle: 'Abrir Bootcamp', emoji: '💯', page: 'bootcamp' as Page },
    ];
  return (
    <main className="home-main">
      <div className="home-welcome">
        <span className="welcome-orb" aria-hidden="true">✦</span>
        <p className="home-eyebrow">TU ESPACIO DE APRENDIZAJE</p>
        <h1>¡Hola, <span>Alex</span>! <span className="wave">👋</span></h1>
        <p className="home-subtitle">¿Qué te gustaría hacer hoy?</p>
      </div>
      <nav className="home-grid" aria-label="Accesos principales">
        {links.map((link, index) => (
          <button className={`home-card home-card--${index % 4}`} type="button" key={`${link.title}-${index}`} onClick={() => onNavigate(link.page, 'path' in link ? link.path : undefined)}>
            <span className="home-card-icon">{link.emoji}</span>
            <span className="home-card-copy"><strong>{link.title}</strong><small>{link.subtitle}</small></span>
            <ChevronRight className="home-card-arrow" size={17} />
          </button>
        ))}
      </nav>
      <div className="home-footer-note"><span className="online-dot" /> Tu espacio para aprender, crear y compartir.</div>
    </main>
  );
}

function ProjectsPage({ query, onQueryChange, onSelect, isAdmin }: { query: string; onQueryChange: (query: string) => void; onSelect: (title: string) => void; isAdmin: boolean }) {
  const [importOpen, setImportOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [importMessage, setImportMessage] = useState('');
  const visibleProjects = projects.filter((project) => `${project.title} ${project.summary} ${project.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  const updateQuery = (value: string) => {
    onQueryChange(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
  };
  const importProjects = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fileName) return;
    setImportOpen(false);
    setFileName('');
    setImportMessage('Archivo seleccionado para importar. El contenido no se procesó ni se envió al servidor.');
  };
  return (
    <main className="content-main">
      <div className="page-intro"><div><p className="eyebrow">IDEAS QUE TOMAN FORMA</p><h1>Proyectos</h1><p>Explora iniciativas y descubre en qué está trabajando la comunidad.</p></div><button className="primary-button" type="button" onClick={() => onSelect('Registrar un proyecto')}><Plus size={17} /> Registrar nuevo</button></div>
      <label className="search-field"><Search size={17} /><input type="search" value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Buscar proyecto..." /><kbd>/</kbd></label>
      {importMessage && <p className="saved-evidence" role="status">{importMessage}</p>}
      <div className="project-list">
        {visibleProjects.map((project) => (
          <article className="project-card" key={project.key}>
            <div className="project-card-top"><span className="project-key">{project.key}</span><span className="project-date">Registrado {project.date}</span></div>
            <button className="project-title" type="button" onClick={() => onSelect(project.title)}>{project.title}</button>
            <p>{project.summary}</p>
            <div className="tag-list">{project.tags.map((tag) => <span className="project-tag" key={tag}>{tag}</span>)}</div>
            <div className="project-people"><Users size={15} />{project.people.join(' · ')}</div>
          </article>
        ))}
        {visibleProjects.length === 0 && <p className="empty-state">No encontramos proyectos que coincidan con “{query}”.</p>}
      </div>
      {isAdmin && <div className="mt-4 flex justify-end"><button type="button" className="secondary-button" onClick={() => { setImportOpen(true); setImportMessage(''); }}>Importar proyectos</button></div>}
      {importOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setImportOpen(false); }}><section className="w-full max-w-lg rounded-md border-4 border-cyan-800 bg-cyan-900 text-white shadow-xl" role="dialog" aria-modal="true" aria-labelledby="import-projects-title"><header className="flex items-center gap-2 bg-cyan-800 p-3"><h2 id="import-projects-title" className="grow text-xl">Importar proyectos</h2><button type="button" className="rounded-md px-2 py-1 text-2xl hover:opacity-75" aria-label="Cerrar" onClick={() => setImportOpen(false)}><X size={20} /></button></header><form className="flex flex-col gap-3 p-4" onSubmit={importProjects}><p className="text-sm text-cyan-100">Sube los proyectos en CSV del formulario Bootcamp.</p><label className="grid gap-2 text-sm">Archivo CSV<input type="file" accept=".csv,text/csv" required onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')} /></label>{fileName && <p className="text-xs text-cyan-100">Seleccionado: {fileName}</p>}<div className="flex justify-end gap-2"><button type="button" className="rounded border border-cyan-600 px-4 py-2" onClick={() => setImportOpen(false)}>Cancelar</button><button type="submit" className="rounded bg-green-600 px-4 py-2 hover:bg-green-700">Importar proyectos</button></div></form></section></div>}
    </main>
  );
}

function DepartmentsPage({ onNavigate, onSelect }: { onNavigate: (page: Page, path?: string) => void; onSelect: (title: string) => void }) {
  return (
    <main className="max-w-4xl w-full mx-auto px-4 pb-8">
      <div className="mb-8"><button type="button" className="mt-4 mb-2 inline-flex items-center text-sm text-cyan-300 hover:text-cyan-200 transition" onClick={() => onNavigate('inicio')}>← Volver</button><h1 className="text-3xl font-bold text-white tracking-tight">Departamentos CuGDL</h1><p className="text-gray-400 mt-1">Explora departamentos y sus academias.</p></div>
      <div className="space-y-5">{departments.map((department) => <section className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5 shadow-lg hover:shadow-xl hover:border-gray-500 transition" key={department.id}>
        <button type="button" className="inline-block text-xl font-semibold text-cyan-300 hover:text-cyan-200 transition" onClick={() => onNavigate('academias', `/departamentos/${department.id}`)}>{department.title}</button>
        <div className="mt-4 flex flex-wrap gap-2">{department.academies.map((academy) => <button type="button" className="px-3 py-1.5 rounded-full bg-gray-800 text-gray-200 text-sm border border-gray-600 hover:bg-cyan-900/40 hover:border-cyan-500 hover:text-cyan-200 transition" key={academy} onClick={() => onSelect(academy)}>{academy}</button>)}</div>
      </section>)}</div>
    </main>
  );
}

function AcademiesPage({ departmentId, onNavigate, onSelect }: { departmentId?: number; onNavigate: (page: Page) => void; onSelect: (title: string) => void }) {
  const department = departments.find((item) => item.id === departmentId);
  const visibleAcademies = department ? academies.filter((item) => item.departmentId === department.id) : academies;
  return (
    <main className="max-w-4xl w-full mx-auto px-4 pb-8">
      <div className="mb-8">
        <button type="button" className="mt-4 mb-2 inline-flex items-center text-sm text-cyan-300 hover:text-cyan-200 transition" onClick={() => onNavigate(department ? 'departamentos' : 'inicio')}>← Volver</button>
        <h1 className="text-3xl font-bold text-white tracking-tight">{department?.title ?? 'Academias'}</h1>
        <p className="text-gray-400 mt-1">Explora las academias y materias del departamento.</p>
      </div>
      <div className="space-y-5">{visibleAcademies.map((academy) => <section className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5 shadow-lg hover:shadow-xl hover:border-gray-500 transition" key={academy.id}>
        <button type="button" className="inline-block text-xl font-semibold text-cyan-300 hover:text-cyan-200 transition" onClick={() => onSelect(academy.title)}>{academy.title}</button>
        <div className="mt-4 flex flex-wrap gap-2">{academy.subjects.map((subject) => <button type="button" className="px-3 py-1.5 rounded-full bg-gray-800 text-gray-200 text-sm border border-gray-600 hover:bg-cyan-900/40 hover:border-cyan-500 hover:text-cyan-200 transition" key={subject.id} onClick={() => onSelect(subject.title)}>{subject.title}</button>)}</div>
      </section>)}</div>
      {department && <button type="button" className="mt-8 gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-900/20 text-cyan-300 text-sm font-medium hover:bg-cyan-900/40 hover:border-cyan-400 hover:text-cyan-200 transition" onClick={() => onNavigate('academias')}>Ver todas las academias</button>}
    </main>
  );
}

function AcademyPage({ academyId, onNavigate, onSelect }: { academyId?: number; onNavigate: (page: Page, path?: string) => void; onSelect: (title: string) => void }) {
  const academy = academies.find((item) => item.id === academyId) ?? academies[0];
  return (
    <main className="max-w-4xl w-full mx-auto px-4 pb-8">
      <div className="mb-8"><button type="button" className="mt-4 mb-2 inline-flex items-center text-sm text-cyan-300 hover:text-cyan-200 transition" onClick={() => onNavigate('academias', `/departamentos/${academy.departmentId}`)}>← Volver</button><h1 className="text-3xl font-bold text-white tracking-tight">{academy.title}</h1><p className="text-gray-400 mt-1">Materias de esta academia</p></div>
      <div className="space-y-5">{academy.subjects.map((subject) => <CurriculumCard subject={subject} key={subject.id} onSelect={onSelect} />)}</div>
      <button type="button" className="mt-8 gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-900/20 text-cyan-300 text-sm font-medium hover:bg-cyan-900/40 hover:border-cyan-400 hover:text-cyan-200 transition" onClick={() => onNavigate('materias')}>Ver todas las materias</button>
    </main>
  );
}

function CurriculumCard({ subject, onSelect }: { subject: typeof curriculum[number]; onSelect: (title: string) => void }) {
  return <section className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5 shadow-lg hover:shadow-xl hover:border-gray-500 transition">
    <div className="flex items-start justify-between gap-4"><button type="button" className="inline-block text-xl font-semibold text-cyan-300 hover:text-cyan-200 transition" onClick={() => onSelect(subject.title)}>{subject.title}</button><span className="text-xs text-gray-400">Grado {subject.grade}</span></div>
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-300"><span><span className="text-gray-400">Clave:</span> <code>{subject.id}</code></span><span><span className="text-gray-400">Créditos:</span> {subject.credits}</span><span><span className="text-gray-400">Horas teoría:</span> {subject.theory}</span><span><span className="text-gray-400">Horas práctica:</span> {subject.practice}</span></div>
  </section>;
}

function SubjectsPage({ onSelect, onNavigate }: { onSelect: (title: string) => void; onNavigate: (page: Page) => void }) {
  return (
    <main className="max-w-4xl w-full mx-auto px-4 pb-8">
      <div className="mb-8"><button type="button" className="mt-4 mb-2 inline-flex items-center text-sm text-cyan-300 hover:text-cyan-200 transition" onClick={() => onNavigate('inicio')}>← Volver</button><h1 className="text-3xl font-bold text-white tracking-tight">Todas las materias</h1><p className="text-gray-400 mt-1">CuGDL</p></div>
      <div className="space-y-5">{curriculum.map((subject) => <CurriculumCard subject={subject} key={subject.id} onSelect={onSelect} />)}</div>
    </main>
  );
}

function ActivitiesPage({ query, onQueryChange, onSelect, onOpenActivity, onOpenEvidence, role }: { query: string; onQueryChange: (query: string) => void; onSelect: (title: string) => void; onOpenActivity: (activityId: number, mode: 'edit' | 'preview') => void; onOpenEvidence: (activityId: number, pendingOnly: boolean) => void; role: Role }) {
  const evidenceCounts = [4, 3, 5, 2];
  const filtered = activities.filter((activity) => activity.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <main className="content-main">
      <div className="page-intro"><div><p className="eyebrow">MATERIA · PROGRAMACIÓN</p><h1>Actividades</h1><p>Consulta las actividades, revisa sus instrucciones y registra tus entregas.</p></div>{role === 'docente' && <button className="primary-button" type="button" onClick={() => onSelect('Nueva actividad')}><Plus size={17} /> Nueva actividad</button>}</div>
      <div className="activity-summary"><div><span className="summary-icon"><Check size={17} /></span><span><strong>3 de 4</strong><small>actividades evaluadas</small></span></div><div className="summary-progress"><div><span>Progreso del curso</span><strong>75%</strong></div><span className="progress-track"><i /></span></div></div>
      <label className="search-field"><Search size={17} /><input type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Buscar actividad..." /><kbd>/</kbd></label>
      <div className="activity-list">{filtered.map((activity) => <article className="activity-row" key={activity.id}>
        <span className={activity.status === 'Evaluada' ? 'activity-status activity-status--done' : 'activity-status activity-status--pending'}>{activity.status === 'Evaluada' ? <Check size={15} /> : <Clock3 size={15} />}</span>
        <button className="activity-row-copy text-left" type="button" onClick={() => onOpenActivity(activity.id, activity.description.length > 400 ? 'preview' : 'edit')}><strong>{activity.title}</strong><small>Entrega · {activity.due}</small></button>
        <span className={activity.score ? 'activity-score' : 'activity-score activity-score--empty'}>{activity.score || 'Por entregar'}</span>
        {role !== 'alumno' && <div className="flex flex-col gap-1">
          <button type="button" className="rounded bg-slate-600 px-2 py-1 text-xs text-white hover:bg-slate-500" aria-label={`Ver ${evidenceCounts[activity.id - 1]} entregas de ${activity.title}`} onClick={() => onOpenEvidence(activity.id, false)}>{evidenceCounts[activity.id - 1]}</button>
          <button type="button" className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-500" aria-label={`Revisar pendientes de ${activity.title}`} onClick={() => onOpenEvidence(activity.id, true)}>{Math.max(0, evidenceCounts[activity.id - 1] - (activity.score ? 3 : 1))}/{evidenceCounts[activity.id - 1]}</button>
        </div>}
        <ChevronRight size={17} />
      </article>)}
      {filtered.length === 0 && <p className="empty-state">No encontramos actividades que coincidan con “{query}”.</p>}</div>
    </main>
  );
}

function EvidenceReviewPage({ groupId, onNavigate }: { groupId?: number; onNavigate: (page: Page, path?: string) => void }) {
  const activityId = Number(window.location.pathname.split('/').pop());
  const activity = activities.find((item) => item.id === activityId) ?? activities[0];
  const initialPendingOnly = ['true', '1'].includes(new URLSearchParams(window.location.search).get('pendientes') ?? '');
  const [onlyPending, setOnlyPending] = useState(initialPendingOnly);
  const [checkpoints, setCheckpoints] = useState([
    { id: 501, student: 'Ana López', submitted: '2026-03-20 11:34', evidence: 'Identifiqué el problema y propongo adaptar un aula con reservaciones digitales.', evidenceType: 'texto', score: 8, comment: 'Buen análisis del problema.' },
    { id: 502, student: 'Diego Ruiz', submitted: '2026-03-20 10:52', evidence: 'abstraccion-problema.pdf', evidenceType: 'archivo', score: 9, comment: 'La propuesta está bien estructurada.' },
    { id: 503, student: 'Sofía Martín', submitted: '2026-03-19 16:08', evidence: 'Las entidades principales son Usuario, Reserva y Espacio.', evidenceType: 'texto', score: 7, comment: 'Revisa las relaciones entre entidades.' },
    { id: 504, student: 'Luis Torres', submitted: '2026-03-19 13:15', evidence: 'diagrama-algoritmo.png', evidenceType: 'archivo', score: null as number | null, comment: '' },
  ]);
  const [drafts, setDrafts] = useState<Record<number, { score: string; comment: string }>>({});
  const [errorId, setErrorId] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const visibleCheckpoints = checkpoints.filter((checkpoint) => !onlyPending || checkpoint.score === null);
  const changeFilter = (pending: boolean) => {
    setOnlyPending(pending);
    const url = new URL(window.location.href);
    if (pending) url.searchParams.set('pendientes', 'true');
    else url.searchParams.delete('pendientes');
    window.history.replaceState(window.history.state, '', url);
  };
  const setDraft = (checkpointId: number, field: 'score' | 'comment', value: string) => {
    const checkpoint = checkpoints.find((item) => item.id === checkpointId);
    setDrafts((current) => ({ ...current, [checkpointId]: { score: current[checkpointId]?.score ?? (checkpoint?.score === null ? '' : String(checkpoint?.score)), comment: current[checkpointId]?.comment ?? checkpoint?.comment ?? '', [field]: value } }));
    setErrorId(null);
    setSavedId(null);
  };
  const saveReview = (checkpointId: number) => {
    const checkpoint = checkpoints.find((item) => item.id === checkpointId);
    const draft = drafts[checkpointId] ?? { score: checkpoint?.score === null ? '' : String(checkpoint?.score ?? ''), comment: checkpoint?.comment ?? '' };
    if (draft.score === '') {
      setErrorId(checkpointId);
      return;
    }
    setCheckpoints((current) => current.map((item) => item.id === checkpointId ? { ...item, score: Number(draft.score), comment: draft.comment } : item));
    setSavedId(checkpointId);
    setErrorId(null);
  };
  const clearReview = (checkpointId: number) => {
    setCheckpoints((current) => current.map((item) => item.id === checkpointId ? { ...item, score: null } : item));
    setDrafts((current) => ({ ...current, [checkpointId]: { score: '', comment: current[checkpointId]?.comment ?? checkpoints.find((item) => item.id === checkpointId)?.comment ?? '' } }));
    setSavedId(null);
  };
  return <main className="content-main">
    <button type="button" className="back-link" onClick={() => groupId ? onNavigate('grupoActividades', `/grupos/${groupId}/actividades`) : onNavigate('actividades')}><ArrowLeft size={16} /> Volver</button>
    <div className="page-intro"><div><p className="eyebrow">{groupId ? 'GRUPO · PROGRAMACIÓN' : 'REVISIÓN DE ACTIVIDAD'}</p><h1>{activity.title}</h1><p>Evidencias y revisiones de la actividad seleccionada.</p></div></div>
    <details className="detail-card"><summary className="cursor-pointer font-semibold">Instrucciones</summary><p className="mt-3 text-sm text-slate-300">{activity.description}</p></details>
    <p className="flex flex-wrap gap-4 text-sm text-gray-400">
      <span>Mostrando {visibleCheckpoints.length} {onlyPending ? 'checkpoints pendientes' : 'checkpoints'}.</span>
      {onlyPending ? <button type="button" className="hover:text-white" onClick={() => changeFilter(false)}>Ver todos.</button> : <button type="button" className="hover:text-white" onClick={() => changeFilter(true)}>Ver pendientes.</button>}
    </p>
    {onlyPending && savedId !== null && <p className="saved-evidence" role="status">Checkpoint #{savedId} evaluado localmente; ya no está pendiente.</p>}
    <section className="activity-summary"><div><span className="summary-icon"><Check size={17} /></span><span><strong>{checkpoints.length}</strong><small>entregas recibidas</small></span></div><div className="summary-progress"><div><span>Revisadas</span><strong>{checkpoints.filter((checkpoint) => checkpoint.score !== null).length}/{checkpoints.length}</strong></div><span className="progress-track"><i style={{ width: `${checkpoints.filter((checkpoint) => checkpoint.score !== null).length / checkpoints.length * 100}%` }} /></span></div></section>
    <div className="space-y-4">{visibleCheckpoints.map((checkpoint) => {
      const draft = drafts[checkpoint.id] ?? { score: checkpoint.score === null ? '' : String(checkpoint.score), comment: checkpoint.comment };
      return <article className="detail-card relative" key={checkpoint.id} id={String(checkpoint.id)}>
        <div className="flex flex-wrap justify-between gap-3"><div><h2>{checkpoint.student} {checkpoint.score === null && <span className="ml-2 text-sm text-yellow-300">Revisión pendiente</span>}</h2><p className="mt-1 text-xs text-slate-400">{groupId ? `Grupo ${groupId} · ` : ''}{checkpoint.submitted} · Actividad #{activity.id}</p></div><div className="text-right"><span className={checkpoint.score === null ? 'activity-score activity-score--empty' : 'activity-score'}>{checkpoint.score === null ? '0/10 puntos' : `${checkpoint.score}/10 puntos`}</span><p className="text-xs text-slate-400">Checkpoint #{checkpoint.id}</p></div></div>
        <div className="mt-3 rounded bg-gray-900 p-3 text-gray-300"><small className="text-gray-500">{checkpoint.submitted} · {checkpoint.evidenceType === 'archivo' ? 'Archivo adjunto' : 'Evidencia de texto'}</small><p className="mt-2 whitespace-pre-wrap">{checkpoint.evidence}</p></div>
        <p className="mt-3 text-xs text-gray-400">Asignado: 2026-03-15 · Entregado: {checkpoint.submitted}{checkpoint.score !== null && ' · Evaluado localmente'}</p>
        {checkpoint.score !== null && <button type="button" className="mt-2 text-xs text-rose-300 hover:underline" onClick={() => clearReview(checkpoint.id)}>Quitar evaluación</button>}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{ score: '0', label: 'Insuficiente' }, { score: '9', label: 'Deficiente' }, { score: '10', label: 'Adecuado' }, { score: '11', label: 'Sobresaliente' }].map((option) => <button type="button" className={`flex flex-col rounded p-2 text-white transition ${option.score === '10' ? 'bg-emerald-700 hover:bg-emerald-600' : 'bg-violet-700 hover:bg-violet-600'} ${draft.score === option.score ? 'ring-4 ring-emerald-400' : ''}`} aria-pressed={draft.score === option.score} key={option.score} onClick={() => setDraft(checkpoint.id, 'score', option.score)}><strong className="text-2xl">{option.score}</strong><span className="text-xs">{option.label}</span></button>)}</div>
        <label className="mt-3 grid gap-1 text-xs text-gray-400">Comentario<textarea className="w-full resize-y rounded border border-slate-600 bg-slate-700 p-2 text-sm text-white" maxLength={3000} rows={2} placeholder="Comentario..." value={draft.comment} onChange={(event) => setDraft(checkpoint.id, 'comment', event.target.value)} /></label>
        <button type="button" className="primary-button mt-3" onClick={() => saveReview(checkpoint.id)}>Guardar revisión</button>
        {errorId === checkpoint.id && <p className="mt-2 text-sm text-rose-300" role="alert">Selecciona un puntaje antes de guardar.</p>}
        {savedId === checkpoint.id && <p className="saved-evidence mt-2" role="status">Evaluación preparada localmente; no fue enviada al servidor.</p>}
      </article>;
    })}</div>
  </main>;
}

function LearningLanesPage({ query, onQueryChange, onSelect, isAdmin }: { query: string; onQueryChange: (query: string) => void; onSelect: (title: string) => void; isAdmin: boolean }) {
  const lanes = [
    { title: 'Pensamiento computacional', items: activities.slice(0, 2) },
    { title: 'Modelado y datos', items: activities.slice(2, 3) },
  ];
  const [laneActivityIds, setLaneActivityIds] = useState<Record<string, number[]>>({
    'Pensamiento computacional': [1, 2],
    'Modelado y datos': [3],
  });
  const [selectedActivityId, setSelectedActivityId] = useState<number | null>(null);
  const [assignmentLane, setAssignmentLane] = useState(lanes[0].title);
  const [saved, setSaved] = useState('');
  const assignedActivityIds = new Set(Object.values(laneActivityIds).flat());
  const unassignedActivities = activities.filter((activity) => !assignedActivityIds.has(activity.id)
    && activity.title.toLowerCase().includes(query.toLowerCase()));
  const selectedActivity = activities.find((activity) => activity.id === selectedActivityId);

  return <main className="w-full px-4 py-8">
    <div className="mb-8"><h1 className="text-2xl font-semibold text-white">Carriles</h1><p className="mt-1 text-sm text-slate-400">Vista general de las actividades agrupadas por nodo de aprendizaje.</p></div>
    <label className="search-field mb-8"><Search size={17} /><input type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Buscar actividad..." /><kbd>/</kbd></label>
    {!isAdmin ? <div className="mt-6 space-y-3">
      {lanes.map((lane) => <details className="rounded-xl border border-slate-700 bg-slate-800/70" key={lane.title} open>
        <summary className="cursor-pointer list-none px-4 py-3 text-lg font-semibold text-cyan-300">{lane.title}</summary>
        <div className="border-t border-slate-700 px-4 py-3">
          <ol className="list-decimal space-y-3 pl-5 text-sm text-slate-100">
            {laneActivityIds[lane.title].map((activityId) => activities.find((activity) => activity.id === activityId))
              .filter((activity): activity is (typeof activities)[number] => activity !== undefined && activity.title.toLowerCase().includes(query.toLowerCase()))
              .map((activity) => <li key={activity.id}><button type="button" className="text-left text-lg hover:text-cyan-300" onClick={() => onSelect(activity.title)}>{activity.title}</button></li>)}
          </ol>
          {laneActivityIds[lane.title].length === 0 && <p className="text-sm text-slate-400">Sin actividades.</p>}
        </div>
      </details>)}
      <details className="rounded-xl border border-slate-700 bg-slate-800/70" open>
        <summary className="cursor-pointer list-none px-4 py-3 text-lg font-semibold text-cyan-300">Actividades sin ruta</summary>
        <div className="border-t border-slate-700 px-4 py-3">
          {unassignedActivities.length > 0
            ? <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-100">{unassignedActivities.map((activity) => <li key={activity.id}><button type="button" className="text-left hover:text-cyan-300" onClick={() => onSelect(activity.title)}>{activity.title}</button></li>)}</ol>
            : <p className="text-sm text-slate-400">Sin actividades.</p>}
        </div>
      </details>
    </div> : <>
      <div className="space-y-8">{lanes.map((lane) => {
        const laneActivities = laneActivityIds[lane.title]
          .map((activityId) => activities.find((activity) => activity.id === activityId))
          .filter((activity): activity is (typeof activities)[number] => activity !== undefined && activity.title.toLowerCase().includes(query.toLowerCase()));
        return <section className="pb-6 border-b border-slate-800" key={lane.title}>
          <div className="relative flex flex-col gap-4 md:flex-row md:items-center">
            <h2 className="md:w-48 shrink-0 text-lg font-semibold text-cyan-300 md:text-right">{lane.title}</h2>
            <div className="relative flex-1 min-w-0 overflow-x-auto pb-2">
              {laneActivities.length > 0 ? <div className="relative flex w-max min-w-full gap-3 items-end min-h-24 pr-2">
                {laneActivities.map((activity) => <div className="group relative min-w-36 max-w-44 rounded-xl border border-cyan-500/40 bg-slate-800 px-3 py-2 shadow-md shadow-cyan-950/20" key={activity.id}>
                  <span className="absolute -top-2 left-4 h-3 w-3 rounded-full border-2 border-slate-900 bg-cyan-400" />
                  <button type="button" className="text-left text-sm font-medium leading-snug text-white" onClick={() => onSelect(activity.title)}>{activity.title}</button>
                  <button type="button" className="absolute -right-2 -top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-rose-500/50 bg-slate-900 text-rose-300 hover:bg-rose-500/15" aria-label={`Eliminar ${activity.title} del carril`} onClick={() => {
                    setLaneActivityIds((current) => ({ ...current, [lane.title]: current[lane.title].filter((id) => id !== activity.id) }));
                    setSaved('Actividad retirada del carril localmente.');
                  }}><X size={14} /></button>
                </div>)}
              </div> : <div className="flex min-h-20 items-center justify-center rounded-xl border border-dashed border-slate-600 bg-slate-900/50 text-sm text-slate-400">Sin actividades vinculadas</div>}
            </div>
          </div>
        </section>;
      })}</div>
      <section className="mx-auto mt-10 w-full max-w-3xl">
        <h2 className="mb-4 text-xl font-semibold text-white">Actividades sin ruta</h2>
        {unassignedActivities.length > 0 ? unassignedActivities.map((activity) => <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-800/80 p-3" key={activity.id}>
          <button type="button" className="text-left text-sm text-slate-100 hover:text-cyan-300" onClick={() => onSelect(activity.title)}>{activity.title}</button>
          <button type="button" className="rounded-lg bg-cyan-600 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-500" onClick={() => { setSelectedActivityId(activity.id); setSaved(''); }}>Agregar a ruta</button>
        </div>) : <div className="rounded-xl border border-dashed border-slate-600 bg-slate-800/60 p-6 text-sm text-slate-400">No hay actividades pendientes por agregar a un carril.</div>}
        {selectedActivity && <form className="mt-4 space-y-3 rounded-xl border border-slate-700 bg-slate-800/80 p-4" onSubmit={(event) => {
          event.preventDefault();
          setLaneActivityIds((current) => ({ ...current, [assignmentLane]: [...current[assignmentLane], selectedActivity.id] }));
          setSelectedActivityId(null);
          setSaved('Actividad vinculada localmente. No se envió al servidor.');
        }}>
          <h3 className="text-lg font-semibold text-white">Vincular actividad a un nodo</h3>
          <p className="text-sm text-slate-300">{selectedActivity.title}</p>
          <label className="grid gap-1 text-sm text-slate-200">Nodo de aprendizaje
            <select className="rounded border border-slate-600 bg-slate-700 px-3 py-2 text-slate-100" value={assignmentLane} onChange={(event) => setAssignmentLane(event.target.value)}>
              {lanes.map((lane) => <option value={lane.title} key={lane.title}>{lane.title}</option>)}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700" onClick={() => setSelectedActivityId(null)}>Cancelar</button>
            <button type="submit" className="rounded-lg bg-cyan-600 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-500">Vincular</button>
          </div>
        </form>}
        {saved && <p className="mt-3 text-sm text-emerald-300" role="status">{saved}</p>}
      </section>
    </>}
  </main>;
}

function GroupsPage({ onSelect, onNavigate }: { onSelect: (title: string) => void; onNavigate: (page: Page, path?: string) => void }) {
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '');
  const [calendar, setCalendar] = useState(() => new URLSearchParams(window.location.search).get('calendario') ?? '2026 A');
  const [createOpen, setCreateOpen] = useState(false);
  const [createdGroup, setCreatedGroup] = useState('');
  const groups = classes.map((course, index) => ({
    course,
    id: index + 1,
    calendar: '2026 A',
    students: index === 0 ? 'Ana López Diego Ruiz' : 'Sofía Martín Luis Torres',
  }));
  const calendars = [...new Set(groups.map((group) => group.calendar))];
  const visibleGroups = groups.filter((group) => group.calendar === calendar
    && `${group.course.title} ${group.course.group} ${group.students}`.toLowerCase().includes(query.toLowerCase()));
  const updateFilter = (key: 'q' | 'calendario', value: string) => {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(window.history.state, '', url);
  };
  const createGroup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const days = form.getAll('dias').join(', ');
    setCreatedGroup(`${form.get('materia')} · ${form.get('programa')} · ${days || 'Sin días'} · ${form.get('horario')}`);
    setCreateOpen(false);
  };
  return (
    <main className="content-main">
      <div className="page-intro"><div><p className="eyebrow">ESPACIOS DE TRABAJO</p><h1>Mis grupos</h1><p>Administra grupos, estudiantes y actividades del curso.</p></div><button className="primary-button" type="button" onClick={() => setCreateOpen(true)}><Plus size={17} /> Nuevo Grupo</button></div>
      <label className="mx-auto mb-4 flex max-w-3xl items-center gap-2 rounded-md border border-slate-600 bg-slate-800 px-3 text-slate-400"><Search size={16} /><input className="w-full bg-transparent px-2 py-2 text-slate-100 outline-none" type="search" value={query} placeholder="Buscar personas..." onChange={(event) => { setQuery(event.target.value); updateFilter('q', event.target.value); }} /></label>
      <nav className="mx-auto mb-4 flex max-w-3xl gap-2" aria-label="Calendarios">{calendars.map((item) => <button className={`rounded-md px-4 py-2 transition-colors ${calendar === item ? 'bg-cyan-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`} type="button" aria-pressed={calendar === item} key={item} onClick={() => { setCalendar(item); updateFilter('calendario', item); }}>{item}</button>)}</nav>
      {createdGroup && <p className="saved-evidence" role="status">Grupo preparado localmente: {createdGroup}. No se envió al servidor.</p>}
      {visibleGroups.length > 0
        ? <div className="group-grid">{visibleGroups.map(({ course, id, calendar: groupCalendar }) => <article className="group-card" key={course.title}>
          <div className="group-card-top"><span className="group-icon">{course.emoji}</span><span className="group-calendar">{groupCalendar}</span></div><h2>{course.title}</h2><p>{course.group}</p>
          <div className="group-meta"><span><Users size={14} /> {id === 1 ? 24 : 18} estudiantes</span><span><Clock3 size={14} /> {course.schedule}</span></div>
          <div className="group-actions"><button type="button" onClick={() => onSelect(course.title)}>Alumnos</button><button type="button" onClick={() => onNavigate('grupoActividades', `/grupos/${id}/actividades`)}>Actividades</button><button type="button" onClick={() => onNavigate('grupoCalificaciones', `/grupos/${id}/checkpoints`)}>Calificaciones</button></div>
        </article>)}</div>
        : <p className="rounded-lg border border-dashed border-slate-600 p-6 text-center text-sm text-slate-400">No hay grupos para esta búsqueda y calendario.</p>}
      {createOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}><section className="w-full max-w-lg rounded-md border-4 border-slate-900 bg-slate-800 text-white shadow-xl" role="dialog" aria-modal="true" aria-labelledby="create-group-title"><header className="flex items-center gap-2 bg-slate-900 p-3"><h2 id="create-group-title" className="grow text-xl">Nuevo grupo</h2><button type="button" className="rounded-md px-2 py-1 text-2xl hover:opacity-75" aria-label="Cerrar" onClick={() => setCreateOpen(false)}><X size={20} /></button></header><form className="flex flex-col gap-3 p-4" onSubmit={createGroup}>
        <label className="grid gap-1 text-sm font-medium">Materia<select name="materia" required defaultValue=""><option value="" disabled>Seleccione...</option>{curriculum.map((subject) => <option key={subject.id}>{subject.title}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-medium">Programa académico<select name="programa" required defaultValue=""><option value="" disabled>Seleccione...</option>{['Computación', 'Diseño', 'Innovación Educativa'].map((program) => <option key={program}>{program}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-medium">Horario<select name="horario" required defaultValue=""><option value="" disabled>Seleccione...</option>{['7am', '9am', '11am', '1pm', '3pm', '5pm', '7pm'].map((hour) => <option key={hour}>{hour}</option>)}</select></label>
        <fieldset><legend className="mb-1 text-sm font-medium">Días</legend><div className="flex flex-wrap justify-around gap-3 rounded bg-slate-700 p-2">{['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => <label className="flex cursor-pointer items-center gap-2" key={day}><input type="checkbox" name="dias" value={day} /><span>{day}</span></label>)}</div></fieldset>
        <div className="mt-3 flex gap-2"><button className="rounded bg-gray-700 px-4 py-2 hover:bg-gray-600" type="button" onClick={() => setCreateOpen(false)}>Cancelar</button><button className="grow rounded bg-blue-600 px-4 py-2 hover:bg-blue-700" type="submit">Aceptar</button></div>
      </form></section></div>}
    </main>
  );
}

function GroupHeader({ groupId, active, onNavigate }: { groupId: number; active: 'alumnos' | 'actividades' | 'proyectos' | 'calificaciones' | 'editar'; onNavigate: (page: Page, path?: string) => void }) {
  const course = classes[groupId - 1] ?? classes[0];
  const tabs: { label: string; key: typeof active; page: Page; suffix: string }[] = [
    { label: 'Alumnos', key: 'alumnos', page: 'detalle', suffix: '' },
    { label: 'Actividades', key: 'actividades', page: 'grupoActividades', suffix: '/actividades' },
    { label: 'Proyectos', key: 'proyectos', page: 'grupoProyectos', suffix: '/proyectos' },
    { label: 'Calificaciones', key: 'calificaciones', page: 'grupoCalificaciones', suffix: '/checkpoints' },
    { label: 'Editar', key: 'editar', page: 'grupoEditar', suffix: '/editar' },
  ];
  return <header className="p-4 bg-gray-800 shadow-md">
    <h1 className="text-2xl font-bold">{course.title} - {course.group}</h1>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-300 mt-2"><span><span className="text-gray-400">Generación:</span> 2026</span><span><span className="text-gray-400">Semestre:</span> 1</span><span><span className="text-gray-400">Turno:</span> Vespertino</span><span><span className="text-gray-400">NRC:</span> 12345</span><span><span className="text-gray-400">Calendario:</span> 2026 A</span><span><span className="text-gray-400">Horario:</span> {course.schedule}</span></div>
    <nav className="mt-4 flex flex-wrap gap-2" aria-label="Secciones del grupo">{tabs.map((tab) => <button type="button" className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${tab.key === active ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-200 hover:bg-slate-600'}`} key={tab.key} onClick={() => onNavigate(tab.page, `/grupos/${groupId}${tab.suffix}`)}>{tab.label}</button>)}</nav>
  </header>;
}

function GroupActivitiesPage({ groupId, onNavigate, onSelect }: { groupId: number; onNavigate: (page: Page, path?: string) => void; onSelect: (title: string) => void }) {
  const course = classes[groupId - 1] ?? classes[0];
  const [assignedActivityIds, setAssignedActivityIds] = useState<number[]>([1, 2, 3]);
  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [saved, setSaved] = useState('');
  const assignedActivities = activities.filter((activity) => assignedActivityIds.includes(activity.id));
  const availableActivities = activities.filter((activity) => !assignedActivityIds.includes(activity.id));
  return <><GroupHeader groupId={groupId} active="actividades" onNavigate={onNavigate} />
    <main className="max-w-3xl w-full mx-auto p-4 relative">
      {assignedActivities.map((activity, index) => <article className="bg-gray-800 rounded-lg p-4 mb-4" key={activity.id}>
        <div className="flex justify-between flex-wrap gap-2"><button type="button" className="text-lg text-left" onClick={() => onNavigate('actividad', `/actividades/editar/${activity.id}`)}><span className="text-base text-purple-400 p-1 border border-purple-400 rounded-md mr-1">{index + 1}</span>{activity.title}</button><span className="text-xs px-2 py-1 rounded bg-slate-600 text-white">{index + 5} asignados</span></div>
        <details className="mt-2"><summary className="text-gray-400 cursor-pointer">Instrucciones</summary><p className="mt-2">{activity.description}</p></details>
      </article>)}
      {assignedActivities.length === 0 && <p className="mb-4 rounded-lg border border-dashed border-slate-600 p-4 text-sm text-slate-400">No hay actividades asignadas a este grupo.</p>}
      <section className="bg-gray-800 rounded-lg p-4"><div className="mb-3 flex"><h2 className="text-md font-medium text-white grow">Asignar actividad a {course.group}</h2><button type="button" className="text-cyan-400 hover:text-cyan-300 text-sm font-medium" onClick={() => onSelect('Nueva actividad')}>Nueva actividad</button></div><form className="space-y-3" onSubmit={(event) => {
        event.preventDefault();
        const activityId = Number(selectedActivityId);
        if (!activityId || assignedActivityIds.includes(activityId)) return;
        setAssignedActivityIds((current) => [...current, activityId]);
        setSelectedActivityId('');
        setSaved('Actividad asignada localmente. No se envió al servidor.');
      }}><label className="grid gap-1 text-sm font-medium">Actividad *<select className="w-full px-3 py-2 bg-slate-700 text-gray-100 rounded border border-gray-600" required value={selectedActivityId} onChange={(event) => setSelectedActivityId(event.target.value)}><option value="" disabled>Seleccione una actividad...</option>{availableActivities.map((activity) => <option value={activity.id} key={activity.id}>{activity.title}</option>)}</select></label><div className="text-right"><button className="px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={availableActivities.length === 0}>Asignar</button></div></form>{saved && <p className="saved-evidence mt-3" role="status">{saved}</p>}</section>
    </main>
  </>;
}

function GroupProjectsPage({ groupId, onNavigate }: { groupId: number; onNavigate: (page: Page, path?: string) => void }) {
  return <><GroupHeader groupId={groupId} active="proyectos" onNavigate={onNavigate} /><main className="max-w-3xl w-full mx-auto p-4 space-y-4">
    {projects.map((project, index) => <article className="bg-gray-800 rounded-lg p-4" key={project.key}><button type="button" className="text-left text-lg font-semibold text-cyan-300 hover:text-cyan-200" onClick={() => onNavigate('grupoProyecto', `/grupos/${groupId}/proyectos/${index + 1}`)}>{project.title}</button><p className="mt-2 text-gray-300">{project.summary}</p><div className="mt-3 flex flex-wrap gap-2">{project.tags.map((tag) => <span className="bg-cyan-900 text-cyan-200 text-xs px-2 py-1 rounded" key={tag}>{tag}</span>)}</div></article>)}
  </main></>;
}

function GroupProjectDetailPage({ groupId, projectId, onNavigate }: { groupId: number; projectId: number; onNavigate: (page: Page, path?: string) => void }) {
  const project = projects[projectId - 1] ?? projects[0];
  const [assignedActivityIds, setAssignedActivityIds] = useState<number[]>([1, 2]);
  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [saved, setSaved] = useState('');
  const assignedActivities = activities.filter((activity) => assignedActivityIds.includes(activity.id));
  const availableActivities = activities.filter((activity) => !assignedActivityIds.includes(activity.id));
  return <><GroupHeader groupId={groupId} active="proyectos" onNavigate={onNavigate} /><main className="mx-auto mt-4 w-full max-w-3xl space-y-4 p-4">
    <section className="relative rounded-lg bg-gray-800 p-6 text-gray-100 shadow-lg">
      <h2 className="mb-2 text-2xl font-bold">{project.key} <span className="text-slate-400">·</span> {project.title}</h2>
      <p className="mb-2 line-clamp-4 text-gray-300">{project.summary}</p>
      <div className="mb-2 flex flex-wrap gap-2">{project.tags.map((tag) => <span className="rounded bg-cyan-900 px-2 py-1 text-xs text-cyan-200" key={tag}>{tag}</span>)}</div>
      <div className="mt-3 flex flex-wrap gap-2">{project.people.map((person, index) => <a className="rounded bg-gray-700 px-2 py-1 text-xs text-gray-200 hover:text-cyan-200" href={`/grupos/${groupId}/personas/${index + 1}`} key={person}><Users size={12} className="mr-1 inline" />{person}</a>)}</div>
      <p className="absolute bottom-3 right-4 text-xs text-gray-400">Registrado: {project.date}</p>
    </section>
    <section>
      <h2 className="mb-4 text-lg font-bold text-gray-300">Checkpoints (actividades)</h2>
      <div className="space-y-4">{assignedActivities.map((activity, index) => <article className="rounded-lg bg-gray-800 p-4" key={activity.id}><div className="flex flex-wrap items-center justify-between gap-2"><button type="button" className="text-left text-lg text-cyan-200 hover:underline" onClick={() => onNavigate('actividad', `/actividades/${activity.id}`)}><span className="mr-1 rounded-md border border-purple-400 p-1 text-base text-purple-400">{index + 1}</span>{activity.title}</button><button type="button" className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-500" onClick={() => onNavigate('evidencias', `/grupos/${groupId}/evidencias/${activity.id}`)}>Entregas</button></div><details className="mt-2"><summary className="cursor-pointer text-gray-400">Instrucciones</summary><p className="mt-2 text-sm text-gray-300">{activity.description}</p></details></article>)}
      {assignedActivities.length === 0 && <p className="rounded-lg border border-dashed border-slate-600 p-4 text-sm text-slate-400">Todavía no hay actividades asignadas a este proyecto.</p>}</div>
    </section>
    <section className="rounded-lg bg-gray-800 p-4"><div className="mb-3 flex flex-wrap items-center gap-2"><h2 className="grow text-md font-medium text-white">Asignar actividad</h2><button type="button" className="text-sm font-medium text-cyan-400 hover:text-cyan-300" onClick={() => onNavigate('actividad', '/actividades/nueva')}>Nueva actividad</button></div><form className="space-y-3" onSubmit={(event) => { event.preventDefault(); const activityId = Number(selectedActivityId); if (!activityId) return; setAssignedActivityIds((current) => [...current, activityId]); setSelectedActivityId(''); setSaved('Actividad asignada localmente.'); }}><label className="grid gap-1 text-sm font-medium">Actividad *<select className="w-full rounded border border-gray-600 bg-slate-700 px-3 py-2 text-gray-100" value={selectedActivityId} onChange={(event) => setSelectedActivityId(event.target.value)} required><option value="" disabled>Seleccione una actividad...</option>{availableActivities.map((activity) => <option value={activity.id} key={activity.id}>{activity.title}</option>)}</select></label><div className="text-right"><button className="rounded-md bg-cyan-600 px-4 py-2 text-white transition-colors hover:bg-cyan-700" type="submit" disabled={availableActivities.length === 0}>Asignar</button></div></form>{saved && <p className="saved-evidence mt-3" role="status">{saved} No se envió al servidor.</p>}</section>
    <section className="rounded-lg bg-gray-800 p-4"><h2 className="mb-3 text-lg font-bold text-gray-300">Participantes</h2><ul className="space-y-2">{project.people.map((person) => <li className="flex flex-wrap justify-between gap-2 rounded bg-slate-700 px-4 py-3 text-white" key={person}><span>{person}<small className="block text-sm opacity-50">{person.toLowerCase().replace(' ', '.')}@alumnos.udg.mx</small></span><span className="text-right text-sm text-gray-400">Colaborador<br /><small>Participa en este grupo</small></span></li>)}</ul><p className="mt-3 text-center text-sm text-gray-400">La administración de participantes está disponible en el detalle del proyecto.</p></section>
    <section className="rounded-lg bg-gray-800 p-4"><h2 className="mb-3 text-lg font-bold text-gray-100">Valoraciones</h2><p className="mb-4 text-sm text-slate-400">Bootcamp 26A · Aún no hay valoraciones registradas para este proyecto.</p><div className="grid gap-3 sm:grid-cols-2">{['Innovación', 'Impacto'].map((rubric) => <article className="rounded-lg border border-slate-700 bg-slate-900/40 p-4" key={rubric}><h3 className="font-semibold">{rubric}</h3><p className="mt-2 text-sm text-slate-400">Sin evaluaciones</p><div className="mt-3 h-2 rounded bg-slate-700" /></article>)}</div><h3 className="mt-5 font-semibold">Comentarios</h3><p className="mt-1 text-sm text-slate-400">No hay comentarios para mostrar.</p></section>
  </main></>;
}

function GroupGradesPage({ groupId, onNavigate }: { groupId: number; onNavigate: (page: Page, path?: string) => void }) {
  const roster = ['Ana López', 'Diego Ruiz', 'Sofía Martín', 'Luis Torres'];
  return <><GroupHeader groupId={groupId} active="calificaciones" onNavigate={onNavigate} /><main className="p-4 grow"><h2 className="text-xl font-semibold mb-4">Lista de alumnos contra actividades</h2><div className="w-full overflow-x-auto bg-gray-800 rounded-lg p-4"><table className="w-full border-collapse border border-gray-700 text-center"><thead><tr className="bg-gray-800">{['Alumno', 'Total', 'Esti', ...activities.slice(0, 3).map((activity) => activity.title)].map((heading) => <th className="border border-gray-700 px-4 py-2 text-xs text-gray-300" key={heading}>{heading}</th>)}</tr></thead><tbody>{roster.map((student, studentIndex) => <tr key={student} className="hover:bg-slate-900"><td className="border border-gray-700 px-4 py-2 whitespace-nowrap"><button type="button" className="text-cyan-300 hover:underline" onClick={() => onNavigate('grupoPersona', `/grupos/${groupId}/personas/${studentIndex + 1}`)}>{student}</button><span className="text-sm block opacity-50">2026{studentIndex + 1}</span></td><td className="border border-gray-700 px-4 py-2"><button type="button" className="text-cyan-300 hover:underline" onClick={() => onNavigate('grupoPersona', `/grupos/${groupId}/personas/${studentIndex + 1}`)}>{[24, 21, 18, 12][studentIndex]}</button></td><td className="border border-gray-700 px-4 py-2 opacity-70">{[28, 25, 20, 15][studentIndex]}</td>{activities.slice(0, 3).map((activity, activityIndex) => <td className="border border-gray-700 px-4 py-2" key={activity.id}>{activityIndex < studentIndex + 1 ? <button type="button" className="text-cyan-300 hover:underline" onClick={() => onNavigate('grupoPersona', `/grupos/${groupId}/personas/${studentIndex + 1}`)}>{[8, 9, 7][activityIndex]}</button> : <span className="text-purple-400 text-sm">Revisar</span>}</td>)}</tr>)}</tbody></table></div></main></>;
}

function GroupEditPage({ groupId, onNavigate }: { groupId: number; onNavigate: (page: Page, path?: string) => void }) {
  const course = classes[groupId - 1] ?? classes[0];
  const [group, setGroup] = useState({
    label: course.group.split(' · ')[0],
    subject: course.title,
    program: 'Computación',
    schedule: course.schedule,
    nrc: '12345',
    calendar: '2026 A',
    generation: '26A',
    semester: '1',
    shift: course.group.split(' · ')[1] ?? 'Vespertino',
  });
  const [saved, setSaved] = useState(false);
  const updateGroup = (field: keyof typeof group, value: string) => {
    setGroup((current) => ({ ...current, [field]: value }));
    setSaved(true);
  };
  return <><GroupHeader groupId={groupId} active="editar" onNavigate={onNavigate} /><main className="p-4 mx-auto max-w-3xl w-full"><section className="bg-gray-800 rounded-lg p-5 space-y-4 text-white"><h2 className="text-xl font-semibold">Editar grupo</h2>
    <label className="grid gap-1 text-sm font-medium">Nombre del grupo (etiqueta) *<input className="p-2 rounded bg-slate-700 text-white" type="text" value={group.label} onChange={(event) => updateGroup('label', event.target.value)} /></label>
    <label className="grid gap-1 text-sm font-medium">Materia<select className="p-2 rounded bg-slate-700 text-white" value={group.subject} onChange={(event) => updateGroup('subject', event.target.value)}>{curriculum.map((subject) => <option key={subject.id}>{subject.title}</option>)}</select></label>
    <label className="grid gap-1 text-sm font-medium">Programa académico<select className="p-2 rounded bg-slate-700 text-white" value={group.program} onChange={(event) => updateGroup('program', event.target.value)}>{['Computación', 'Diseño', 'Innovación Educativa'].map((program) => <option key={program}>{program}</option>)}</select></label>
    <label className="grid gap-1 text-sm font-medium">Horario<input className="p-2 rounded bg-slate-700 text-white" type="text" placeholder="Lun:7am, Mié:7am" value={group.schedule} onChange={(event) => updateGroup('schedule', event.target.value)} /></label>
    <label className="grid gap-1 text-sm font-medium">NRC<input className="p-2 rounded bg-slate-700 text-white" type="text" placeholder="Consultar SIIAU" value={group.nrc} onChange={(event) => updateGroup('nrc', event.target.value)} /></label>
    <label className="grid gap-1 text-sm font-medium">Calendario<input className="p-2 rounded bg-slate-700 text-white" type="text" placeholder="Ej. 26B" value={group.calendar} onChange={(event) => updateGroup('calendar', event.target.value)} /></label>
    <label className="grid gap-1 text-sm font-medium">Generación<input className="p-2 rounded bg-slate-700 text-white" type="text" maxLength={3} minLength={3} placeholder="Ej. 24B" value={group.generation} onChange={(event) => updateGroup('generation', event.target.value)} /></label>
    <label className="grid gap-1 text-sm font-medium">Semestre<input className="p-2 rounded bg-slate-700 text-white" type="number" max={8} min={1} value={group.semester} onChange={(event) => updateGroup('semester', event.target.value)} /></label>
    <label className="grid gap-1 text-sm font-medium">Turno<select className="p-2 rounded bg-slate-700 text-white" value={group.shift} onChange={(event) => updateGroup('shift', event.target.value)}>{['Matutino', 'Vespertino'].map((shift) => <option key={shift}>{shift}</option>)}</select></label>
    <p className="text-sm text-gray-400">Se guarda automáticamente en esta demostración local; no se envía al servidor.</p>
    {saved && <p className="saved-evidence" role="status">Cambios guardados en esta demostración local.</p>}
  </section></main></>;
}

function ActivityDetail({ title, role, onBack, onEdit, onOpenEvidence }: { title: string; role: Role; onBack: () => void; onEdit: () => void; onOpenEvidence: () => void }) {
  const activity = activities.find((item) => item.title === title) ?? activities[0];
  const [saved, setSaved] = useState(false);
  const isNewActivity = title === 'Nueva actividad';
  const isEditingActivity = window.location.pathname.startsWith('/actividades/editar/');
  const isPreviewActivity = !isNewActivity && !isEditingActivity
    && (window.location.pathname.startsWith('/actividades/ver/') || role !== 'alumno');
  const [editedTitle, setEditedTitle] = useState(isNewActivity ? '' : activity.title);
  const [editedContent, setEditedContent] = useState(isNewActivity ? '' : activity.description);
  const [editorMessage, setEditorMessage] = useState('');
  const [previewing, setPreviewing] = useState(false);
  const [nodeQuery, setNodeQuery] = useState('');
  const [linkedNodes, setLinkedNodes] = useState(['Pensamiento computacional', 'Diseño de algoritmos']);
  const [prerequisiteQuery, setPrerequisiteQuery] = useState('');
  const [prerequisites, setPrerequisites] = useState<number[]>([]);
  const [imageFileName, setImageFileName] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const learningNodes = ['Pensamiento computacional', 'Abstracción', 'Diseño de algoritmos', 'Modelado de datos'];
  const availableNodes = learningNodes.filter((node) => !linkedNodes.includes(node) && node.toLowerCase().includes(nodeQuery.trim().toLowerCase()));
  const availablePrerequisites = activities.filter((item) => item.id !== activity.id
    && !prerequisites.includes(item.id)
    && item.title.toLowerCase().includes(prerequisiteQuery.trim().toLowerCase()));

  useEffect(() => {
    if (!imagePreview.startsWith('blob:')) return undefined;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  if (isNewActivity || isEditingActivity) {
    if (previewing) {
      return <main className="p-4 mx-auto max-w-5xl w-full">
        <button type="button" className="back-link mb-4" onClick={() => setPreviewing(false)}><ArrowLeft size={16} /> Volver al editor</button>
        <h1 className="mb-4 text-2xl font-semibold text-white">{editedTitle || 'Nueva actividad'}</h1>
        <article className="rounded-lg bg-gray-800 p-4"><div className="markdown-body whitespace-pre-wrap">{editedContent || 'Sin instrucciones todavía.'}</div></article>
      </main>;
    }
    return <main className="p-4 mx-auto max-w-3xl w-full">
      <button type="button" className="back-link mb-4" onClick={onBack}><ArrowLeft size={16} /> Volver a actividades</button>
      <section className="bg-gray-800 rounded-lg p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h1 className="text-xl font-medium text-white">{isNewActivity ? 'Nueva actividad' : 'Editar actividad'}</h1>{isEditingActivity && <button type="button" className="secondary-button" onClick={() => setPreviewing(true)}>Preview</button>}</div>
        <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); setEditorMessage(`${isNewActivity ? 'Actividad creada' : 'Cambios guardados'} localmente. No se envió información al servidor.`); }}>
          <input className="w-full px-3 py-2 bg-gray-700 text-gray-100 rounded border border-gray-600 focus:border-cyan-400 outline-none" type="text" name="titulo" placeholder="Título..." value={editedTitle} onChange={(event) => { setEditedTitle(event.target.value); setEditorMessage(''); }} required />
          <textarea className="w-full px-3 py-2 bg-gray-700 text-gray-100 rounded border border-gray-600 focus:border-cyan-400 outline-none resize-y" name="contenido" placeholder="Contenido (markdown)..." rows={20} value={editedContent} onChange={(event) => { setEditedContent(event.target.value); setEditorMessage(''); }} />
          {isEditingActivity && <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="secondary-button" onClick={() => { setImageDialogOpen(true); setImageFileName(''); setImagePreview(''); }}>Imagen</button>
            <button type="button" className="secondary-button text-rose-300" onClick={() => setDeleteDialogOpen(true)}>Eliminar</button>
          </div>}
          <div className="text-right"><button className="px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors" type="submit">{isNewActivity ? 'Agregar actividad' : 'Guardar cambios'}</button></div>
          {editorMessage && <p className="saved-evidence" role="status">{editorMessage}</p>}
        </form>
        {isEditingActivity && <>
          <section className="mt-8 border-t border-gray-700 pt-5">
            <h2 className="mb-3 text-lg font-semibold">Nodos de aprendizaje para la actividad</h2>
            <ul className="space-y-2">{linkedNodes.map((node) => <li key={node} className="flex items-center justify-between gap-3 rounded bg-slate-900 p-3"><a className="text-cyan-300 hover:underline" href={`/nodos/${learningNodes.indexOf(node) + 1}`}>{node}</a><button type="button" className="text-sm text-rose-300 hover:underline" onClick={() => { setLinkedNodes((current) => current.filter((item) => item !== node)); setEditorMessage('Vínculo retirado localmente; guarda la actividad para conservar la demostración.'); }}>Desvincular</button></li>)}</ul>
            <label className="mt-4 grid gap-2 text-sm">Vincular con nodo de aprendizaje<input value={nodeQuery} onChange={(event) => setNodeQuery(event.target.value)} placeholder="Buscar nodo de aprendizaje..." /></label>
            {nodeQuery && <ul className="mt-2 space-y-1">{availableNodes.map((node) => <li key={node}><button type="button" className="w-full rounded bg-slate-900 p-2 text-left text-sm hover:bg-slate-700" onClick={() => { setLinkedNodes((current) => [...current, node]); setNodeQuery(''); setEditorMessage('Nodo vinculado localmente.'); }}>{node}</button></li>)}</ul>}
            {nodeQuery && availableNodes.length === 0 && <p className="mt-2 text-sm text-slate-400">No hay nodos disponibles que coincidan.</p>}
          </section>
          <section className="mt-8 border-t border-gray-700 pt-5">
            <h2 className="mb-3 text-lg font-semibold">Actividades previas (prerrequisitos)</h2>
            <ul className="space-y-2">{prerequisites.map((id) => {
              const prerequisite = activities.find((item) => item.id === id);
              return prerequisite && <li key={id} className="flex items-center justify-between gap-3 rounded bg-slate-900 p-3"><a className="text-cyan-300 hover:underline" href={`/actividades/${id}`}>{prerequisite.title}</a><button type="button" className="text-sm text-rose-300 hover:underline" onClick={() => { setPrerequisites((current) => current.filter((item) => item !== id)); setEditorMessage('Prerrequisito retirado localmente.'); }}>Desvincular</button></li>;
            })}</ul>
            <label className="mt-4 grid gap-2 text-sm">Vincular actividad previa<input value={prerequisiteQuery} onChange={(event) => setPrerequisiteQuery(event.target.value)} placeholder="Buscar actividad..." /></label>
            {prerequisiteQuery && <ul className="mt-2 space-y-1">{availablePrerequisites.map((item) => <li key={item.id}><button type="button" className="w-full rounded bg-slate-900 p-2 text-left text-sm hover:bg-slate-700" onClick={() => { setPrerequisites((current) => [...current, item.id]); setPrerequisiteQuery(''); setEditorMessage('Prerrequisito vinculado localmente.'); }}>{item.title}</button></li>)}</ul>}
            {prerequisiteQuery && availablePrerequisites.length === 0 && <p className="mt-2 text-sm text-slate-400">No hay actividades disponibles que coincidan.</p>}
          </section>
        </>}
      </section>
      {imageDialogOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setImageDialogOpen(false); }}><section className="w-full max-w-xl rounded-lg border border-gray-700 bg-slate-900 p-4 text-gray-200 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="activity-image-title"><div className="mb-4 flex items-center justify-between"><h2 id="activity-image-title" className="text-lg">Subir imagen</h2><button type="button" className="px-2 py-1 text-gray-400 hover:text-gray-200" aria-label="Cerrar" onClick={() => setImageDialogOpen(false)}><X size={18} /></button></div><div className="space-y-3"><input type="file" accept="image/*" className="w-full rounded border border-gray-600 bg-slate-800 px-3 py-2" onChange={(event) => { const file = event.target.files?.[0]; setImageFileName(file?.name ?? ''); setImagePreview(file ? URL.createObjectURL(file) : ''); }} />{imagePreview && <><img className="max-h-72 rounded border border-gray-700" src={imagePreview} alt="Previsualización de imagen" /><p className="break-all text-sm text-gray-400">{imageFileName}</p></>}</div><div className="mt-4 flex justify-end gap-2"><button type="button" className="rounded border border-gray-600 px-4 py-2" onClick={() => setImageDialogOpen(false)}>Cancelar</button><button type="button" className="rounded bg-cyan-700 px-4 py-2 disabled:opacity-50" disabled={!imageFileName} onClick={() => { const alt = imageFileName.replace(/[\[\]()]/g, ''); setEditedContent((current) => `${current}${current ? '\n\n' : ''}![${alt}](${alt})`); setImageDialogOpen(false); setEditorMessage('Referencia Markdown de la imagen insertada localmente; no se subió ningún archivo.'); }}>Aceptar y agregar al Markdown</button></div></section></div>}
      {deleteDialogOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="presentation"><section className="w-full max-w-md rounded-lg border border-gray-700 bg-slate-900 p-5 text-gray-200 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="delete-activity-title"><h2 id="delete-activity-title" className="text-lg font-semibold">¿Eliminar actividad?</h2><p className="mt-2 text-sm text-gray-400">Esta acción se simula localmente y no se puede deshacer en esta demostración.</p><div className="mt-4 flex justify-end gap-2"><button type="button" className="rounded border border-gray-600 px-4 py-2" onClick={() => setDeleteDialogOpen(false)}>Cancelar</button><button type="button" className="rounded bg-rose-700 px-4 py-2" onClick={() => { setDeleteDialogOpen(false); setEditorMessage('La eliminación se simuló localmente. El registro de prueba no cambió y no se contactó al servidor.'); }}>Eliminar</button></div></section></div>}
    </main>;
  }
  if (isPreviewActivity) {
    return <main className="p-4 mx-auto max-w-5xl w-full">
      <button type="button" className="back-link mb-4" onClick={onBack}><ArrowLeft size={16} /> Volver a actividades</button>
      <h1 className="mb-4 text-2xl font-semibold text-white">{activity.title}{role !== 'alumno' && <button type="button" className="float-right rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-500" onClick={onOpenEvidence}>Entregas</button>}</h1>
      <article className="relative mb-4 rounded-lg bg-gray-800 p-4">
        {role !== 'alumno' && <button type="button" className="absolute right-3 top-3 rounded bg-slate-700 px-2 py-1 text-xs text-white hover:bg-slate-600" onClick={onEdit}>Modificar actividad</button>}
        <div className="markdown-body whitespace-pre-wrap">{activity.description}</div>
      </article>
      {role !== 'alumno' && <section className="mt-4">
        <h2 className="mb-2 text-xl font-semibold">Nodos de aprendizaje:</h2>
        <div className="flex flex-wrap gap-2"><a className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-500" href="/nodos/1">Pensamiento computacional</a><a className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-500" href="/nodos/2">Diseño de soluciones</a></div>
      </section>}
    </main>;
  }
  return (
    <main className="content-main detail-main">
      <button type="button" className="back-link" onClick={onBack}><ArrowLeft size={16} /> Volver a actividades</button>
      <article className="detail-card">
        <div className="detail-kicker"><span>PROGRAMACIÓN</span><span>ACTIVIDAD {activity.id}</span></div>
        <h1>{activity.title}</h1>
        <p className="detail-lead">{activity.description}</p>
        <div className="detail-meta"><span><Clock3 size={15} /> Fecha de entrega: {activity.due}</span><span className={activity.score ? 'detail-grade' : ''}>{activity.score ? `Calificación ${activity.score}` : 'Pendiente de entrega'}</span></div>
        <div className="detail-divider" />
        <h2>Instrucciones</h2>
        <p>Para comenzar, dedica unos minutos a observar tu entorno e identificar aquello que te gustaría comprender mejor. Organiza tus ideas con claridad y explica el proceso que seguiste.</p>
        <ul><li>Describe tu propuesta con tus propias palabras.</li><li>Incluye los pasos o elementos principales de tu solución.</li><li>Explica qué aprendiste durante el proceso.</li></ul>
        <blockquote>Una buena solución comienza con una pregunta bien planteada.</blockquote>
        <section className="submission-block"><div className="submission-heading"><FileText size={17} /><div><h2>Tu respuesta</h2><p>Escribe tu entrega en el editor. Puedes formatearla o ver el Markdown generado.</p></div></div>
          <RichTextEditor onSave={() => { setSaved(true); window.setTimeout(() => setSaved(false), 2200); }} />
          {saved && <p className="saved-evidence" role="status">Respuesta guardada en Markdown</p>}
        </section>
      </article>
    </main>
  );
}

function ContentDetail({ title, origin, role, onBack, onOpenActivities, onOpenProject, onGroupNavigate, onOpenGroupPerson }: {
  title: string;
  origin: Page;
  role: Role;
  onBack: () => void;
  onOpenActivities: () => void;
  onOpenProject: (projectId: number) => void;
  onGroupNavigate: (section: 'actividades' | 'proyectos' | 'checkpoints' | 'editar') => void;
  onOpenGroupPerson: (personId: number) => void;
}) {
  const project = projects.find((item) => item.title === title);
  const course = curriculum.find((item) => item.title === title);
  const isProjectForm = title === 'Registrar un proyecto';
  const isGroupForm = title === 'Crear grupo';
  const [submitted, setSubmitted] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectSummary, setProjectSummary] = useState('');
  const [projectKeywords, setProjectKeywords] = useState('');
  const [projectLink, setProjectLink] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [mentor, setMentor] = useState('');
  const projectFormQuery = new URLSearchParams(window.location.search);
  const requestedBlockId = projectFormQuery.get('bloque_id') ?? '';
  const requestedBlockTitle = projectFormQuery.get('bloque_nombre');
  const [selectedBlock, setSelectedBlock] = useState(requestedBlockId);
  const [createdProject, setCreatedProject] = useState<{ title: string; summary: string; keywords: string; link: string; responsible: string; mentor: string; block?: string } | null>(null);
  const projectSuggestions = projectTitle.trim().length >= 3
    ? projects.map((item, index) => ({ ...item, id: index + 1 })).filter((item) => item.title.toLowerCase().includes(projectTitle.trim().toLowerCase()))
    : [];
  const demoBlocks = [
    { id: '1', title: 'Lunes 24 · Matutino' },
    { id: '2', title: 'Martes 25 · Vespertino' },
  ];
  if (/^[1-9]\d*$/.test(requestedBlockId) && !demoBlocks.some((block) => block.id === requestedBlockId)) {
    demoBlocks.push({ id: requestedBlockId, title: requestedBlockTitle ?? `Bloque ${requestedBlockId}` });
  }
  const saveRecord = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (isProjectForm) {
      const block = demoBlocks.find((item) => item.id === selectedBlock);
      setCreatedProject({
        title: projectTitle.trim(),
        summary: projectSummary.trim(),
        keywords: projectKeywords.trim(),
        link: projectLink.trim(),
        responsible: role === 'alumno' ? 'Alex Rivera' : responsiblePerson,
        mentor,
        ...(block && { block: block.title }),
      });
    }
  };

  if (isProjectForm || isGroupForm) {
    return (
      <main className="content-main detail-main">
        <button type="button" className="back-link" onClick={onBack}><ArrowLeft size={16} /> Volver</button>
        <form className="detail-card record-form" onSubmit={saveRecord}>
          <p className="eyebrow">{isProjectForm ? 'COMUNIDAD DE PROYECTOS' : 'GESTIÓN ACADÉMICA'}</p>
          <h1>{isProjectForm ? 'Registrar Proyecto' : 'Nuevo grupo'}</h1>
          {isProjectForm ? <>
            <div className="grid gap-2"><label>Título del proyecto *<input required minLength={3} maxLength={100} autoComplete="off" placeholder="Ej. Proyecto Innovador" value={projectTitle} onChange={(event) => setProjectTitle(event.target.value)} /></label>
              {projectSuggestions.length > 0 && <ul className="space-y-1 rounded-lg border border-slate-600 bg-slate-900 p-2" aria-label="Proyectos similares">{projectSuggestions.map((item) => <li key={item.id}><button className="w-full rounded px-2 py-2 text-left text-sm text-cyan-200 hover:bg-slate-800" type="button" onClick={() => onOpenProject(item.id)}>{item.title} <span className="text-xs text-slate-400">· Abrir proyecto existente</span></button></li>)}</ul>}
            </div>
            <label>Persona responsable *{role === 'alumno'
              ? <input readOnly value="Alex Rivera (sesión de demostración)" />
              : <select required value={responsiblePerson} onChange={(event) => setResponsiblePerson(event.target.value)}><option value="" disabled>Seleccione una persona...</option><option>Ana López</option><option>Diego Ruiz</option><option>Sofía Martín</option></select>}</label>
            <label>Resumen *<textarea required rows={3} placeholder="Breve descripción del proyecto" value={projectSummary} onChange={(event) => setProjectSummary(event.target.value)} /></label>
            <label>Palabras clave<input placeholder="Ej. Innovación, Tecnología" value={projectKeywords} onChange={(event) => setProjectKeywords(event.target.value)} /></label>
            <label>Link a presentación, carpeta, documento o repositorio principal (opcional)<input type="url" placeholder="Link a Drive, Canva, Git, YouTube etc." value={projectLink} onChange={(event) => setProjectLink(event.target.value)} /></label>
            <label>Mentor / asesor<select value={mentor} onChange={(event) => setMentor(event.target.value)}><option value="">Sin asignar</option><option>Andrea Salas</option><option>Sofía Martín</option></select></label>
            <label>Inscribir a convocatoria<select value={selectedBlock} onChange={(event) => setSelectedBlock(event.target.value)}><option value="">No seleccionar horario todavía</option>{demoBlocks.map((block) => <option value={block.id} key={block.id}>{block.title}</option>)}</select></label>
            {projectSuggestions.length > 0 && <p className="text-sm text-amber-300">Hay proyectos con nombres similares. Revisa si alguno corresponde antes de registrar uno nuevo.</p>}
          </> : <>
            <label>Materia<select required defaultValue=""><option value="" disabled>Seleccione...</option>{curriculum.map((subject) => <option value={subject.id} key={subject.id}>{subject.title}</option>)}</select></label>
            <label>Programa académico<select required defaultValue=""><option value="" disabled>Seleccione...</option><option>Computación</option><option>Diseño</option></select></label>
            <label>Horario<select required defaultValue=""><option value="" disabled>Seleccione...</option>{['7am', '9am', '11am', '1pm', '3pm', '5pm', '7pm'].map((hour) => <option key={hour}>{hour}</option>)}</select></label>
            <fieldset><legend>Días</legend><div className="flex flex-wrap justify-around gap-3 p-2 bg-gray-700 rounded">{['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => <label className="flex items-center gap-2 cursor-pointer" key={day}><input type="checkbox" name="dias" value={day} /><span>{day}</span></label>)}</div></fieldset>
          </>}
          <button type="submit" className="primary-button"><Plus size={16} /> Guardar</button>
          {submitted && (createdProject
            ? <div className="saved-evidence md:col-span-2" role="status"><strong>Proyecto registrado localmente.</strong><p className="mt-1">{createdProject.title}{createdProject.block ? ` · ${createdProject.block}` : ''}</p><p className="mt-1 text-sm">{createdProject.summary}</p>{createdProject.keywords && <p className="mt-1 text-xs">Palabras clave: {createdProject.keywords}</p>}<p className="mt-1 text-xs">Responsable: {createdProject.responsible || 'Sin asignar'}{createdProject.mentor ? ` · Mentor: ${createdProject.mentor}` : ''}</p>{createdProject.link && <p className="mt-1 break-all text-xs">{createdProject.link}</p>}<p className="mt-2 text-xs">No se envió ningún dato al servidor.</p></div>
            : <p className="saved-evidence md:col-span-2" role="status">Cambios guardados en esta demostración local.</p>)}
        </form>
      </main>
    );
  }

  return (
    <main className="content-main detail-main">
      <button type="button" className="back-link" onClick={onBack}><ArrowLeft size={16} /> Volver a {pageTitles[origin]?.toLowerCase() ?? 'Proyectalia'}</button>
      <article className="detail-card">
        <div className="detail-kicker"><span>{origin === 'proyectos' ? 'PROYECTO' : origin === 'grupos' ? 'GRUPO' : origin === 'temas' ? 'TEMA DE APRENDIZAJE' : 'MATERIA'}</span><span>PROYECTALIA</span></div>
        <h1>{title}</h1>
        {origin === 'proyectos' && <ProjectDetail project={project} />}
        {['materias', 'academia'].includes(origin) && <CourseDetail course={course} onOpenActivities={onOpenActivities} />}
        {origin === 'grupos' && <GroupDetail title={title} onGroupNavigate={onGroupNavigate} onOpenPerson={onOpenGroupPerson} />}
        {origin === 'temas' && <TopicDetail title={title} onOpenActivities={onOpenActivities} />}
        {!['proyectos', 'materias', 'academia', 'grupos', 'temas'].includes(origin) && <p className="detail-lead">Explora los recursos y actividades de {title}.</p>}
      </article>
    </main>
  );
}

function ProjectDetail({ project }: { project: typeof projects[number] | undefined }) {
  if (!project) return <p className="detail-lead">Consulta información, participantes y recursos de este proyecto.</p>;
  return <>
    <p className="detail-lead">{project.summary}</p>
    <div className="detail-meta"><span>Registrado {project.date}</span><span>{project.key}</span></div>
    <div className="detail-divider" /><h2>Palabras clave</h2><div className="tag-list">{project.tags.map((tag) => <span className="project-tag" key={tag}>{tag}</span>)}</div>
    <h2 className="detail-subheading">Participantes</h2><div className="project-people"><Users size={15} />{project.people.join(' · ')}</div>
    <div className="detail-divider" /><h2>Descripción</h2><p>{project.summary} Esta propuesta reúne ideas, investigación y colaboración para generar soluciones con impacto en la comunidad.</p>
  </>;
}

function CourseDetail({ course, onOpenActivities }: { course: typeof curriculum[number] | undefined; onOpenActivities: () => void }) {
  const classInfo = classes.find((item) => item.title === course?.title);
  return <>
    <p className="detail-lead">Detalles de la materia</p>
    <div className="detail-meta"><span>Clave: {course?.id}</span><span>Grado {course?.grade}</span><span>{classInfo?.schedule ?? 'Materia activa'}</span></div>
    <div className="detail-divider" />
    <div className="detail-meta"><span>Créditos: {course?.credits}</span><span>Horas teoría: {course?.theory}</span><span>Horas práctica: {course?.practice}</span></div>
    {classInfo && <><div className="detail-divider" /><h2>Grupo</h2><p>{classInfo.group} · {classInfo.schedule}</p><div className="course-actions"><button type="button" className="primary-button" onClick={onOpenActivities}><ListChecks size={16} /> Ver actividades</button><button type="button" className="secondary-button" onClick={onOpenActivities}><BookOpen size={16} /> Materiales del curso</button></div></>}
  </>;
}

function GroupDetail({ title, onGroupNavigate, onOpenPerson }: { title: string; onGroupNavigate: (section: 'actividades' | 'proyectos' | 'checkpoints' | 'editar') => void; onOpenPerson: (personId: number) => void }) {
  const courseTitle = title.split(' · ')[0];
  const [students, setStudents] = useState(['Ana López', 'Diego Ruiz', 'Sofía Martín', 'Luis Torres']);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [csvFileName, setCsvFileName] = useState('');
  const [saved, setSaved] = useState('');
  const availableStudents = ['Marco Díaz', 'Valeria Cruz', 'Andrea Salas', 'Carlos Medina']
    .filter((name) => !students.includes(name) && name.toLowerCase().includes(studentQuery.toLowerCase()));
  const addStudent = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStudent || students.includes(selectedStudent)) return;
    setStudents((current) => [...current, selectedStudent]);
    setSelectedStudent('');
    setStudentQuery('');
    setDialogOpen(false);
    setSaved(`${selectedStudent} se agregó localmente al grupo.`);
  };
  const importStudents = () => {
    if (!csvFileName) return;
    const sampleStudents = ['Marco Díaz', 'Valeria Cruz'].filter((name) => !students.includes(name));
    setStudents((current) => [...current, ...sampleStudents]);
    setDialogOpen(false);
    setCsvFileName('');
    setSaved(sampleStudents.length ? `${sampleStudents.length} estudiantes de prueba agregados localmente. El CSV no se envió ni se procesó.` : 'Los estudiantes de prueba ya están en el grupo.');
  };
  return <>
    <p className="detail-lead">{courseTitle} · Grupo A · Generación 2026</p>
    <div className="detail-meta"><span>Turno vespertino</span><span>{20 + students.length} estudiantes</span><span>NRC 12345</span><span>Calendario 2026 A</span></div>
    <div className="course-actions"><button type="button" className="primary-button" onClick={() => onGroupNavigate('actividades')}><ListChecks size={16} /> Actividades</button><button type="button" className="secondary-button" onClick={() => onGroupNavigate('proyectos')}>Proyectos</button><button type="button" className="secondary-button" onClick={() => onGroupNavigate('checkpoints')}>Calificaciones</button><button type="button" className="secondary-button" onClick={() => onGroupNavigate('editar')}>Editar</button></div>
    <div className="detail-divider" /><div className="flex flex-wrap gap-2 items-center mb-4"><h2 className="grow">Lista de Alumnos</h2>{students.length === 0 && <button type="button" className="rounded-md bg-red-700 px-3 py-2 text-sm text-white hover:bg-red-600" onClick={() => setSaved('El grupo vacío se marcó como eliminado en esta demostración local.')}>Eliminar grupo vacío</button>}<button type="button" className="secondary-button" onClick={() => { setDialogOpen(true); setSaved(''); }}>Agregar Alumnos</button></div>
    {saved && <p className="saved-evidence mb-3" role="status">{saved}</p>}
    <div className="w-full overflow-x-auto bg-gray-800 rounded-lg p-2"><table className="w-full border-collapse border border-gray-700"><thead><tr><th className="border border-gray-700 px-4 py-2" /><th className="border border-gray-700 px-4 py-2">Nombre</th><th className="border border-gray-700 px-4 py-2">Código / Correo</th><th className="border border-gray-700 px-4 py-2">Git user</th></tr></thead><tbody>{students.map((student, index) => {
      const personId = ['Ana López', 'Diego Ruiz', 'Sofía Martín', 'Luis Torres', 'Marco Díaz', 'Valeria Cruz', 'Andrea Salas', 'Carlos Medina'].indexOf(student) + 1;
      return <tr className="hover:bg-gray-700" key={student}><td className="border border-gray-700 py-2 text-center"><button type="button" className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700" aria-label={`Ver checkpoints de ${student}`} onClick={() => onOpenPerson(personId)}>{index + 1}<ListChecks size={15} /></button></td><td className="border border-gray-700 px-4 py-2 whitespace-nowrap"><button type="button" className="text-cyan-300 hover:underline" onClick={() => onOpenPerson(personId)}>{student}</button><br /><small className="opacity-50">{student}</small></td><td className="border border-gray-700 px-4 py-2 text-sm opacity-75">{student.toLowerCase().replace(' ', '.')}@alumnos.udg.mx<br />2026{index + 1}</td><td className="border border-gray-700 px-4 py-2 font-mono text-center opacity-75">github-user{index + 1}</td></tr>;
    })}</tbody></table>{students.length === 0 && <p className="p-4 text-center text-sm text-gray-400">El grupo no tiene alumnos.</p>}</div>
    {dialogOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialogOpen(false); }}><section className="w-full max-w-xl rounded-md border-4 border-cyan-800 bg-cyan-900 text-white shadow-xl" role="dialog" aria-modal="true" aria-labelledby="add-students-title"><header className="flex items-center gap-2 bg-cyan-800 p-3"><h2 id="add-students-title" className="grow text-xl">Agregar alumnos al grupo</h2><button type="button" className="rounded-md px-2 py-1 hover:opacity-75" aria-label="Cerrar" onClick={() => setDialogOpen(false)}><X size={20} /></button></header><div className="space-y-4 p-4"><form className="space-y-3" onSubmit={addStudent}><h3 className="font-bold">Agregar un alumno</h3><label className="grid gap-2 text-sm">Buscar estudiante<input type="search" value={studentQuery} onChange={(event) => { setStudentQuery(event.target.value); setSelectedStudent(''); }} placeholder="Nombre del estudiante..." /></label><label className="grid gap-2 text-sm">Estudiante disponible<select value={selectedStudent} onChange={(event) => setSelectedStudent(event.target.value)} required><option value="" disabled>Seleccione...</option>{availableStudents.map((student) => <option value={student} key={student}>{student}</option>)}</select></label><button className="rounded bg-cyan-700 px-4 py-2 hover:bg-cyan-600 disabled:opacity-50" type="submit" disabled={!selectedStudent}>Agregar al grupo</button></form><form className="space-y-3 border-t border-cyan-700 pt-4" onSubmit={(event) => { event.preventDefault(); importStudents(); }}><h3 className="font-bold">Importar lista de prueba</h3><p className="text-sm text-cyan-100">Selecciona un CSV para simular una importación con estudiantes de ejemplo. El archivo permanece en tu navegador.</p><label className="grid gap-2 text-sm">Archivo CSV<input type="file" accept=".csv,text/csv" onChange={(event) => setCsvFileName(event.target.files?.[0]?.name ?? '')} /></label>{csvFileName && <p className="text-xs text-cyan-100">Seleccionado: {csvFileName}</p>}<button className="rounded bg-green-600 px-4 py-2 hover:bg-green-700 disabled:opacity-50" type="submit" disabled={!csvFileName}>Simular importación</button></form><div className="flex justify-end"><button type="button" className="rounded border border-cyan-600 px-4 py-2 hover:bg-cyan-800" onClick={() => setDialogOpen(false)}>Cerrar</button></div></div></section></div>}
    <details className="mt-4"><summary>Correos de todos los alumnos</summary><p className="mt-2 text-sm text-gray-400">{students.map((student) => `${student.toLowerCase().replace(' ', '.')}@alumnos.udg.mx`).join(', ')}</p></details>
    <div className="course-actions"><button type="button" className="secondary-button" onClick={() => onGroupNavigate('actividades')}>Ver actividades</button></div>
  </>;
}

function TopicDetail({ title, onOpenActivities }: { title: string; onOpenActivities: () => void }) {
  return <>
    <p className="detail-lead">Recursos de aprendizaje para explorar {title.toLowerCase()} a tu ritmo.</p>
    <div className="detail-divider" /><h2>En este tema</h2>
    <ul><li>Conceptos y principios fundamentales.</li><li>Materiales de consulta y ejemplos.</li><li>Actividades para poner en práctica lo aprendido.</li></ul>
    <button type="button" className="primary-button" onClick={onOpenActivities}><BookOpen size={16} /> Explorar actividades</button>
  </>;
}

function LoginPage({ onLogin, onBack }: { onLogin: () => void; onBack: () => void }) {
  return <main className="login-main"><form className="login-card" onSubmit={(event) => { event.preventDefault(); onLogin(); }}>
    <img src="/assets/img/logo/logo-proyectalia-cuadrado-32.png" alt="" /><button type="button" className="login-close" aria-label="Volver al inicio" onClick={onBack}><X size={20} /></button>
    <p className="eyebrow">PROYECTALIA</p><h1>Iniciar sesión</h1><p className="login-subtitle">Ingresa a tu espacio de aprendizaje</p>
    <label>Usuario<input type="text" name="usuario" autoComplete="username" placeholder="Tu usuario" required /></label>
    <label>Contraseña<input type="password" name="password" autoComplete="current-password" placeholder="Tu contraseña" required /></label>
    <label className="remember-label"><input type="checkbox" name="recordar" /> Recuérdame</label>
    <button type="submit" className="primary-button login-submit">Entrar <ChevronRight size={17} /></button>
  </form></main>;
}

type RouteState = { page: Page; detailTitle: string; detailOrigin: Page };

function resolveRoute(pathname: string): RouteState {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { page: 'landing', detailTitle: '', detailOrigin: 'landing' };
  if (path === '/workshop') return { page: 'workshop', detailTitle: '', detailOrigin: 'workshop' };
  if (path === '/timer') return { page: 'timer', detailTitle: '', detailOrigin: 'timer' };
  if (path === '/rugdl') return { page: 'rugdl', detailTitle: '', detailOrigin: 'rugdl' };
  if (path === '/sesiones') return { page: 'sesiones', detailTitle: '', detailOrigin: 'sesiones' };
  if (path === '/login') return { page: 'login', detailTitle: '', detailOrigin: 'login' };
  if (path === '/inicio') return { page: 'inicio', detailTitle: '', detailOrigin: 'inicio' };
  if (path === '/proyectos') return { page: 'proyectos', detailTitle: '', detailOrigin: 'proyectos' };
  if (path === '/proyectos/registrar') return { page: 'detalle', detailTitle: 'Registrar un proyecto', detailOrigin: 'proyectos' };
  if (/^\/proyectos\/\d+\/convocatorias\/\d+$/.test(path)) return { page: 'proyectoConvocatoria', detailTitle: '', detailOrigin: 'proyectos' };
  if (/^\/proyectos\/\d+$/.test(path)) return { page: 'proyecto', detailTitle: '', detailOrigin: 'proyectos' };
  if (path.startsWith('/proyectos/')) {
    const project = projects[Number(path.split('/')[2]) - 1] ?? projects[0];
    return { page: 'detalle', detailTitle: project.title, detailOrigin: 'proyectos' };
  }
  if (path === '/departamentos') return { page: 'departamentos', detailTitle: '', detailOrigin: 'departamentos' };
  if (path.startsWith('/departamentos/')) return { page: 'academias', detailTitle: '', detailOrigin: 'departamentos' };
  if (path === '/academias') return { page: 'academias', detailTitle: '', detailOrigin: 'academias' };
  if (path.startsWith('/academias/')) return { page: 'academia', detailTitle: '', detailOrigin: 'academias' };
  if (path === '/materias') return { page: 'materias', detailTitle: '', detailOrigin: 'materias' };
  if (path.startsWith('/materias/')) {
    const course = curriculum[Number(path.split('/')[2]) - 1] ?? curriculum[0];
    return { page: 'detalle', detailTitle: course.title, detailOrigin: 'materias' };
  }
  if (path === '/grupos') return { page: 'grupos', detailTitle: '', detailOrigin: 'grupos' };
  if (path === '/grupos/nuevo') return { page: 'detalle', detailTitle: 'Crear grupo', detailOrigin: 'grupos' };
  if (/^\/grupos\/\d+\/personas\/\d+$/.test(path)) return { page: 'grupoPersona', detailTitle: '', detailOrigin: 'grupos' };
  if (/^\/grupos\/\d+\/proyectos\/\d+$/.test(path)) return { page: 'grupoProyecto', detailTitle: '', detailOrigin: 'grupos' };
  if (/^\/grupos\/\d+\/evidencias\/\d+$/.test(path)) return { page: 'evidencias', detailTitle: '', detailOrigin: 'grupos' };
  if (/^\/grupos\/\d+\/actividades$/.test(path)) return { page: 'grupoActividades', detailTitle: '', detailOrigin: 'grupos' };
  if (/^\/grupos\/\d+\/proyectos$/.test(path)) return { page: 'grupoProyectos', detailTitle: '', detailOrigin: 'grupos' };
  if (/^\/grupos\/\d+\/checkpoints$/.test(path)) return { page: 'grupoCalificaciones', detailTitle: '', detailOrigin: 'grupos' };
  if (/^\/grupos\/\d+\/editar$/.test(path)) return { page: 'grupoEditar', detailTitle: '', detailOrigin: 'grupos' };
  if (path.startsWith('/grupos/')) {
    const group = classes[Number(path.split('/')[2]) - 1] ?? classes[0];
    return { page: 'detalle', detailTitle: group.title, detailOrigin: 'grupos' };
  }
  if (path === '/temas') return { page: 'temas', detailTitle: '', detailOrigin: 'temas' };
  if (/^\/temas\/\d+\/ruta$/.test(path)) return { page: 'temaRuta', detailTitle: '', detailOrigin: 'temas' };
  if (/^\/temas\/\d+\/arbol$/.test(path)) return { page: 'temaArbol', detailTitle: '', detailOrigin: 'temas' };
  if (/^\/temas\/\d+$/.test(path)) return { page: 'temaDetalle', detailTitle: '', detailOrigin: 'temas' };
  if (path.startsWith('/temas/')) return { page: 'detalle', detailTitle: 'Pensamiento computacional', detailOrigin: 'temas' };
  if (path === '/evidencias') return { page: 'recentEvidence', detailTitle: '', detailOrigin: 'evidencias' };
  if (/^\/actividades\/evidencias\/\d+$/.test(path)) return { page: 'evidencias', detailTitle: '', detailOrigin: 'actividades' };
  if (/^\/checkpoints\/\d+\/card_evaluar$/.test(path)) return { page: 'checkpointEval', detailTitle: '', detailOrigin: 'grupoCalificaciones' };
  if (path === '/actividades' || path === '/carriles' || path === '/carriles-admin') return { page: 'actividades', detailTitle: '', detailOrigin: 'actividades' };
  if (path === '/actividades/nueva') return { page: 'actividad', detailTitle: 'Nueva actividad', detailOrigin: 'actividades' };
  if (/^\/actividades\/(editar|ver)\/\d+$/.test(path)) {
    const activityId = Number(path.split('/').pop());
    const activity = activities.find((item) => item.id === activityId) ?? activities[0];
    return { page: 'actividad', detailTitle: activity.title, detailOrigin: 'actividades' };
  }
  if (path.startsWith('/actividades/')) {
    const activity = activities[Number(path.split('/')[2]) - 1] ?? activities[0];
    return { page: 'actividad', detailTitle: activity.title, detailOrigin: 'actividades' };
  }
  if (/^\/clases\/\d+$/.test(path)) return { page: 'studentClass', detailTitle: '', detailOrigin: 'actividades' };
  if (path === '/personas') return { page: 'personas', detailTitle: '', detailOrigin: 'personas' };
  if (path === '/personas/registrar') return { page: 'personaRegistro', detailTitle: '', detailOrigin: 'personas' };
  if (/^\/personas\/\d+\/editar$/.test(path)) return { page: 'personaRegistro', detailTitle: '', detailOrigin: 'personas' };
  if (/^\/personas\/\d+\/checkpoints$/.test(path)) return { page: 'personaCheckpoints', detailTitle: '', detailOrigin: 'personas' };
  if (/^\/personas\/\d+$/.test(path)) return { page: 'personaDetalle', detailTitle: '', detailOrigin: 'personas' };
  if (path === '/auditoria' || /^\/auditoria\/\d+$/.test(path)) return { page: 'auditoria', detailTitle: '', detailOrigin: 'auditoria' };
  if (path === '/checkpoints-dups') return { page: 'checkpointsDuplicados', detailTitle: '', detailOrigin: 'checkpointsDuplicados' };
  if (path === '/convocatorias') return { page: 'convocatorias', detailTitle: '', detailOrigin: 'convocatorias' };
  if (/^\/convocatorias\/\d+\/programa$/.test(path)) return { page: 'programa', detailTitle: '', detailOrigin: 'convocatorias' };
  if (/^\/convocatorias\/\d+\/bloques$/.test(path)) return { page: 'evaluatorBlocks', detailTitle: '', detailOrigin: 'convocatorias' };
  if (/^\/convocatorias\/\d+(\/(editar|rubros))?$/.test(path)) return { page: 'convocatoriaAdmin', detailTitle: '', detailOrigin: 'convocatorias' };
  if (/^\/rubros\/\d+$/.test(path)) return { page: 'rubro', detailTitle: '', detailOrigin: 'convocatorias' };
  if (/^\/bloques\/\d+$/.test(path)) return { page: 'bloque', detailTitle: '', detailOrigin: 'convocatorias' };
  if (path === '/bootcamp' || /^\/bootcamp\/\d+$/.test(path)) return { page: 'bootcamp', detailTitle: '', detailOrigin: 'bootcamp' };
  if (path === '/arbol' || path === '/grafo') return { page: 'grafo', detailTitle: '', detailOrigin: 'grafo' };
  if (/^\/nodos\/\d+$/.test(path)) return { page: 'nodo', detailTitle: '', detailOrigin: 'grafo' };
  if (path === '/talleres' || path === '/talleres/reporte' || /^\/talleres\/reporte\/\d+$/.test(path)) return { page: 'talleres', detailTitle: '', detailOrigin: 'talleres' };
  return { page: 'landing', detailTitle: '', detailOrigin: 'landing' };
}

function pathForPage(page: Page, role: Role): string {
  const paths: Partial<Record<Page, string>> = {
    landing: '/',
    workshop: '/workshop',
    timer: '/timer',
    rugdl: '/rugdl',
    inicio: '/inicio',
    proyectos: '/proyectos',
    proyecto: '/proyectos/1',
    proyectoConvocatoria: '/proyectos/1/convocatorias/1',
    materias: '/materias',
    departamentos: '/departamentos',
    academias: '/academias',
    academia: '/academias/1',
    materia: '/materias/1',
    actividades: role === 'alumno' ? '/clases/1' : '/actividades',
    studentClass: '/clases/1',
    grupos: '/grupos',
    grupoActividades: '/grupos/1/actividades',
    grupoProyectos: '/grupos/1/proyectos',
    grupoProyecto: '/grupos/1/proyectos/1',
    grupoCalificaciones: '/grupos/1/checkpoints',
    grupoEditar: '/grupos/1/editar',
    grupoPersona: '/grupos/1/personas/1',
    checkpointEval: '/checkpoints/1/card_evaluar',
    evidencias: '/evidencias',
    recentEvidence: '/evidencias',
    personas: '/personas',
    personaRegistro: '/personas/registrar',
    personaDetalle: '/personas/1',
    personaCheckpoints: '/personas/1/checkpoints',
    convocatorias: '/convocatorias',
    convocatoriaAdmin: '/convocatorias/1',
    evaluatorBlocks: '/convocatorias/1/bloques',
    programa: '/convocatorias/1/programa',
    bootcamp: '/bootcamp',
    grafo: '/arbol',
    nodo: '/nodos/1',
    talleres: '/talleres',
    auditoria: '/auditoria',
    sesiones: '/sesiones',
    rubro: '/rubros/1',
    bloque: '/bloques/1',
    checkpointsDuplicados: '/checkpoints-dups',
    temas: '/temas',
    temaDetalle: '/temas/1',
    temaRuta: '/temas/1/ruta',
    temaArbol: '/temas/1/arbol',
    login: '/login',
    detalle: '/proyectos/1',
    actividad: '/actividades/1',
  };
  return paths[page] ?? '/inicio';
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const storedTheme = window.localStorage.getItem('proyectalia-theme');
    return themeOptions.some((option) => option.value === storedTheme) ? storedTheme as Theme : 'classic';
  });
  const [role, setRole] = useState<Role>('alumno');
  const [page, setPage] = useState<Page>(() => resolveRoute(window.location.pathname).page);
  const [, setRouteRevision] = useState(0);
  const [selectedBlock, setSelectedBlock] = useState<{ id: number; data: BlockData } | null>(null);
  const [selectedRubro, setSelectedRubro] = useState<{ id: number; data: ConvocationRubric } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '');
  const [detailTitle, setDetailTitle] = useState(() => resolveRoute(window.location.pathname).detailTitle);
  const [detailOrigin, setDetailOrigin] = useState<Page>(() => resolveRoute(window.location.pathname).detailOrigin);
  const [detailBackPath, setDetailBackPath] = useState('');

  useEffect(() => {
    window.localStorage.setItem('proyectalia-theme', theme);
  }, [theme]);

  useEffect(() => {
    const syncRoute = () => {
      const route = resolveRoute(window.location.pathname);
      setPage(route.page);
      setDetailTitle(route.detailTitle);
      setDetailOrigin(route.detailOrigin);
      setSearch(new URLSearchParams(window.location.search).get('q') ?? '');
      setRouteRevision((revision) => revision + 1);
      setMenuOpen(false);
    };
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  const navigate = (nextPage: Page, path = pathForPage(nextPage, role)) => {
    if (`${window.location.pathname}${window.location.search}` !== path) window.history.pushState({ page: nextPage }, '', path);
    const route = resolveRoute(new URL(path, window.location.origin).pathname);
    setPage(nextPage);
    setDetailTitle(route.detailTitle);
    setDetailOrigin(route.detailOrigin);
    setRouteRevision((revision) => revision + 1);
    setMenuOpen(false);
    setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openDetail = (title: string) => {
    let nextPage: Page = 'detalle';
    let origin: Page = page === 'inicio' && classes.some((course) => course.title === title) ? 'materias' : page;
    let path = '/temas/1';
    if (title === 'Nueva actividad') {
      setDetailTitle('Nueva actividad');
      origin = 'actividades';
      nextPage = 'actividad';
      path = '/actividades/nueva';
    } else if (activities.some((activity) => activity.title === title)) {
      const activity = activities.find((item) => item.title === title)!;
      setDetailTitle(title);
      origin = 'actividades';
      nextPage = 'actividad';
      path = `/actividades/${activity.id}`;
    } else if (projects.some((project) => project.title === title)) {
      const projectId = projects.findIndex((project) => project.title === title) + 1;
      setDetailTitle(title);
      origin = 'proyectos';
      nextPage = 'proyecto';
      path = `/proyectos/${projectId}`;
    } else if (curriculum.some((course) => course.title === title) && ['inicio', 'academias', 'academia', 'materias'].includes(page)) {
      const courseIndex = curriculum.findIndex((course) => course.title === title);
      nextPage = 'detalle';
      origin = page === 'academia' ? 'academia' : 'materias';
      path = `/materias/${courseIndex + 1}`;
      setDetailTitle(title);
    } else if (['academias', 'departamentos'].includes(page) && academies.some((academy) => academy.title === title)) {
      nextPage = 'academia';
      origin = 'academias';
      path = `/academias/${academies.find((academy) => academy.title === title)?.id ?? 1}`;
      setDetailTitle(title);
    } else {
      setDetailTitle(title);
      if (title === 'Registrar un proyecto') path = '/proyectos/registrar';
      else if (title === 'Crear grupo') path = '/grupos/nuevo';
      else if (origin === 'proyectos') path = `/proyectos/${Math.max(1, projects.findIndex((project) => project.title === title) + 1)}`;
      else if (origin === 'materias') path = `/materias/${Math.max(1, classes.findIndex((course) => course.title === title) + 1)}`;
      else if (origin === 'grupos') path = `/grupos/${Math.max(1, classes.findIndex((course) => title.startsWith(course.title)) + 1)}`;
    }
    setDetailBackPath(`${window.location.pathname}${window.location.search}`);
    window.history.pushState({ page: nextPage, title, origin }, '', path);
    setDetailOrigin(origin);
    setPage(nextPage);
    setRouteRevision((revision) => revision + 1);
    setSearch('');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const searchProjectsFromMenu = (query: string) => {
    setSearch(query);
    window.history.pushState({ page: 'proyectos' }, '', `/proyectos?q=${encodeURIComponent(query)}`);
    setPage('proyectos');
    setRouteRevision((revision) => revision + 1);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isDetail = page === 'detalle' || page === 'actividad';
  const headerPage = isDetail ? detailOrigin : page;
  const isPublicPage = page === 'landing' || page === 'workshop' || page === 'timer' || page === 'rugdl' || page === 'login';

  return (
    <div className={`aula-page theme-${theme} proyectalia-app`}>
      {!isPublicPage && <AppHeader page={headerPage} role={role} theme={theme} onThemeChange={setTheme} onMenuOpen={() => setMenuOpen(true)} onNavigate={navigate} />}
      <NavigationMenu open={menuOpen} role={role} activePage={page} onClose={() => setMenuOpen(false)} onNavigate={navigate} onRoleChange={setRole} onSearch={searchProjectsFromMenu} />
      {page === 'landing' && <LandingPage onLogin={() => navigate('login')} onWorkshop={() => navigate('workshop')} />}
      {page === 'workshop' && <WorkshopPage />}
      {page === 'timer' && <TimerPage />}
      {page === 'rugdl' && <RugdlFormPage />}
      {page === 'sesiones' && <SessionsPage />}
      {page === 'inicio' && <HomePage role={role} onNavigate={navigate} />}
      {page === 'proyectos' && <ProjectsPage query={search} onQueryChange={setSearch} onSelect={openDetail} isAdmin={role === 'superusuario'} />}
      {page === 'proyecto' && <ProjectManagementPage
        key={window.location.pathname}
        projectId={Number(window.location.pathname.split('/')[2]) || 1}
        isAdmin={role !== 'alumno'}
        onBack={() => navigate('proyectos')}
        onOpenCall={(callId) => navigate('proyectoConvocatoria', `/proyectos/${window.location.pathname.split('/')[2]}/convocatorias/${callId}`)}
      />}
      {page === 'proyectoConvocatoria' && <ProjectConvocationPage
        key={window.location.pathname}
        projectId={Number(window.location.pathname.split('/')[2]) || 1}
        callId={Number(window.location.pathname.split('/')[4]) || 1}
        onBack={() => navigate('proyecto', `/proyectos/${window.location.pathname.split('/')[2]}`)}
      />}
      {page === 'personas' && <PeoplePage onOpenPerson={(personId) => navigate('personaDetalle', `/personas/${personId}`)} onRegister={() => navigate('personaRegistro', '/personas/registrar')} />}
      {page === 'personaRegistro' && <PersonFormPage key={window.location.pathname} personId={/^\/personas\/\d+\/editar$/.test(window.location.pathname) ? Number(window.location.pathname.split('/')[2]) : undefined} onBack={() => navigate('personas')} />}
      {page === 'personaDetalle' && <PersonDetailPage personId={Number(window.location.pathname.split('/')[2]) || 1} onBack={() => navigate('personas')} onOpenProjects={() => navigate('personaCheckpoints', `/personas/${window.location.pathname.split('/')[2]}/checkpoints`)} onEdit={() => navigate('personaRegistro', `/personas/${window.location.pathname.split('/')[2]}/editar`)} />}
      {page === 'personaCheckpoints' && <PersonCheckpointsPage personId={Number(window.location.pathname.split('/')[2]) || 1} />}
      {page === 'auditoria' && <AuditPage personId={Number(window.location.pathname.split('/')[2]) || undefined} />}
      {page === 'checkpointsDuplicados' && <DuplicateCheckpointsPage />}
      {page === 'convocatorias' && <ConvocationsPage onOpen={(id) => navigate('convocatoriaAdmin', `/convocatorias/${id}`)} />}
      {page === 'convocatoriaAdmin' && <ConvocationAdminPage
        key={`${window.location.pathname}${window.location.search}`}
        callId={Number(window.location.pathname.split('/')[2]) || 1}
        mode={window.location.pathname.endsWith('/rubros') || window.location.pathname.endsWith('/editar') ? 'rubros' : new URLSearchParams(window.location.search).get('seccion') === 'proyectos' ? 'projects' : 'blocks'}
        onBack={() => navigate('convocatorias')}
        onOpenProgram={() => navigate('programa', `/convocatorias/${window.location.pathname.split('/')[2]}/programa`)}
        onNavigateMode={(mode) => navigate('convocatoriaAdmin', mode === 'blocks' ? `/convocatorias/${window.location.pathname.split('/')[2]}` : mode === 'projects' ? `/convocatorias/${window.location.pathname.split('/')[2]}?seccion=proyectos` : `/convocatorias/${window.location.pathname.split('/')[2]}/rubros`)}
        onOpenBlock={(blockId, data) => { setSelectedBlock({ id: blockId, data }); navigate('bloque', `/bloques/${blockId}`); }}
        onOpenRubro={(rubroId, data) => { setSelectedRubro({ id: rubroId, data }); navigate('rubro', `/rubros/${rubroId}`); }}
      />}
      {page === 'evaluatorBlocks' && <EvaluatorBlocksPage
        callId={Number(window.location.pathname.split('/')[2]) || 1}
        onOpenBlock={(blockId) => { setSelectedBlock(null); navigate('bloque', `/bloques/${blockId}`); }}
      />}
      {page === 'rubro' && <RubroDetailPage key={window.location.pathname} rubroId={Number(window.location.pathname.split('/')[2]) || 1} initialRubro={selectedRubro?.id === (Number(window.location.pathname.split('/')[2]) || 1) ? selectedRubro.data : undefined} />}
      {page === 'bloque' && <BlockDetailPage key={window.location.pathname} blockId={Number(window.location.pathname.split('/')[2]) || 1} initialBlock={selectedBlock?.id === (Number(window.location.pathname.split('/')[2]) || 1) ? selectedBlock.data : undefined} onAddProject={(selectedBlockId, block) => navigate('detalle', `/proyectos/registrar?bloque_id=${selectedBlockId}&bloque_nombre=${encodeURIComponent(`${block.title} · ${block.category}`)}`)} />}
      {page === 'programa' && <ProgramPage callId={Number(window.location.pathname.split('/')[2]) || 1} onRegisterProject={() => navigate('proyectos')} />}
      {page === 'bootcamp' && <BootcampPage key={window.location.pathname} projectId={Number(window.location.pathname.split('/')[2]) || 1} onNavigate={(projectId) => navigate('bootcamp', `/bootcamp/${projectId}`)} />}
      {page === 'grafo' && <GraphPage onOpenNode={(nodeId) => navigate('nodo', `/nodos/${nodeId}`)} />}
      {page === 'nodo' && <NodeDetailPage key={window.location.pathname} nodeId={Number(window.location.pathname.split('/')[2]) || 1} onBack={() => navigate('grafo', '/arbol')} onOpenActivity={(activityId) => navigate('actividad', `/actividades/editar/${activityId}`)} />}
      {page === 'talleres' && <WorkshopsPage key={window.location.pathname} report={window.location.pathname.startsWith('/talleres/reporte')} workshopId={Number(window.location.pathname.split('/')[3]) || undefined} />}
      {page === 'materias' && <SubjectsPage onSelect={openDetail} onNavigate={navigate} />}
      {page === 'departamentos' && <DepartmentsPage onNavigate={navigate} onSelect={openDetail} />}
      {page === 'academias' && <AcademiesPage departmentId={detailOrigin === 'departamentos' ? Number(window.location.pathname.split('/')[2]) : undefined} onNavigate={navigate} onSelect={openDetail} />}
      {page === 'academia' && <AcademyPage academyId={Number(window.location.pathname.split('/')[2])} onNavigate={navigate} onSelect={openDetail} />}
      {page === 'actividades' && (window.location.pathname.startsWith('/carriles') ? <LearningLanesPage query={search} onQueryChange={setSearch} onSelect={openDetail} isAdmin={window.location.pathname === '/carriles-admin'} /> : <ActivitiesPage query={search} onQueryChange={setSearch} onSelect={openDetail} onOpenActivity={(activityId, mode) => navigate('actividad', `/actividades/${mode === 'edit' ? 'editar' : 'ver'}/${activityId}`)} onOpenEvidence={(activityId, pendingOnly) => navigate('evidencias', `/actividades/evidencias/${activityId}${pendingOnly ? '?pendientes=true' : ''}`)} role={role} />)}
      {page === 'evidencias' && <EvidenceReviewPage key={window.location.pathname} groupId={detailOrigin === 'grupos' ? Number(window.location.pathname.split('/')[2]) || undefined : undefined} onNavigate={navigate} />}
      {page === 'recentEvidence' && <RecentEvidencePage onOpenCheckpoint={(checkpointId) => navigate('checkpointEval', `/checkpoints/${checkpointId}/card_evaluar`)} />}
      {page === 'grupos' && <GroupsPage onSelect={openDetail} onNavigate={navigate} />}
      {page === 'grupoActividades' && <GroupActivitiesPage key={window.location.pathname} groupId={Number(window.location.pathname.split('/')[2]) || 1} onNavigate={navigate} onSelect={openDetail} />}
      {page === 'grupoProyectos' && <GroupProjectsPage groupId={Number(window.location.pathname.split('/')[2]) || 1} onNavigate={navigate} />}
      {page === 'grupoCalificaciones' && <GroupGradesPage groupId={Number(window.location.pathname.split('/')[2]) || 1} onNavigate={navigate} />}
      {page === 'grupoEditar' && <GroupEditPage key={window.location.pathname} groupId={Number(window.location.pathname.split('/')[2]) || 1} onNavigate={navigate} />}
      {page === 'grupoPersona' && <GroupStudentCheckpointsPage
        key={window.location.pathname}
        groupId={Number(window.location.pathname.split('/')[2]) || 1}
        personId={Number(window.location.pathname.split('/')[4]) || 1}
        onOpenCheckpoint={(checkpointId) => navigate('checkpointEval', `/checkpoints/${checkpointId}/card_evaluar`)}
      />}
      {page === 'grupoProyecto' && <GroupProjectDetailPage
        key={window.location.pathname}
        groupId={Number(window.location.pathname.split('/')[2]) || 1}
        projectId={Number(window.location.pathname.split('/')[4]) || 1}
        onNavigate={navigate}
      />}
      {page === 'checkpointEval' && <CheckpointEvaluationPage checkpointId={Number(window.location.pathname.split('/')[2]) || 1} />}
      {page === 'studentClass' && <StudentClassPage groupId={Number(window.location.pathname.split('/')[2]) || 1} />}
      {page === 'temas' && <TopicManagementPage topicId={1} onOpenRoute={() => navigate('temaRuta', '/temas/1/ruta')} onOpenGraph={() => navigate('temaArbol', '/temas/1/arbol')} />}
      {page === 'temaDetalle' && <TopicManagementPage
        key={window.location.pathname}
        topicId={Number(window.location.pathname.split('/')[2]) || 1}
        onOpenRoute={() => navigate('temaRuta', `/temas/${window.location.pathname.split('/')[2]}/ruta`)}
       onOpenGraph={() => navigate('temaArbol', `/temas/${window.location.pathname.split('/')[2]}/arbol`)}
      />}
      {page === 'temaRuta' && <LearningRoutePage key={window.location.pathname} themeId={Number(window.location.pathname.split('/')[2]) || 1} />}
      {page === 'temaArbol' && <TopicTreePage key={window.location.pathname} themeId={Number(window.location.pathname.split('/')[2]) || 1} />}
      {page === 'actividad' && <ActivityDetail key={window.location.pathname} title={detailTitle} role={role} onBack={() => navigate(detailOrigin, detailBackPath || pathForPage(detailOrigin, role))} onEdit={() => navigate('actividad', `/actividades/editar/${activities.find((activity) => activity.title === detailTitle)?.id ?? 1}`)} onOpenEvidence={() => navigate('evidencias', `/actividades/evidencias/${activities.find((activity) => activity.title === detailTitle)?.id ?? 1}?pendientes=true`)} />}
      {page === 'detalle' && <ContentDetail title={detailTitle} origin={detailOrigin} role={role} onBack={() => {
        navigate(detailOrigin, detailBackPath || pathForPage(detailOrigin, role));
      }} onOpenActivities={() => navigate('actividades')} onOpenProject={(projectId) => navigate('proyecto', `/proyectos/${projectId}`)} onGroupNavigate={(section) => {
        const groupId = Number(window.location.pathname.split('/')[2]) || 1;
        const pages = { actividades: 'grupoActividades', proyectos: 'grupoProyectos', checkpoints: 'grupoCalificaciones', editar: 'grupoEditar' } as const;
        const suffixes = { actividades: 'actividades', proyectos: 'proyectos', checkpoints: 'checkpoints', editar: 'editar' } as const;
        navigate(pages[section], `/grupos/${groupId}/${suffixes[section]}`);
      }} onOpenGroupPerson={(personId) => {
        const groupId = Number(window.location.pathname.split('/')[2]) || 1;
        navigate('grupoPersona', `/grupos/${groupId}/personas/${personId}?pendientes=1`);
      }} />}
      {page === 'login' && <LoginPage onLogin={() => navigate('inicio')} onBack={() => navigate('landing')} />}
      {!isPublicPage && <footer className="app-footer"><span>Proyectalia</span><span>Un espacio para aprender, crear y compartir</span><button type="button" onClick={() => setMenuOpen(true)}><Settings size={14} /> Ajustes</button></footer>}
    </div>
  );
}

export default App;
