import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Check, ChevronRight, Clock3, FileText, Plus, Search, Users, X } from 'lucide-react';

type Person = {
  id: number;
  username: string;
  role: string;
  name: string;
  fullName: string;
  email: string;
  personalEmail: string;
  gitUser: string;
  code: string;
  bio: string;
};

const people: Person[] = [
  { id: 1, username: 'ana.lopez', role: 'Alumna', name: 'Ana', fullName: 'Ana López García', email: 'ana.lopez@alumnos.udg.mx', personalEmail: 'ana.lopez@example.com', gitUser: 'analopez', code: '224501234', bio: 'Estudiante interesada en tecnología educativa y diseño de experiencias de aprendizaje.' },
  { id: 2, username: 'diego.ruiz', role: 'Alumno', name: 'Diego', fullName: 'Diego Ruiz Hernández', email: 'diego.ruiz@alumnos.udg.mx', personalEmail: 'diego.ruiz@example.com', gitUser: 'druiz', code: '224501235', bio: 'Colabora en proyectos de software y sistemas de información.' },
  { id: 3, username: 'sofia.martin', role: 'Docente', name: 'Sofía', fullName: 'Sofía Martín Pérez', email: 'sofia.martin@academicos.udg.mx', personalEmail: 'sofia.martin@example.com', gitUser: 'smartin', code: 'DOC-031', bio: 'Docente y asesora de proyectos.' },
  { id: 4, username: 'luis.torres', role: 'Alumno', name: 'Luis', fullName: 'Luis Torres García', email: 'luis.torres@alumnos.udg.mx', personalEmail: 'luis.torres@example.com', gitUser: 'luistorres', code: '224501236', bio: 'Estudiante interesado en proyectos de tecnología y diseño.' },
  { id: 5, username: 'marco.diaz', role: 'Alumno', name: 'Marco', fullName: 'Marco Díaz', email: 'marco.diaz@alumnos.udg.mx', personalEmail: 'marco.diaz@example.com', gitUser: 'marcodiaz', code: '224501237', bio: 'Estudiante interesado en accesibilidad y diseño de espacios.' },
  { id: 6, username: 'valeria.cruz', role: 'Alumna', name: 'Valeria', fullName: 'Valeria Cruz', email: 'valeria.cruz@alumnos.udg.mx', personalEmail: 'valeria.cruz@example.com', gitUser: 'valeriacruz', code: '224501238', bio: 'Estudiante interesada en fotografía y comunicación digital.' },
  { id: 7, username: 'andrea.salas', role: 'Alumna', name: 'Andrea', fullName: 'Andrea Salas', email: 'andrea.salas@alumnos.udg.mx', personalEmail: 'andrea.salas@example.com', gitUser: 'andreasalas', code: '224501239', bio: 'Estudiante interesada en experiencias interactivas.' },
  { id: 8, username: 'carlos.medina', role: 'Alumno', name: 'Carlos', fullName: 'Carlos Medina', email: 'carlos.medina@alumnos.udg.mx', personalEmail: 'carlos.medina@example.com', gitUser: 'cmedina', code: '224501240', bio: 'Estudiante interesado en desarrollo de videojuegos.' },
];

type Convocation = {
  id: number;
  key: string;
  title: string;
  edition: string;
  description: string;
  active: boolean;
};

const seedCalls: Convocation[] = [
  { id: 1, key: 'PROY-2026', title: 'Encuentro de Proyectos CuGDL', edition: '2026', description: 'Presentación y evaluación de proyectos académicos de la comunidad CuGDL.', active: true },
  { id: 2, key: 'BOOT-2026', title: 'Bootcamp de Innovación', edition: '2026', description: 'Programa de acompañamiento y evaluación de proyectos de innovación.', active: false },
];

const projects = [
  { id: 1, title: 'Plataforma de aprendizaje colaborativo', key: 'PRY-026', summary: 'Una propuesta para facilitar el intercambio de conocimiento y el trabajo en equipo entre estudiantes.', tags: ['educación', 'web', 'comunidad'], people: ['Ana López', 'Diego Ruiz'] },
  { id: 2, title: 'Huerto inteligente para espacios escolares', key: 'PRY-024', summary: 'Sistema de monitoreo y recomendaciones para el cuidado de huertos en espacios educativos.', tags: ['IoT', 'sustentabilidad'], people: ['Sofía Martín', 'Luis Torres'] },
  { id: 3, title: 'Mapa accesible del campus', key: 'PRY-021', summary: 'Herramienta para encontrar espacios y rutas accesibles dentro del centro universitario.', tags: ['accesibilidad', 'mapas'], people: ['Marco Díaz'] },
];

const blocks = [
  { title: 'Lunes 24', category: 'Matutino', key: 'BLOQUE-1', start: '2026-11-24T09:00', end: '2026-11-24T13:00', date: 'Lunes 24 de noviembre · 9:00 a. m. – 1:00 p. m.', place: 'Aula de innovación', maxProjects: 50, projects: [projects[0], projects[1]] },
  { title: 'Martes 25', category: 'Vespertino', key: 'BLOQUE-2', start: '2026-11-25T15:00', end: '2026-11-25T19:00', date: 'Martes 25 de noviembre · 3:00 p. m. – 7:00 p. m.', place: 'Auditorio CuGDL', maxProjects: 50, projects: [projects[2]] },
];
export type BlockData = (typeof blocks)[number];

export type ConvocationRubric = { id: number; title: string; key?: string; category?: string; description: string; levels?: string[] };

const evaluationRubrics: ConvocationRubric[] = [
  { id: 1, title: 'Innovación', key: 'INN', description: 'Evalúa la novedad y pertinencia de la solución propuesta.', levels: ['★', '★★', '★★★', '★★★★', '★★★★★'] },
  { id: 2, title: 'Impacto', key: 'IMP', description: 'Valora los beneficios y alcance de los resultados.', levels: ['Inicial', 'En desarrollo', 'Consolidado'] },
];

const nodes = [
  { id: 1, title: 'Pensamiento computacional', x: 170, y: 145, color: '#06b6d4', description: 'Conceptos para analizar problemas y diseñar soluciones.' },
  { id: 2, title: 'Abstracción', x: 440, y: 80, color: '#8b5cf6', description: 'Identificar la información relevante de un problema.' },
  { id: 3, title: 'Diseño de algoritmos', x: 440, y: 210, color: '#22c55e', description: 'Representar una secuencia ordenada de pasos.' },
  { id: 4, title: 'Modelado de datos', x: 710, y: 145, color: '#f59e0b', description: 'Organizar entidades, atributos y relaciones.' },
];

const workshops = [
  { id: 1, title: 'Introducción a la impresión 3D', leader: 'Andrea Salas', interested: 18, description: 'Aprende los principios de diseño, preparación y fabricación de objetos con impresión 3D.', virtual: false },
  { id: 2, title: 'Diseño de videojuegos', leader: 'Carlos Medina', interested: 14, description: 'Explora el diseño de mecánicas, personajes y niveles para crear videojuegos.', virtual: true },
  { id: 3, title: 'Fotografía digital', leader: 'Valeria Cruz', interested: 11, description: 'Practica composición, iluminación y edición para contar historias con imágenes.', virtual: false },
];

const studentActivities = [
  { id: 1, title: 'Mapa de ideas y propósito', status: 'Evaluada', score: '8/10', due: '14 ago 2026', description: 'Explora tus intereses y habilidades mediante un diagrama de Ikigai. Al final, propone una forma de utilizar la tecnología para potenciar tu propósito.' },
  { id: 2, title: 'Abstracción de un problema cotidiano', status: 'Evaluada', score: '9/10', due: '18 ago 2026', description: 'Identifica un problema de tu entorno, describe sus elementos principales y plantea un modelo abstracto de una posible solución.' },
  { id: 3, title: 'Modelo de datos de ejemplo', status: 'Pendiente', score: '', due: '22 ago 2026', description: 'Modela las entidades, atributos y relaciones de un sistema de información de tu elección.' },
  { id: 4, title: 'Algoritmo para una situación cotidiana', status: 'Pendiente', score: '', due: '30 ago 2026', description: 'Diseña un algoritmo para resolver un problema cotidiano y representa los pasos de la solución.' },
];

export function PeoplePage({ onOpenPerson, onRegister }: { onOpenPerson: (personId: number) => void; onRegister: () => void }) {
  const [query, setQuery] = useState('');
  const [showProjects, setShowProjects] = useState(new URLSearchParams(window.location.search).get('proyectos') === 'true');
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [bulkSaved, setBulkSaved] = useState(false);
  const filteredPeople = useMemo(() => people.filter((person) => `${person.username} ${person.name} ${person.fullName} ${person.email}`.toLowerCase().includes(query.toLowerCase())), [query]);
  return <main className="p-4">
    <header className="p-4 flex gap-2 items-start max-w-5xl mx-auto w-full">
      <label className="flex-1 flex items-center gap-2 rounded border border-gray-700 bg-gray-800 px-3 text-gray-400"><Search size={16} /><input className="w-full bg-transparent px-1 py-2 text-gray-100 outline-none" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar persona..." /></label>
      <button type="button" className="inline-flex items-center gap-2 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 whitespace-nowrap" onClick={onRegister}><Plus size={16} /> Agregar</button>
    </header>
    <div className="px-4 text-right"><button type="button" className="bg-gray-700 text-gray-200 text-xs px-2 py-1 rounded" onClick={() => setShowProjects((current) => !current)}>{showProjects ? 'Ocultar proyectos' : 'Ver proyectos'}</button></div>
    <section className="text-white bg-slate-800 p-4 rounded-lg shadow-lg w-full mx-auto overflow-x-auto">
      <table className="table-auto w-full border-collapse border border-gray-700 text-gray-100">
        <thead><tr className="bg-slate-900">{['Username', 'Rol', 'Nombre corto', ...(showProjects ? ['Proyectos'] : []), 'Nombre completo', 'Correo', 'Correo personal', 'Código', 'GitUser'].map((heading) => <th className="border border-gray-700 px-4 py-2 text-left" key={heading}>{heading}</th>)}</tr></thead>
        <tbody>{filteredPeople.map((person) => <tr className="whitespace-nowrap hover:bg-slate-900/70" key={person.id}>
          <td className="border border-gray-700 px-4 py-2"><button type="button" className="text-cyan-300 hover:underline" onClick={() => onOpenPerson(person.id)}>{person.username}</button></td>
          <td className="border border-gray-700 px-4 py-2">{person.role}</td>
          <td className="border border-gray-700 px-4 py-2"><button type="button" className="text-cyan-300 hover:underline" onClick={() => onOpenPerson(person.id)}>{person.name}</button></td>
          {showProjects && <td className="max-w-sm overflow-hidden border border-gray-700 px-4 py-2"><div className="flex flex-wrap gap-2">{projects.filter((project) => project.people.some((name) => name.startsWith(person.name))).map((project) => <span className="rounded bg-gray-700 px-2 py-1 text-xs text-gray-200" key={project.id}>{project.title}</span>)}</div></td>}
          <td className="border border-gray-700 px-4 py-2">{person.fullName}</td><td className="border border-gray-700 px-4 py-2">{person.email}</td><td className="border border-gray-700 px-4 py-2">{person.personalEmail}</td><td className="border border-gray-700 px-4 py-2">{person.code}</td><td className="border border-gray-700 px-4 py-2">{person.gitUser}</td>
        </tr>)}</tbody>
      </table>
      {filteredPeople.length === 0 && <p className="p-6 text-center text-gray-400">Sin resultados.</p>}
    </section>
    {bulkSaved && <p className="saved-evidence mt-3" role="status">Archivo seleccionado. El registro masivo requiere el servidor de Proyectalia.</p>}
    <button type="button" className="mt-4 text-cyan-300 hover:underline" onClick={() => setBulkDialogOpen(true)}>Registrar en bulto</button>
    {bulkDialogOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setBulkDialogOpen(false); }}><section className="w-full max-w-lg rounded-md border-4 border-cyan-800 bg-cyan-900 text-white shadow-xl"><header className="flex items-center gap-2 bg-cyan-800 p-3"><h2 className="grow text-xl">Registrar personas en bulto</h2><button type="button" className="rounded-md px-2 py-1 hover:opacity-75" aria-label="Cerrar" onClick={() => setBulkDialogOpen(false)}><X size={20} /></button></header><form className="flex flex-col gap-3 p-4" onSubmit={(event) => { event.preventDefault(); setBulkDialogOpen(false); setBulkSaved(true); }}><label className="grid gap-2 text-sm">Archivo CSV<input type="file" name="personas" accept=".csv,text/csv" required className="w-full rounded-md bg-cyan-950 p-2" /></label><p className="text-xs text-cyan-100">La carga se simula localmente; no se envía el archivo.</p><div className="flex justify-end gap-2"><button type="button" className="rounded bg-cyan-950 px-4 py-2 hover:bg-cyan-800" onClick={() => setBulkDialogOpen(false)}>Cancelar</button><button type="submit" className="rounded bg-green-600 px-4 py-2 hover:bg-green-700">Registrar</button></div></form></section></div>}
  </main>;
}

export function PersonFormPage({ personId, onBack }: { personId?: number; onBack: () => void }) {
  const person = people.find((item) => item.id === personId);
  const [saved, setSaved] = useState(false);
  return <main className="p-4 mt-4">
    <button type="button" className="back-link mb-4" onClick={onBack}><ArrowLeft size={16} /> Volver a personas</button>
    <section className="text-white bg-slate-800 p-8 rounded-lg shadow-lg w-full max-w-3xl mx-auto">
      <form className="grid gap-4 md:grid-cols-2 items-end" onSubmit={(event) => { event.preventDefault(); setSaved(true); }}>
        <label className="grid gap-1 text-sm font-medium">Nombre completo<input maxLength={200} defaultValue={person?.fullName} placeholder="Miguel Hidalgo y Costilla" /></label>
        <label className="grid gap-1 text-sm font-medium">Nombre corto<input maxLength={30} minLength={3} defaultValue={person?.name} placeholder="Ej. Beni Juárez" /></label>
        <label className="grid gap-1 text-sm font-medium">Rol *<select required defaultValue={person?.role ?? 'Alumno'}><option>Alumno</option><option>Docente</option><option>Administrador</option></select></label>
        <label className="grid gap-1 text-sm font-medium">Correo institucional UdeG<input type="email" defaultValue={person?.email} /></label>
        <label className="grid gap-1 text-sm font-medium">Username (sin espacios)<input maxLength={30} minLength={2} defaultValue={person?.username} placeholder="Ej. beni.juarez01" /></label>
        <label className="grid gap-1 text-sm font-medium">Nueva contraseña<input type="password" minLength={8} autoComplete="new-password" /></label>
        <label className="grid gap-1 text-sm font-medium">Código de estudiante o maestro<input defaultValue={person?.code} /></label>
        <label className="grid gap-1 text-sm font-medium">Correo personal<input type="email" defaultValue={person?.personalEmail} /></label>
        <label className="grid gap-1 text-sm font-medium">Git User<input defaultValue={person?.gitUser} /></label>
        <label className="grid gap-1 text-sm font-medium md:col-span-2">Bio (semblanza)<textarea rows={4} defaultValue={person?.bio} /></label>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded">{person ? 'Guardar cambios' : 'Registrar'}</button>
        {saved && <p className="saved-evidence md:col-span-2" role="status">Formulario validado. La demostración no envía cambios al servidor.</p>}
      </form>
    </section>
  </main>;
}

export function PersonDetailPage({ personId, onBack, onOpenProjects, onEdit }: { personId: number; onBack: () => void; onOpenProjects: () => void; onEdit: () => void }) {
  const person = people.find((item) => item.id === personId) ?? people[0];
  return <main className="p-4 mt-4 mx-auto max-w-4xl">
    <button type="button" className="back-link mb-4" onClick={onBack}><ArrowLeft size={16} /> Volver a personas</button>
    <section className="bg-slate-800 rounded-lg p-6 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">{person.role.toUpperCase()}</p><h1 className="text-3xl font-bold">{person.name}</h1><p className="mt-1 text-gray-400">{person.fullName}</p></div><div className="flex flex-wrap gap-2"><button type="button" className="secondary-button" onClick={onEdit}>Editar datos</button><button type="button" className="primary-button" onClick={onOpenProjects}>Ver checkpoints</button></div></div>
      <details className="mt-6 text-gray-400" open><summary>Mis datos</summary><dl className="mt-3 grid gap-3 sm:grid-cols-2">{[['Nombre completo', person.fullName], ['Correo', person.email], ['Usuario', person.username], ['Código', person.code], ['Correo personal', person.personalEmail], ['Git User', person.gitUser]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="font-bold text-gray-300">{value}</dd></div>)}</dl></details>
      <div className="mt-6 border-t border-slate-700 pt-5"><h2 className="text-xl font-semibold">Bio (semblanza)</h2><p className="mt-2 text-gray-300">{person.bio}</p></div>
      <div className="mt-6 border-t border-slate-700 pt-5"><h2 className="text-xl font-semibold">Proyectos</h2>{projects.filter((project) => project.people.some((name) => name.startsWith(person.name))).map((project) => <article className="mt-3 rounded-lg bg-slate-700 p-4" key={project.id}><h3 className="font-semibold">{project.title}</h3><p className="mt-1 text-sm text-gray-300">{project.summary}</p></article>)}</div>
    </section>
  </main>;
}

export function PersonCheckpointsPage({ personId }: { personId: number }) {
  const person = people.find((item) => item.id === personId) ?? people[0];
  const entries = [
    { activity: 'Mapa de ideas y propósito', group: 'Programación · A · Vespertino', status: 'Evaluada', score: '8/10', submitted: '14 ago 2026' },
    { activity: 'Abstracción de un problema cotidiano', group: 'Programación · A · Vespertino', status: 'Evaluada', score: '9/10', submitted: '18 ago 2026' },
    { activity: 'Modelo de datos de ejemplo', group: 'Diseño de soluciones · B · Matutino', status: 'Pendiente de revisión', score: '—', submitted: '22 ago 2026' },
  ];
  return <main className="mx-auto w-full max-w-3xl space-y-4 p-4">
    <header className="rounded-lg bg-gray-800 p-4"><p className="eyebrow">CHECKPOINTS DEL ALUMNO</p><h1 className="text-xl font-medium text-white">{person.name} - Actividades</h1><p className="mt-1 text-sm text-gray-400">{person.fullName} · {person.email} · {person.username} · {person.code}</p><div className="mt-4 flex flex-wrap justify-around gap-4 text-sm text-gray-300"><p>Actividades entregadas: <strong className="text-white">3</strong></p><p>Actividades evaluadas: <strong className="text-white">2</strong></p><p>Calificación acumulada: <strong className="rounded bg-slate-700 px-2 py-1 text-lg text-white">17</strong></p></div></header>
    <p className="text-sm text-gray-400">Mostrando {entries.length} checkpoints.</p>
    {entries.map((entry) => <article className="rounded-lg bg-gray-800 p-4" key={entry.activity}><div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-lg font-medium text-white">{entry.activity}</h2><p className="mt-1 text-xs text-gray-400">{entry.group} · Entregada {entry.submitted}</p></div><span className={entry.score === '—' ? 'activity-score activity-score--empty' : 'activity-score'}>{entry.score}</span></div><p className="mt-3 text-sm text-gray-300">{entry.status === 'Evaluada' ? 'Evidencia de texto registrada por el estudiante.' : 'La evidencia está pendiente de revisión.'}</p>{entry.score !== '—' && <p className="mt-2 text-sm text-gray-400">Comentario: Buen trabajo, continúa desarrollando la explicación de tu solución.</p>}</article>)}
  </main>;
}

type RecentEvidence = { checkpointId: number; student: string; group: string; activity: string; submitted: string; kind: 'Texto' | 'Imagen' | 'PDF'; content: string; pending: boolean };

const recentEvidence: RecentEvidence[] = [
  { checkpointId: 501, student: 'Ana López', group: 'Programación · A', activity: 'Mapa de ideas y propósito', submitted: '2026-03-20 11:34', kind: 'Texto', content: 'Identifiqué el problema y propongo adaptar un aula con reservaciones digitales.', pending: true },
  { checkpointId: 502, student: 'Diego Ruiz', group: 'Programación · A', activity: 'Abstracción de un problema cotidiano', submitted: '2026-03-20 10:52', kind: 'PDF', content: 'abstraccion-problema.pdf', pending: true },
  { checkpointId: 503, student: 'Luis Torres', group: 'Diseño de soluciones · B', activity: 'Modelo de datos de ejemplo', submitted: '2026-03-19 16:08', kind: 'Texto', content: 'Las entidades principales son Usuario, Reserva y Espacio.', pending: false },
  { checkpointId: 504, student: 'Sofía Martín', group: 'Programación · A', activity: 'Algoritmo para una situación cotidiana', submitted: '2026-03-19 13:15', kind: 'Imagen', content: 'diagrama-algoritmo.png', pending: true },
];

export function RecentEvidencePage({ onOpenCheckpoint }: { onOpenCheckpoint: (checkpointId: number) => void }) {
  const [query, setQuery] = useState(new URLSearchParams(window.location.search).get('q') ?? '');
  const [onlyPending, setOnlyPending] = useState(['true', '1'].includes(new URLSearchParams(window.location.search).get('pendientes') ?? ''));
  const filtered = recentEvidence.filter((item) => (!onlyPending || item.pending) && `${item.student} ${item.group} ${item.activity} ${item.kind} ${item.content}`.toLowerCase().includes(query.toLowerCase()));
  const updateFilter = (pending: boolean) => {
    setOnlyPending(pending);
    const url = new URL(window.location.href);
    if (pending) url.searchParams.set('pendientes', 'true');
    else url.searchParams.delete('pendientes');
    window.history.replaceState(window.history.state, '', url);
  };
  return <main className="mx-auto w-full max-w-4xl space-y-4 p-4">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-cyan-300">Revisión de entregas</p><h1 className="mt-1 text-2xl font-semibold text-white">Evidencias recientes</h1></div><div className="flex gap-2"><button type="button" className={`rounded px-3 py-2 text-sm ${onlyPending ? 'bg-cyan-700 text-white' : 'bg-slate-700 text-gray-300'}`} onClick={() => updateFilter(true)}>Pendientes</button><button type="button" className={`rounded px-3 py-2 text-sm ${!onlyPending ? 'bg-cyan-700 text-white' : 'bg-slate-700 text-gray-300'}`} onClick={() => updateFilter(false)}>Todas</button></div></header>
    <label className="flex items-center gap-2 rounded border border-gray-700 bg-gray-800 px-3 text-gray-400"><Search size={16} /><input className="w-full bg-transparent py-2 text-gray-100 outline-none" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar alumno, grupo o actividad..." /></label>
    <p className="text-sm text-gray-400">Mostrando {filtered.length} {onlyPending ? 'evidencias pendientes de revisión' : 'evidencias'}.</p>
    <section className="space-y-3">{filtered.map((item) => <article className="rounded-lg border border-slate-700 bg-gray-800 p-4" key={item.checkpointId}><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-gray-400">{item.group} · {item.submitted}</p><h2 className="mt-1 text-lg font-semibold text-white">{item.activity}</h2><p className="text-sm text-cyan-200">{item.student}</p></div><span className={`rounded px-2 py-1 text-xs ${item.pending ? 'bg-amber-900/60 text-amber-200' : 'bg-emerald-900/60 text-emerald-200'}`}>{item.pending ? 'Revisión pendiente' : 'Evaluada'}</span></div><div className="mt-3 rounded bg-gray-900 p-3"><p className="text-xs uppercase text-gray-500">Evidencia · {item.kind}</p><p className="mt-1 whitespace-pre-wrap text-sm text-gray-300">{item.content}</p></div><div className="mt-3 flex justify-end"><button className="rounded bg-cyan-700 px-3 py-2 text-sm text-white hover:bg-cyan-600" type="button" onClick={() => onOpenCheckpoint(item.checkpointId)}>{item.pending ? 'Revisar' : 'Ver evaluación'}</button></div></article>)}</section>
    {filtered.length === 0 && <p className="rounded-lg border border-dashed border-slate-600 p-6 text-center text-sm text-gray-400">No hay evidencias que coincidan con los filtros.</p>}
    <p className="text-xs text-gray-500">Los registros se muestran con datos de demostración; no hay consulta ni eliminación en servidor.</p>
  </main>;
}

export function ConvocationsPage({ onOpen }: { onOpen: (id: number) => void }) {
  const [calls, setCalls] = useState(seedCalls);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const addCall = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setCalls((current) => [...current, { id: current.length + 1, title: String(form.get('titulo')), key: String(form.get('clave')), edition: String(form.get('edicion')), description: String(form.get('descripcion')), active: true }]);
    setDialogOpen(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };
  return <main className="mx-auto w-full max-w-7xl px-6 py-8">
    <div className="mb-6 flex items-center justify-between"><h1 className="text-2xl font-semibold text-white">Convocatorias</h1><button type="button" className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700" onClick={() => setDialogOpen(true)}>Agregar</button></div>
    {saved && <p className="saved-evidence mb-3" role="status">Convocatoria agregada a esta demostración local.</p>}
    <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-sm"><table className="min-w-full divide-y divide-gray-700 text-sm"><thead className="bg-gray-700"><tr>{['ID', 'Clave', 'Título', 'Edición', 'Registro', 'Descripción'].map((heading) => <th className="px-4 py-3 text-left font-semibold text-gray-200" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-gray-700">{calls.map((call) => <tr className="hover:bg-gray-700/60" key={call.id}><td className="px-4 py-3 text-gray-300">{call.id}</td><td className="px-4 py-3"><button className="text-cyan-300 hover:underline" onClick={() => onOpen(call.id)} type="button">{call.key}</button></td><td className="px-4 py-3"><button className="text-cyan-300 hover:underline" onClick={() => onOpen(call.id)} type="button">{call.title}</button></td><td className="px-4 py-3 text-gray-300">{call.edition}</td><td className={`px-4 py-3 ${call.active ? 'text-green-400' : 'text-red-400'}`}>{call.active ? 'Abierto' : 'Cerrado'}</td><td className="px-4 py-3 text-gray-300">{call.description}</td></tr>)}</tbody></table></div>
    {dialogOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialogOpen(false); }}><section className="w-full max-w-2xl rounded-xl border border-gray-700 bg-gray-800 text-gray-100 shadow-xl"><header className="flex items-center justify-between border-b border-gray-700 px-6 py-4"><h2 className="text-lg font-semibold">Nueva Convocatoria</h2><button type="button" className="px-2 py-1 text-gray-400 hover:text-white" onClick={() => setDialogOpen(false)}>✕</button></header><form onSubmit={addCall} className="space-y-4 px-6 py-5"><label className="grid gap-1 text-sm">Título<input name="titulo" required /></label><label className="grid gap-1 text-sm">Clave<input name="clave" required /></label><label className="grid gap-1 text-sm">Edición<input name="edicion" /></label><label className="grid gap-1 text-sm">Descripción<textarea name="descripcion" rows={4} /></label><div className="flex justify-end gap-2"><button type="button" className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700" onClick={() => setDialogOpen(false)}>Cancelar</button><button type="submit" className="rounded-lg bg-cyan-600 px-4 py-2 text-sm text-white hover:bg-cyan-700">Guardar</button></div></form></section></div>}
  </main>;
}

export function ConvocationAdminPage({ callId, mode, onBack, onOpenProgram, onNavigateMode, onOpenBlock, onOpenRubro }: {
  callId: number;
  mode: 'projects' | 'rubros' | 'blocks';
  onBack: () => void;
  onOpenProgram: () => void;
  onNavigateMode: (mode: 'projects' | 'rubros' | 'blocks') => void;
  onOpenBlock: (blockId: number, block: BlockData) => void;
  onOpenRubro: (rubroId: number, rubro: ConvocationRubric) => void;
}) {
  const call = seedCalls.find((item) => item.id === callId) ?? seedCalls[0];
  const [callInfo, setCallInfo] = useState(call);
  const [active, setActive] = useState(call.active);
  const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [dialog, setDialog] = useState<'edit' | 'rubro' | 'block' | 'blockEdit' | null>(null);
  const [rubrics, setRubrics] = useState(evaluationRubrics);
  const [customBlocks, setCustomBlocks] = useState(blocks);
  const [blockEditIndex, setBlockEditIndex] = useState<number | null>(null);
  const editedBlock = blockEditIndex === null ? null : customBlocks[blockEditIndex];
  const saveDemoForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (dialog === 'edit') {
      setCallInfo((current) => ({
        ...current,
        title: String(form.get('titulo')),
        key: String(form.get('clave')),
        edition: String(form.get('edicion')),
        description: String(form.get('descripcion')),
      }));
    }
    if (dialog === 'rubro') {
      setRubrics((current) => [...current, {
        id: Math.max(0, ...current.map((rubro) => rubro.id)) + 1,
        title: String(form.get('titulo')),
        key: String(form.get('clave') || 'CUSTOM'),
        category: String(form.get('categoria') || ''),
        description: String(form.get('descripcion')),
        levels: String(form.get('niveles') || '').split('\n').map((level) => level.trim()).filter(Boolean),
      }]);
    }
    if (dialog === 'block') {
      const start = String(form.get('fecha_ini'));
      const end = String(form.get('fecha_fin'));
      setCustomBlocks((current) => [...current, {
        title: String(form.get('titulo')),
        category: String(form.get('categoria') || 'General'),
        key: String(form.get('clave') || ''),
        start,
        end,
        date: `${new Date(start).toLocaleString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} – ${new Date(end).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`,
        place: String(form.get('lugar')),
        maxProjects: Number(form.get('max_proyectos')),
        projects: [],
      }]);
    }
    if (dialog === 'blockEdit' && blockEditIndex !== null) {
      const start = String(form.get('fecha_ini'));
      const end = String(form.get('fecha_fin'));
      const edits = {
        title: String(form.get('titulo')),
        category: String(form.get('categoria')),
        key: String(form.get('clave')),
        start,
        end,
        date: `${new Date(start).toLocaleString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} – ${new Date(end).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`,
        place: String(form.get('lugar')),
        maxProjects: Number(form.get('max_proyectos')),
      };
      setCustomBlocks((current) => current.map((block, index) => index === blockEditIndex ? { ...block, ...edits } : block));
    }
    setDialog(null);
    setBlockEditIndex(null);
    setSaved(true);
  };
  return <main className="flex w-full max-w-6xl flex-col gap-6 p-4 mx-auto">
    <header className="w-full rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-slate-100 shadow-xl"><p className="text-xs font-semibold uppercase tracking-widest text-cyan-300/90">Convocatoria</p><h1 className="mt-1 text-2xl font-extrabold text-white">{callInfo.title}</h1><p className="mt-2 text-sm text-slate-300">Clave: <b className="text-white">{callInfo.key}</b> · Edición: <b className="text-white">{callInfo.edition}</b></p><p className="mt-2 text-sm text-slate-300">{callInfo.description}</p><p className={`mt-2 text-sm font-medium ${active ? 'text-green-400' : 'text-red-400'}`}>El registro de proyectos está {active ? 'activado' : 'desactivado'}</p><nav className="mt-5 flex flex-wrap gap-2" aria-label="Secciones de convocatoria"><button type="button" className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === 'projects' ? 'bg-cyan-500 text-white' : 'bg-cyan-700 text-white hover:bg-cyan-600'}`} onClick={() => onNavigateMode('projects')}>Proyectos</button><button type="button" className="rounded-lg bg-cyan-700 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-600" onClick={onOpenProgram}>Programa</button><button type="button" className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === 'rubros' ? 'bg-cyan-500 text-white' : 'bg-cyan-700 text-white hover:bg-cyan-600'}`} onClick={() => onNavigateMode('rubros')}>Rubros</button><button type="button" className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-500" onClick={() => setDialog('edit')}>Editar info</button><button type="button" className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${active ? 'bg-rose-600 hover:bg-rose-500' : 'bg-emerald-600 hover:bg-emerald-500'}`} onClick={() => setActive((current) => !current)}>{active ? 'Desactivar' : 'Activar'}</button><button type="button" className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === 'blocks' ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-200'}`} onClick={() => onNavigateMode('blocks')}>Bloques</button><button type="button" className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200" onClick={onBack}>← Convocatorias</button></nav></header>
    {saved && <p className="saved-evidence" role="status">Cambios preparados en esta demostración local; no se han enviado al servidor.</p>}
    {mode === 'projects' && <section className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-xl font-bold text-white">Proyectos registrados</h2><button type="button" className="text-sm text-cyan-300 hover:underline" onClick={onOpenProgram}>Ver programa</button></div>{projects.map((project, index) => <article className="rounded-xl border border-slate-700 bg-slate-800/80 p-4" key={project.id}><div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-cyan-600/20 px-2 py-1 text-xs font-semibold text-cyan-300">{project.key}</span><h3 className="font-semibold text-white">{project.title}</h3></div><p className="mt-2 text-sm text-slate-300">{project.summary}</p><p className="mt-2 text-xs text-slate-400">{index === 0 ? 'Lunes 24 · Matutino' : 'Martes 25 · Vespertino'} · {project.people.join(' · ')}</p></article>)}</section>}
    {mode === 'rubros' && <section className="space-y-5"><div className="flex items-center justify-between"><div><h2 className="text-xl font-bold text-white">Rubros de evaluación</h2><p className="text-sm text-slate-300">Preguntas para evaluar proyectos por escala</p></div><button type="button" className="rounded-lg border border-cyan-600 px-4 py-2 text-sm text-cyan-300 hover:bg-cyan-700 hover:text-white" onClick={() => setDialog('rubro')}>Agregar rubro personalizado</button></div><div className="grid gap-4">{rubrics.map((rubro) => <article className="rounded-xl border border-slate-700 bg-slate-800/80 p-4" key={rubro.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-md bg-cyan-600/20 px-2 py-1 text-xs font-semibold text-cyan-300">{rubro.key ?? 'CUSTOM'}</span><h3 className="mt-2 text-base font-semibold text-white">{rubro.title}</h3>{rubro.category && <p className="text-xs text-cyan-200">{rubro.category}</p>}<p className="mt-1 text-sm text-slate-300">{rubro.description}</p></div><div className="flex gap-2"><button type="button" className="rounded-lg border border-rose-600/40 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-600/20" onClick={() => { setRubrics((current) => current.filter((item) => item.id !== rubro.id)); setSaved(true); }}>Quitar</button><button type="button" className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-600" onClick={() => onOpenRubro(rubro.id, rubro)}>Ver detalle</button></div></div>{rubro.levels && rubro.levels.length > 0 ? <ol className="mt-4 flex flex-wrap gap-2">{rubro.levels.map((level, index) => <li className="rounded border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm" key={index}>{index + 1}. {level}</li>)}</ol> : <p className="mt-4 text-sm italic text-slate-400">Este rubro admite respuesta abierta (sin escala numérica).</p>}</article>)}</div><h3 className="text-lg text-white">Otros rubros disponibles</h3><p className="text-sm text-slate-400">No hay otros rubros disponibles en la demostración.</p></section>}
    {mode === 'blocks' && <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold text-white">Bloques</h2><button type="button" className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500" onClick={() => { setBlockEditIndex(null); setDialog('block'); }}>Agregar bloque</button></div>
      <div className="flex flex-wrap gap-4">{customBlocks.map((block, index) => <article className="flex w-full max-w-sm flex-col rounded-xl border border-slate-700 bg-slate-800 p-4" key={`${block.title}-${index}`}>
        <h3 className="text-base font-bold text-cyan-300">{block.title} · {block.category}</h3><p className="mt-1 text-xs text-slate-300">{block.date}</p><p className="text-xs text-slate-300">{block.place}</p>
        <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={`rounded px-3 py-1.5 text-xs font-semibold text-white ${activeBlockIndex === index ? 'bg-emerald-700' : 'bg-indigo-600'}`} onClick={() => { setActiveBlockIndex(index); setSaved(true); }}>{activeBlockIndex === index ? 'Recargar' : 'Comenzar'}</button><button type="button" className="rounded bg-slate-600 px-3 py-1.5 text-xs font-semibold text-white" onClick={() => { setBlockEditIndex(index); setDialog('blockEdit'); }}>Editar</button><button type="button" className="rounded bg-slate-600 px-3 py-1.5 text-xs font-semibold text-white" onClick={() => onOpenBlock(index + 1, block)}>Asistencia</button></div>
        {activeBlockIndex === index && <p className="mt-2 text-xs text-emerald-300" role="status">Bloque activo para evaluadores.</p>}
        <ol className="mt-3 space-y-2 text-sm text-slate-200">{block.projects.map((project) => <li className="rounded border border-slate-600 bg-slate-700/60 px-3 py-2" key={project.id}>{project.title}</li>)}<li className="text-xs text-slate-300">Cupo máximo: {block.maxProjects}</li></ol>
      </article>)}</div>
    </section>}
    {dialog && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) { setDialog(null); setBlockEditIndex(null); } }}>
      <form className="w-full max-w-2xl space-y-4 rounded-xl border border-gray-700 bg-gray-800 p-6 text-gray-100" onSubmit={saveDemoForm}>
        <div className="flex items-center"><h2 className="grow text-lg font-semibold">{dialog === 'edit' ? 'Modificar convocatoria' : dialog === 'rubro' ? 'Agregar rubro personalizado' : dialog === 'blockEdit' ? 'Editar bloque horario' : 'Nuevo bloque horario'}</h2><button type="button" aria-label="Cerrar" className="rounded px-2 py-1 hover:bg-gray-700" onClick={() => { setDialog(null); setBlockEditIndex(null); }}>×</button></div>
        {dialog === 'edit' && <><label className="grid gap-1 text-sm">Título<input name="titulo" required defaultValue={callInfo.title} /></label><label className="grid gap-1 text-sm">Clave<input name="clave" required defaultValue={callInfo.key} /></label><label className="grid gap-1 text-sm">Edición<input name="edicion" defaultValue={callInfo.edition} /></label><label className="grid gap-1 text-sm">Descripción<textarea name="descripcion" rows={4} defaultValue={callInfo.description} /></label></>}
        {dialog === 'rubro' && <><label className="grid gap-1 text-sm">Título<input name="titulo" required placeholder="Musicalidad" /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Clave (opcional)<input name="clave" maxLength={4} placeholder="MS" /></label><label className="grid gap-1 text-sm">Categoría (opcional)<input name="categoria" /></label></div><label className="grid gap-1 text-sm">Descripción<textarea name="descripcion" rows={4} /></label><label className="grid gap-1 text-sm">Niveles<textarea name="niveles" placeholder="Un nivel por línea" /></label></>}
        {dialog === 'block' && <><label className="grid gap-1 text-sm">Título<input name="titulo" required placeholder="Ej. Lunes 24 matutino" /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Inicio del evento<input name="fecha_ini" type="datetime-local" required /></label><label className="grid gap-1 text-sm">Finalización<input name="fecha_fin" type="datetime-local" required /></label></div><label className="grid gap-1 text-sm">Lugar<input name="lugar" required /></label><label className="grid gap-1 text-sm">Máximo de proyectos que se pueden registrar<input name="max_proyectos" type="number" min="1" defaultValue="50" required /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Categoría<input name="categoria" placeholder="Ej. Matutino virtual" /></label><label className="grid gap-1 text-sm">Clave<input name="clave" placeholder="Ej. 13M" /></label></div></>}
        {dialog === 'blockEdit' && editedBlock && <><label className="grid gap-1 text-sm">Título para identificar este bloque horario<input name="titulo" required defaultValue={editedBlock.title} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Inicio del evento<input name="fecha_ini" type="datetime-local" required defaultValue={editedBlock.start} /></label><label className="grid gap-1 text-sm">Finalización<input name="fecha_fin" type="datetime-local" required defaultValue={editedBlock.end} /></label></div><label className="grid gap-1 text-sm">Lugar<input name="lugar" required defaultValue={editedBlock.place} /></label><label className="grid gap-1 text-sm">Máximo de proyectos que se pueden registrar<input name="max_proyectos" type="number" min="1" required defaultValue={editedBlock.maxProjects} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Categoría o modalidad<input name="categoria" defaultValue={editedBlock.category} /></label><label className="grid gap-1 text-sm">Clave<input name="clave" defaultValue={editedBlock.key} /></label></div></>}
        <div className="flex justify-end gap-2"><button type="button" className="rounded border border-gray-600 px-4 py-2 text-sm text-gray-300" onClick={() => { setDialog(null); setBlockEditIndex(null); }}>Cancelar</button><button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-sm text-white">Guardar</button></div>
      </form>
    </div>}
  </main>;
}

export function ProgramPage({ callId, isStudent, onRegisterProject }: { callId: number; isStudent: boolean; onRegisterProject: () => void }) {
  const call = seedCalls.find((item) => item.id === callId) ?? seedCalls[0];
  return <main className="flex w-full max-w-3xl flex-col gap-6 p-4 mx-auto">
    <header className="w-full rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-xl text-slate-100"><p className="text-xs uppercase tracking-widest text-cyan-300/90 font-semibold">Convocatoria</p><h1 className="mt-1 text-2xl font-extrabold text-white">{call.title}</h1><p className="mt-2 text-sm text-slate-300">Edición <b className="text-slate-100">{call.edition}</b></p><p className="mt-2 text-sm text-slate-300">{call.description}</p>{isStudent && call.active && <button className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500" type="button" onClick={onRegisterProject}>Registrar proyecto</button>}</header>
    <section className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-100"><strong className="text-amber-200">Aviso importante para expositores:</strong> llega 30 minutos antes del inicio para confirmar asistencia.</section>
    {blocks.map((block) => <article className="w-full bg-slate-800 border border-slate-700 rounded-xl shadow-lg p-4" key={block.title}><header className="mb-4"><h2 className="text-xl font-bold text-cyan-300">{block.title} · {block.category}</h2><p className="text-sm text-slate-300">{block.date}</p><p className="text-sm text-slate-300">{block.place}</p></header><div className="overflow-x-auto"><table className="w-full text-sm text-slate-200"><thead className="border-b border-slate-600"><tr><th className="text-left px-3 py-2">#</th><th className="text-left px-3 py-2">Proyecto</th></tr></thead><tbody className="divide-y divide-slate-700 text-lg">{block.projects.map((project, index) => <tr className="hover:bg-slate-700/30" key={project.id}><td className="pl-3 py-2 text-gray-400">{index + 1}</td><td className="px-3 py-2">{project.title}</td></tr>)}</tbody></table></div></article>)}
  </main>;
}

export function BootcampPage({ projectId, onNavigate }: { projectId: number; onNavigate: (projectId: number) => void }) {
  const project = projects.find((item) => item.id === projectId) ?? projects[0];
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const rubric = ['Presentación del problema', 'Innovación de la propuesta', 'Impacto y viabilidad'];
  return <main className="flex flex-col items-center justify-start grow w-full max-w-3xl gap-4 py-4 px-2 md:px-4 mx-auto text-slate-100">
    <p className="text-center"><b>Evaluación de proyectos · Presentación final</b><br /><i className="text-xs">Auditorio CuGDL · 28 de noviembre de 2026 · 9:00 a. m. – 1:00 p. m.</i></p>
    <section className="w-full rounded-lg border-2 border-slate-700 bg-slate-800 p-4 sm:p-6 shadow-lg">
      <div className="flex justify-between gap-2"><button type="button" className="px-4 py-2 bg-cyan-800 text-white rounded hover:bg-cyan-600" disabled={project.id <= 1} onClick={() => onNavigate(project.id - 1)}>← Anterior</button><button type="button" className="px-3 py-2 rounded-md bg-slate-900 font-bold text-gray-300 border-2 border-slate-600" onClick={() => setListOpen(true)}>Lista</button><button type="button" className="px-4 py-2 bg-cyan-800 text-white rounded hover:bg-cyan-600" disabled={project.id >= projects.length} onClick={() => onNavigate(project.id + 1)}>Siguiente →</button></div>
      <h1 className="mt-6 text-xl font-medium text-white"><small className="opacity-50">{project.id}.</small> {project.title}</h1><p className="mt-2 text-gray-300">{project.summary}</p><div className="mt-3 flex flex-wrap gap-2">{project.tags.map((tag) => <span className="bg-cyan-900 text-cyan-200 text-xs px-2 py-1 rounded" key={tag}>{tag}</span>)}</div><div className="mt-3 flex flex-wrap gap-2 text-xs">{project.people.map((person) => <span className="bg-gray-700 text-gray-200 px-2 py-1 rounded" key={person}><Users size={12} className="inline mr-1" />{person}</span>)}</div>
    </section>
    <section className="w-full rounded-lg border-2 border-slate-700 bg-slate-800 p-6 shadow-lg"><h2 className="text-lg font-bold mb-4">Evaluación del proyecto</h2><div className="space-y-6">{rubric.map((criterion, index) => <fieldset className="space-y-2" key={criterion}><legend className="mb-2 text-lg font-semibold">{criterion}</legend><div className="flex gap-3">{[1, 2, 3, 4, 5].map((score) => <label className="flex-1" key={score}><input className="peer sr-only" type="radio" name={`rubric-${index}`} checked={ratings[criterion] === score} onChange={() => setRatings((current) => ({ ...current, [criterion]: score }))} /><span className="block rounded bg-slate-700 px-3 py-2 text-center cursor-pointer peer-checked:bg-cyan-700 peer-checked:ring-2 peer-checked:ring-cyan-300">{score}</span></label>)}</div><p className="text-sm text-gray-400">{ratings[criterion] ? `Nivel seleccionado: ${ratings[criterion]}` : 'Seleccione...'}</p></fieldset>)}</div><label className="mt-6 grid gap-2">Comentario<textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={3000} rows={3} placeholder="Comentario para el proyecto..." className="w-full p-3 bg-slate-700 text-white rounded border border-slate-600" /></label><button type="button" className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 font-semibold text-white hover:bg-cyan-500" onClick={() => setSaved(true)}>Enviar evaluación</button>{saved && <p className="mt-3 text-amber-300" role="status">Evaluación preparada en la demostración; no se ha enviado al servidor. {rubric.map((criterion) => ratings[criterion] ? `${criterion}: ${ratings[criterion]}/5. ` : '').join('')}{comment && `Comentario: ${comment}`}</p>}</section>
    {listOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setListOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="bootcamp-project-list-title" className="w-full max-w-md rounded-lg border-2 border-slate-700 bg-slate-800 p-0 text-slate-100 shadow-lg"><div className="flex items-center gap-3 border-b border-slate-700 bg-slate-900 p-4"><h2 id="bootcamp-project-list-title" className="grow text-lg font-semibold">Lista de proyectos</h2><button type="button" aria-label="Cerrar" className="rounded-md bg-slate-700 px-3 py-1 hover:bg-cyan-800" onClick={() => setListOpen(false)}>×</button></div><ul className="divide-y divide-slate-700">{projects.map((item) => <li key={item.id}><button type="button" className={`flex w-full items-center gap-3 p-3 text-left hover:bg-slate-700 ${item.id === project.id ? 'text-cyan-300' : 'text-slate-100'}`} onClick={() => { setListOpen(false); onNavigate(item.id); }}><small className="w-5 text-right opacity-50">{item.id}.</small><span className="truncate">{item.title}</span></button></li>)}</ul></section></div>}
  </main>;
}

export function GraphPage({ onOpenNode }: { onOpenNode: (nodeId: number) => void }) {
  type GraphNode = (typeof nodes)[number];
  type GraphRelation = { id: number; source: number; target: number; label: string };
  type GraphSnapshot = { nodes: GraphNode[]; relations: GraphRelation[] };
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [tool, setTool] = useState<'Mover espacio' | 'Selector' | 'Agregar nodo' | 'Relacionar nodos'>('Mover espacio');
  const [graphNodes, setGraphNodes] = useState<GraphNode[]>(nodes);
  const [relations, setRelations] = useState<GraphRelation[]>([]);
  const [undoStack, setUndoStack] = useState<GraphSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<GraphSnapshot[]>([]);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState<{ x: number; y: number; originX: number; originY: number } | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addPosition, setAddPosition] = useState({ x: 450, y: 150 });
  const [relationOrigin, setRelationOrigin] = useState<number | null>(null);
  const [pendingRelation, setPendingRelation] = useState<{ source: number; target: number } | null>(null);
  const [relationLabel, setRelationLabel] = useState('');
  const [relationDialogOpen, setRelationDialogOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const visibleNodes = graphNodes.filter((node) => node.title.toLowerCase().includes(query.toLowerCase()));
  const selectedNode = graphNodes.find((node) => node.id === selected);
  const commitGraph = (nextNodes: GraphNode[], nextRelations: GraphRelation[]) => {
    setUndoStack((current) => [...current.slice(-29), { nodes: graphNodes, relations }]);
    setRedoStack([]);
    setGraphNodes(nextNodes);
    setRelations(nextRelations);
    setSaved(true);
  };
  const undo = () => {
    const previous = undoStack[undoStack.length - 1];
    if (!previous) return;
    setRedoStack((current) => [...current, { nodes: graphNodes, relations }]);
    setGraphNodes(previous.nodes);
    setRelations(previous.relations);
    setUndoStack((current) => current.slice(0, -1));
    setSaved(true);
  };
  const redo = () => {
    const next = redoStack[redoStack.length - 1];
    if (!next) return;
    setUndoStack((current) => [...current, { nodes: graphNodes, relations }]);
    setGraphNodes(next.nodes);
    setRelations(next.relations);
    setRedoStack((current) => current.slice(0, -1));
    setSaved(true);
  };
  const addNode = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('titulo')).trim();
    if (!title) return;
    const nextNode: GraphNode = {
      id: Math.max(0, ...graphNodes.map((node) => node.id)) + 1,
      title,
      x: addPosition.x,
      y: addPosition.y,
      color: '#06b6d4',
      description: '',
    };
    commitGraph([...graphNodes, nextNode], relations);
    setSelected(nextNode.id);
    setAddDialogOpen(false);
    setTool('Selector');
  };
  const addRelation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingRelation) return;
    const relation: GraphRelation = {
      id: Math.max(0, ...relations.map((item) => item.id)) + 1,
      ...pendingRelation,
      label: relationLabel.trim(),
    };
    commitGraph(graphNodes, [...relations, relation]);
    setRelationDialogOpen(false);
    setPendingRelation(null);
    setRelationOrigin(null);
    setRelationLabel('');
    setTool('Selector');
  };
  const handleCanvasClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (tool !== 'Agregar nodo') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 900;
    const y = ((event.clientY - bounds.top) / bounds.height) * 300;
    setAddPosition({
      x: (x - pan.x - 450) / zoom + 450,
      y: (y - pan.y - 150) / zoom + 150,
    });
    setAddDialogOpen(true);
  };
  const selectNode = (nodeId: number) => {
    if (tool === 'Relacionar nodos') {
      if (relationOrigin === null) {
        setRelationOrigin(nodeId);
        setSelected(nodeId);
      } else if (relationOrigin !== nodeId) {
        setPendingRelation({ source: relationOrigin, target: nodeId });
        setRelationDialogOpen(true);
      }
      return;
    }
    if (tool === 'Selector') setSelected(nodeId);
  };
  return <main className="relative min-h-[calc(100vh-7rem)] overflow-hidden bg-black px-4 pb-24 pt-20 text-white">
    <label className="absolute left-1/2 top-5 z-10 flex w-[min(30rem,calc(100%-2rem))] -translate-x-1/2 items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/90 p-2 text-slate-400 shadow-2xl"><Search size={16} /><input className="w-full bg-transparent px-2 py-1 text-sm text-gray-100 outline-none" type="search" placeholder="Buscar nodo..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
    <div className="mx-auto max-w-5xl overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
      <svg viewBox="0 0 900 300" className="min-w-[700px] w-full touch-none" role="img" aria-label="Grafo de rutas de aprendizaje" onClick={handleCanvasClick} onPointerDown={(event) => { if (tool === 'Mover espacio') setPanStart({ x: event.clientX, y: event.clientY, originX: pan.x, originY: pan.y }); }} onPointerMove={(event) => { if (!panStart) return; const bounds = event.currentTarget.getBoundingClientRect(); setPan({ x: panStart.originX + (event.clientX - panStart.x) * (900 / bounds.width), y: panStart.originY + (event.clientY - panStart.y) * (300 / bounds.height) }); }} onPointerUp={() => setPanStart(null)} onPointerCancel={() => setPanStart(null)}>
        <g transform={`translate(${pan.x} ${pan.y}) translate(450 150) scale(${zoom}) translate(-450 -150)`}>
          <g stroke="#475569" strokeWidth="2">{relations.map((relation) => { const source = graphNodes.find((node) => node.id === relation.source); const target = graphNodes.find((node) => node.id === relation.target); return source && target ? <g key={relation.id}><line x1={source.x} y1={source.y} x2={target.x} y2={target.y} /><text x={(source.x + target.x) / 2} y={(source.y + target.y) / 2 - 8} fill="#cbd5e1" stroke="none" textAnchor="middle" fontSize="12">{relation.label}</text></g> : null; })}</g>
          <g stroke="#475569" strokeWidth="2"><line x1="170" y1="145" x2="440" y2="80" /><line x1="170" y1="145" x2="440" y2="210" /><line x1="440" y1="80" x2="710" y2="145" /><line x1="440" y1="210" x2="710" y2="145" /></g>
          {visibleNodes.map((node) => <g key={node.id} data-node="true" role="button" tabIndex={0} aria-label={node.title} onClick={(event) => { event.stopPropagation(); selectNode(node.id); }} onDoubleClick={() => onOpenNode(node.id)} onKeyDown={(event) => { if (event.key === 'Enter') selectNode(node.id); }} className="cursor-pointer"><rect x={node.x - 100} y={node.y - 27} width="200" height="54" rx="14" fill={selected === node.id ? node.color : '#1e293b'} stroke={node.color} strokeWidth={selected === node.id ? 4 : 2} /><text x={node.x} y={node.y + 5} fill="white" textAnchor="middle" fontSize="14">{node.title}</text></g>)}
        </g>
      </svg>
    </div>
    {tool === 'Agregar nodo' && <p className="fixed bottom-20 left-1/2 z-10 -translate-x-1/2 rounded bg-slate-800/90 px-3 py-2 text-sm text-cyan-200">Haz clic en el espacio para colocar un nodo.</p>}
    {tool === 'Relacionar nodos' && <p className="fixed bottom-20 left-1/2 z-10 -translate-x-1/2 rounded bg-slate-800/90 px-3 py-2 text-sm text-cyan-200">{relationOrigin === null ? 'Selecciona el nodo de origen.' : 'Selecciona el nodo de destino.'}</p>}
    {selectedNode && tool === 'Selector' && <div className="fixed left-1/2 z-10 w-[min(25rem,calc(100%-2rem))] -translate-x-1/2 rounded-lg border border-slate-600 bg-slate-800 p-4 shadow-xl" style={{ bottom: 'max(9rem, 24vh)' }}><h2 className="font-semibold">{selectedNode.title}</h2><p className="mt-1 text-sm text-gray-300">{selectedNode.description}</p><div className="mt-3 flex gap-3"><button className="text-sm text-cyan-300 hover:underline" type="button" onClick={() => onOpenNode(selectedNode.id)}>Abrir nodo</button><button className="text-sm text-rose-300 hover:underline" type="button" onClick={() => { commitGraph(graphNodes.filter((node) => node.id !== selectedNode.id), relations.filter((relation) => relation.source !== selectedNode.id && relation.target !== selectedNode.id)); setSelected(null); }}>Eliminar nodo</button></div></div>}
    <div className="fixed bottom-5 left-1/2 z-10 flex max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-2xl border border-slate-600 bg-slate-800/90 px-3 py-2 shadow-2xl">
      {(['Mover espacio', 'Selector', 'Agregar nodo', 'Relacionar nodos'] as const).map((item) => <button key={item} type="button" title={item} aria-pressed={tool === item} className={`flex-none rounded-lg px-3 py-2 text-xs transition ${tool === item ? 'bg-cyan-700 text-white' : 'bg-slate-700 text-gray-200 hover:bg-slate-600'}`} onClick={() => setTool(item)}>{item}</button>)}
      <button type="button" title="Deshacer" disabled={!undoStack.length} className="flex-none rounded-lg bg-slate-700 px-3 py-2 text-xs text-gray-200 disabled:opacity-40" onClick={undo}>Deshacer</button>
      <button type="button" title="Rehacer" disabled={!redoStack.length} className="flex-none rounded-lg bg-slate-700 px-3 py-2 text-xs text-gray-200 disabled:opacity-40" onClick={redo}>Rehacer</button>
      <button type="button" title="Zoom -" className="flex-none rounded-lg bg-slate-700 px-3 py-2 text-xs text-gray-200" onClick={() => setZoom((current) => Math.max(0.5, current - 0.1))}>Zoom -</button>
      <button type="button" title="Zoom +" className="flex-none rounded-lg bg-slate-700 px-3 py-2 text-xs text-gray-200" onClick={() => setZoom((current) => Math.min(2, current + 0.1))}>Zoom +</button>
      <button type="button" title="AutoSave: cambios solo locales" className="flex-none rounded-lg bg-slate-700 px-3 py-2 text-xs text-gray-200" onClick={() => setSaved(true)}>AutoSave</button>
    </div>
    {saved && <p className="fixed right-3 top-3 z-10 rounded bg-slate-800/90 px-3 py-2 text-xs text-emerald-300" role="status">Cambios locales guardados para esta demostración.</p>}
    {addDialogOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><form role="dialog" aria-modal="true" aria-labelledby="add-node-title" className="w-full max-w-md space-y-4 rounded-lg border border-slate-600 bg-slate-800 p-5" onSubmit={addNode}><h2 id="add-node-title" className="text-xl font-semibold">Agregar nodo</h2><label className="grid gap-1 text-sm">Habilidad o conocimiento<input name="titulo" autoFocus required maxLength={100} /></label><div className="flex justify-end gap-2"><button type="button" className="rounded border border-slate-600 px-4 py-2 text-sm" onClick={() => { setAddDialogOpen(false); setTool('Selector'); }}>Cancelar</button><button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-sm font-semibold">Agregar</button></div></form></div>}
    {relationDialogOpen && pendingRelation && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><form role="dialog" aria-modal="true" aria-labelledby="relation-title" className="w-full max-w-md space-y-4 rounded-lg border border-slate-600 bg-slate-800 p-5" onSubmit={addRelation}><h2 id="relation-title" className="text-xl font-semibold">Crear relación</h2><p className="text-sm text-slate-300">{graphNodes.find((node) => node.id === pendingRelation.source)?.title} → {graphNodes.find((node) => node.id === pendingRelation.target)?.title}</p><label className="grid gap-1 text-sm">Texto de la relación<input value={relationLabel} onChange={(event) => setRelationLabel(event.target.value)} maxLength={100} /></label><div className="flex justify-end gap-2"><button type="button" className="rounded border border-slate-600 px-4 py-2 text-sm" onClick={() => { setRelationDialogOpen(false); setPendingRelation(null); setRelationOrigin(null); setTool('Selector'); }}>Cancelar</button><button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-sm font-semibold">Guardar</button></div></form></div>}
  </main>;
}

export function NodeDetailPage({ nodeId, onBack, onOpenActivity }: {
  nodeId: number;
  onBack: () => void;
  onOpenActivity: (activityId: number) => void;
}) {
  const node = nodes.find((item) => item.id === nodeId) ?? nodes[0];
  const [description, setDescription] = useState(node.description);
  const [activities, setActivities] = useState(() => studentActivities.slice(0, 2).map((activity) => ({
    id: activity.id,
    title: activity.title,
    summary: activity.description,
    localOnly: false,
  })));
  const [activityQuery, setActivityQuery] = useState('');
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialSummary, setMaterialSummary] = useState('');
  const [saved, setSaved] = useState('');
  const linkedActivityIds = new Set(activities.filter((activity) => !activity.localOnly).map((activity) => activity.id));
  const availableActivities = studentActivities.filter((activity) => !linkedActivityIds.has(activity.id)
    && activity.title.toLowerCase().includes(activityQuery.trim().toLowerCase()));
  const addMaterial = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActivities((current) => [...current, {
      id: Date.now(),
      title: materialTitle.trim(),
      summary: materialSummary.trim(),
      localOnly: true,
    }]);
    setMaterialTitle('');
    setMaterialSummary('');
    setSaved('Material agregado localmente. No se envió al servidor.');
  };
  return <main className="mx-auto w-full max-w-5xl p-4">
    <nav className="mb-4"><button className="text-blue-400 hover:text-blue-300" type="button" onClick={onBack}>← Volver al árbol</button></nav>
    <h1 className="mb-4 text-2xl">{node.title}</h1>
    <form onSubmit={(event) => { event.preventDefault(); setSaved('Descripción guardada localmente. No se envió al servidor.'); }}>
      <textarea className="mb-1 w-full resize-none rounded border border-gray-600 bg-gray-900 px-3 py-2 text-gray-100 outline-none focus:border-cyan-400" value={description} onChange={(event) => { setDescription(event.target.value); setSaved(''); }} maxLength={240} rows={4} placeholder="¿En qué consiste este nodo de aprendizaje?" />
      <button className="rounded-lg bg-cyan-600 px-4 py-2 text-white hover:bg-cyan-700" type="submit">Guardar</button>
    </form>
    {saved && <p className="saved-evidence mt-2" role="status">{saved}</p>}
    <h2 className="mb-4 mt-8 text-xl">Actividades de aprendizaje</h2>
    {activities.map((activity) => <article className="mb-4 rounded-lg bg-gray-800 p-4" key={activity.id}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        {activity.localOnly
          ? <h3 className="text-lg">{activity.title}</h3>
          : <button className="text-left text-lg text-cyan-200 hover:underline" type="button" onClick={() => onOpenActivity(activity.id)}>{activity.title}</button>}
        {!activity.localOnly && <button className="rounded bg-red-700 px-2 py-1 text-xs text-white hover:bg-red-600" type="button" onClick={() => {
          setActivities((current) => current.filter((item) => item.id !== activity.id));
          setSaved('Actividad desvinculada localmente.');
        }}>Desvincular</button>}
      </div>
      <p className="mt-1 text-sm text-gray-300">{activity.summary}</p>
    </article>)}
    <section className="mb-4 mt-8 rounded-lg bg-gray-800 p-4">
      <h3 className="mb-3 text-md font-medium text-white">Vincular actividad</h3>
      <label className="grid gap-2 text-sm text-gray-300">Buscar actividad
        <input className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-gray-100" type="search" value={activityQuery} onChange={(event) => setActivityQuery(event.target.value)} placeholder="Buscar actividad..." />
      </label>
      {activityQuery.trim() && (availableActivities.length > 0
        ? <ul className="mt-2 space-y-1 rounded border border-gray-600 bg-gray-900 p-2" aria-label="Actividades disponibles">{availableActivities.map((activity) => <li key={activity.id}><button className="w-full rounded px-2 py-2 text-left text-sm text-cyan-200 hover:bg-gray-800" type="button" onClick={() => {
          setActivities((current) => [...current, { id: activity.id, title: activity.title, summary: activity.description, localOnly: false }]);
          setActivityQuery('');
          setSaved('Actividad vinculada localmente.');
        }}>{activity.title}</button></li>)}</ul>
        : <p className="mt-2 text-sm text-gray-400">No hay actividades disponibles que coincidan.</p>)}
    </section>
    <section className="rounded-lg bg-gray-800 p-4">
      <h3 className="mb-3 text-md font-medium text-white">Agregar nuevo material o actividad</h3>
      <form className="space-y-3" onSubmit={addMaterial}>
        <label className="grid gap-1 text-sm text-gray-300">Título del material
          <input className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-gray-100" value={materialTitle} onChange={(event) => setMaterialTitle(event.target.value)} placeholder="Título del material..." required />
        </label>
        <label className="grid gap-1 text-sm text-gray-300">Resumen de la actividad
          <textarea className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-gray-100" value={materialSummary} onChange={(event) => setMaterialSummary(event.target.value)} maxLength={240} rows={3} placeholder="Resumen de la actividad..." />
        </label>
        <button className="rounded-lg bg-cyan-600 px-4 py-2 text-white hover:bg-cyan-700" type="submit">Agregar</button>
      </form>
    </section>
  </main>;
}

export function WorkshopsPage({ report, workshopId }: { report: boolean; workshopId?: number }) {
  return report ? <WorkshopReportPage workshopId={workshopId} /> : <StudentWorkshopsPage />;
}

function StudentWorkshopsPage() {
  const [interestIds, setInterestIds] = useState<number[]>([2]);
  const [availability, setAvailability] = useState<string[]>(['lun-09', 'mie-15']);
  const [message, setMessage] = useState('');
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const times = [
    { label: '7am - 9am', key: '07' },
    { label: '9am - 11am', key: '09' },
    { label: '11am - 1pm', key: '11' },
    { label: '1pm - 3pm', key: '13' },
    { label: '3pm - 5pm', key: '15' },
    { label: '5pm - 7pm', key: '17' },
  ];
  const selectedWorkshops = interestIds
    .map((id) => workshops.find((workshop) => workshop.id === id))
    .filter((workshop): workshop is (typeof workshops)[number] => workshop !== undefined);
  const availableWorkshops = workshops.filter((workshop) => !interestIds.includes(workshop.id));
  const addInterest = (workshopId: number) => {
    setInterestIds((current) => [...current, workshopId]);
    setMessage('Taller agregado a tus intereses en esta demostración local.');
  };
  const removeInterest = (workshopId: number) => {
    setInterestIds((current) => current.filter((id) => id !== workshopId));
    setMessage('Taller retirado de tus intereses en esta demostración local.');
  };
  const moveInterest = (workshopId: number, direction: -1 | 1) => {
    setInterestIds((current) => {
      const index = current.indexOf(workshopId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setMessage('Prioridad actualizada localmente.');
  };
  const toggleAvailability = (key: string) => {
    setAvailability((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
    setMessage('Disponibilidad actualizada localmente.');
  };

  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 text-gray-100">
    <div className="text-2xl font-semibold">¡Hola, <span className="text-cyan-300">Alex Rivera</span>! 👋</div>
    <section className="rounded-lg border border-slate-700 bg-slate-800 p-4 text-slate-300">Esta pequeña encuesta busca conocer en qué talleres de música y producción sonora está interesada la comunidad CuGDL para proponer nuevos horarios de algunos talleres ofertados este semestre.</section>
    <section>
      <h2 className="mb-3 text-xl font-semibold text-slate-200">1. ¿Qué talleres te interesan?</h2>
      <p className="mb-4 text-sm text-slate-400">Selecciona los talleres que te interesan del catálogo dando click en el corazón, comenzando por el que más te interesa. Solo se muestran talleres que están considerando un posible cambio de horario.</p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-700 bg-slate-800 p-4">
          <h3 className="mb-3 font-semibold text-slate-200">Talleres disponibles</h3>
          <div className="flex flex-col gap-2">
            {availableWorkshops.map((workshop) => <article className="rounded border border-slate-600 bg-slate-700/60 p-3 transition hover:bg-slate-700" key={workshop.id}>
              <div className="flex items-start justify-between gap-2">
                <button className="shrink-0 text-xl text-slate-400 transition hover:text-cyan-400" type="button" title="Agregar a mis intereses" aria-label={`Agregar ${workshop.title} a mis intereses`} onClick={() => addInterest(workshop.id)}>♡</button>
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-slate-100">{workshop.title}{workshop.virtual && <span className="text-sm text-slate-400"> (virtual)</span>}</h4>
                  <p className="text-sm text-slate-300">{workshop.leader}</p>
                  <details className="mt-2"><summary className="cursor-pointer text-xs text-cyan-400 hover:underline">Ver descripción</summary><p className="mt-1 text-sm text-slate-300">{workshop.description}</p></details>
                </div>
              </div>
            </article>)}
            {availableWorkshops.length === 0 && <p className="text-sm text-slate-400">Ya agregaste todos los talleres disponibles.</p>}
          </div>
        </section>
        <section className="rounded-lg border border-slate-700 bg-slate-800 p-4">
          <h3 className="mb-3 font-semibold text-slate-200">Mis talleres de interés</h3>
          <div className="flex flex-col gap-2">
            {selectedWorkshops.map((workshop, index) => <article className="rounded border border-cyan-700/50 bg-slate-700/40 p-3 transition hover:bg-slate-700/60" key={workshop.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex shrink-0 flex-col items-center gap-1">
                  <span className="relative inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-900/50 text-sm text-rose-300" aria-label={`Prioridad ${index + 1}`}>♥<span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">{index + 1}</span></span>
                  <button className="text-xs text-slate-400 hover:text-rose-400" type="button" title="Quitar" aria-label={`Quitar ${workshop.title}`} onClick={() => removeInterest(workshop.id)}>Quitar</button>
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-slate-100">{workshop.title}{workshop.virtual && <span className="text-sm text-slate-400"> (virtual)</span>}</h4>
                  <p className="text-sm text-slate-300">{workshop.leader}</p>
                  <details className="mt-2"><summary className="cursor-pointer text-xs text-cyan-400 hover:underline">Ver descripción</summary><p className="mt-1 text-sm text-slate-300">{workshop.description}</p></details>
                </div>
                <div className="flex shrink-0 gap-2">
                  {index > 0 && <button className="text-slate-400 hover:text-cyan-400" type="button" title="Subir" aria-label={`Subir ${workshop.title}`} onClick={() => moveInterest(workshop.id, -1)}>↑</button>}
                  {index < selectedWorkshops.length - 1 && <button className="text-slate-400 hover:text-cyan-400" type="button" title="Bajar" aria-label={`Bajar ${workshop.title}`} onClick={() => moveInterest(workshop.id, 1)}>↓</button>}
                </div>
              </div>
            </article>)}
            {selectedWorkshops.length === 0 && <p className="text-sm text-slate-400">Todavía no has agregado talleres de interés.</p>}
          </div>
          {selectedWorkshops.length > 1 && <p className="mt-2 text-sm text-slate-400">IMPORTANTE: Mueve lo que más te interesa a la parte superior.</p>}
        </section>
      </div>
    </section>
    <section>
      <h2 className="mb-3 text-xl font-semibold text-slate-200">2. Tu disponibilidad de horario</h2>
      <p className="text-sm text-slate-400">Indica en qué horarios podrías tomar talleres (que no se cruce con tus clases).</p>
      <p className="mb-4 text-sm text-slate-400">La <Check size={14} className="inline" /> significa que estás disponible en ese bloque horario.</p>
      <div className="overflow-x-auto">
        <div className="grid min-w-max grid-cols-[80px_repeat(6,minmax(64px,1fr))] gap-2 rounded-lg border border-slate-700 bg-slate-800 p-4 lg:min-w-0">
          <span />{days.map((day) => <strong className="text-center text-sm text-slate-300" key={day}>{day}</strong>)}
          {times.map(({ label, key: timeKey }) => <div className="contents" key={timeKey}>
            <strong className="py-2 text-center text-xs text-slate-400">{label}</strong>
            {days.map((day) => {
              const key = `${day.toLowerCase()}-${timeKey}`;
              const isAvailable = availability.includes(key);
              return <button className={`rounded border p-2 text-xs transition ${isAvailable ? 'border-cyan-500 bg-cyan-600 text-white' : 'border-slate-600 bg-slate-700 text-slate-300 hover:bg-slate-600'}`} type="button" key={`${day}-${timeKey}`} aria-label={`${day} ${label}: ${isAvailable ? 'disponible' : 'no disponible'}`} aria-pressed={isAvailable} onClick={() => toggleAvailability(key)}>{isAvailable && <Check size={15} className="mx-auto" />}</button>;
            })}
          </div>)}
        </div>
      </div>
    </section>
    {message && <p className="saved-evidence" role="status">{message} No se envió información al servidor.</p>}
    <section className="rounded-lg border border-emerald-600 bg-emerald-900/40 p-4 text-emerald-100">
      <h2 className="mb-2 text-xl font-semibold">3. ¡Gracias!</h2>
      <p className="mb-2 text-emerald-100/80">Tu participación es valiosa. Si personas interesadas en el mismo taller coinciden en disponibilidad de horario, se considerará abrir en ese espacio y te mandaremos correo para que te puedas inscribir.</p>
      <p className="text-emerald-100/80">Te agradecemos si compartes este formulario con más compañeros para que también puedan participar :D</p>
    </section>
    <section className="mt-6 text-xs leading-relaxed text-slate-400/90"><p>Nota: Este formulario es una encuesta para obtener información de talleres relacionados a la orientación de producción sonora para Creatividad Digital. No es parte ni está afiliado a la unidad de Cultura UdeG. Los talleres están abiertos a toda la comunidad estudiantil CuGDL y son parte de la convocatoria CuGDL TEX 2026B.</p></section>
  </main>;
}

function WorkshopReportPage({ workshopId }: { workshopId?: number }) {
  const [active, setActive] = useState<string | null>(() => workshops.find((workshop) => workshop.id === workshopId)?.title ?? null);
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const times = ['7am - 9am', '9am - 11am', '11am - 1pm', '1pm - 3pm', '3pm - 5pm', '5pm - 7pm'];
  const selectedWorkshop = workshops.find((workshop) => workshop.title === active);
  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4"><h1 className="text-2xl font-semibold text-white">Reporte de talleres</h1><div className="overflow-x-auto rounded-lg border border-slate-700 bg-slate-800/80"><table className="w-full border-collapse text-left text-sm text-slate-300"><thead className="bg-slate-900/70"><tr>{['Taller', 'Tallerista', 'Interesados', 'Acción'].map((heading) => <th className="px-3 py-2" key={heading}>{heading}</th>)}</tr></thead><tbody>{workshops.map((workshop) => <tr className="border-t border-slate-700 text-lg" key={workshop.id}><td className="px-3 py-3 text-white">{workshop.title}</td><td className="px-3 py-3 text-center">{workshop.leader}</td><td className="px-3 py-3 text-center">{workshop.interested}</td><td className="px-3 py-3 text-center"><button type="button" className="rounded bg-cyan-700 px-3 py-2 text-xs text-white hover:bg-cyan-600" onClick={() => setActive(workshop.title)}>Ver detalle</button></td></tr>)}</tbody></table></div>{active && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.currentTarget === event.target) setActive(null); }}><section className="w-full max-w-3xl rounded-lg border border-slate-700 bg-slate-800 p-5 text-slate-200"><div className="flex items-center"><h2 className="grow text-lg font-semibold">{active}</h2><button className="rounded px-2 py-1 text-gray-300 hover:bg-slate-700" type="button" aria-label="Cerrar" onClick={() => setActive(null)}>×</button></div><p className="mt-2 text-sm text-slate-400">Tallerista: {selectedWorkshop?.leader} · {selectedWorkshop?.interested} personas interesadas. Disponibilidad por bloque horario.</p><div className="mt-4 grid min-w-[650px] grid-cols-[90px_repeat(6,minmax(60px,1fr))] gap-2 overflow-x-auto"><span />{days.map((day) => <strong className="text-center text-xs text-slate-300" key={day}>{day}</strong>)}{times.map((time, row) => <div className="contents" key={time}><strong className="py-2 text-xs text-slate-400">{time}</strong>{days.map((day, column) => { const count = (row * 3 + column * 2 + (selectedWorkshop?.id ?? 1)) % 8; return <div key={`${day}-${time}`} className={`rounded border p-2 text-center text-xs ${count === 0 ? 'border-slate-600 bg-slate-700 text-slate-500' : 'border-green-700 bg-green-900 text-green-100'}`}>{count ? `${count} interesados` : '—'}</div>; })}</div>)}</div><button className="mt-4 rounded bg-slate-700 px-4 py-2 hover:bg-slate-600" type="button" onClick={() => setActive(null)}>Cerrar</button></section></div>}</main>;
}

const auditEvents = [
  { id: 1, personId: 1, person: 'Ana López García', type: 'persona.actualizada', date: '2026-03-20 10:42:18', data: { campo: 'correo_personal', anterior: 'ana@example.com', nuevo: 'ana.lopez@example.com' } },
  { id: 2, personId: 2, person: 'Diego Ruiz Hernández', type: 'proyecto.registrado', date: '2026-03-19 16:08:03', data: { proyecto_id: 24, titulo: 'Huerto inteligente para espacios escolares' } },
  { id: 3, personId: 1, person: 'Ana López García', type: 'checkpoint.evidencia', date: '2026-03-18 09:31:50', data: { checkpoint_id: 305, tipo: 'texto' } },
];

export function AuditPage({ personId }: { personId?: number }) {
  const [query, setQuery] = useState('');
  const events = auditEvents.filter((event) => (!personId || event.personId === personId) && `${event.type} ${event.person} ${JSON.stringify(event.data)}`.toLowerCase().includes(query.toLowerCase()));
  return <main className="mx-auto w-full max-w-3xl space-y-4 rounded p-4 shadow-lg">
    <h1 className="text-xl font-bold text-slate-100">Event Log{personId ? <span className="text-slate-400"> - {auditEvents.find((event) => event.personId === personId)?.person ?? `Persona ${personId}`}</span> : null}</h1>
    <label className="flex items-center gap-3"><input className="flex-1 rounded-md border border-slate-600 bg-slate-700 px-2 py-1 text-slate-100 placeholder-slate-400" type="search" placeholder="Filtrar por tipo de evento" value={query} onChange={(event) => setQuery(event.target.value)} /><Search size={16} className="text-slate-400" /></label>
    {events.map((event) => <article className="mt-4 rounded bg-slate-900 px-3 py-2 shadow-md" key={event.id}><div className="flex flex-wrap items-center gap-2"><strong className="grow">{event.type}</strong><span className="text-sm text-cyan-300">{event.person}</span><time className="text-sm">{event.date}</time></div><pre className="mt-2 whitespace-pre-wrap text-xs text-slate-400">{JSON.stringify(event.data, null, 2)}</pre></article>)}
    {events.length === 0 && <p className="rounded bg-slate-900 p-4 text-sm text-slate-400">No hay eventos que coincidan con el filtro.</p>}
  </main>;
}

export function RubroDetailPage({ rubroId, initialRubro: selectedRubro }: { rubroId: number; initialRubro?: ConvocationRubric }) {
  const defaultRubro = [
    { title: 'Innovación', key: 'INN', category: 'Propuesta', description: 'Evalúa la novedad y pertinencia de la solución.', levels: ['★', '★★', '★★★', '★★★★', '★★★★★'] },
    { title: 'Impacto', key: 'IMP', category: 'Resultados', description: 'Valora el alcance y beneficios del proyecto.', levels: ['Inicial', 'En desarrollo', 'Consolidado'] },
  ][(rubroId - 1) % 2];
  const initialRubro = selectedRubro ?? defaultRubro;
  const [title, setTitle] = useState(initialRubro.title);
  const [key, setKey] = useState(initialRubro.key ?? '');
  const [category, setCategory] = useState(initialRubro.category ?? '');
  const [description, setDescription] = useState(initialRubro.description);
  const [levels, setLevels] = useState(initialRubro.levels ?? []);
  const [draft, setDraft] = useState({ title, key, category, description, levels: [...levels] });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const openEditor = () => {
    setDraft({ title, key, category, description, levels: [...levels] });
    setDialogOpen(true);
  };
  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4">
    <article className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-slate-100 shadow-xl"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-cyan-300/90">Rubro</p><h1 className="mt-1 text-2xl font-extrabold">{title}</h1>{(key || category) && <p className="mt-2 text-sm text-slate-300">{key && <>Clave: <b>{key}</b></>}{key && category && ' · '}{category && <>Categoría: <b>{category}</b></>}</p>}<p className="mt-2 text-sm text-slate-300">{description}</p></div><button type="button" className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500" onClick={openEditor}>Editar rubro</button></div>{levels.length > 0 ? <div className="mt-5 space-y-2"><p className="text-xs uppercase tracking-wide text-slate-400">Escala ({levels.length} niveles)</p><ol className="space-y-2">{levels.map((level, index) => <li className="flex gap-3 rounded-lg border border-slate-700 bg-slate-900/50 px-3 py-2" key={`${level}-${index}`}><span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-700 px-2 text-xs font-bold">{index + 1}</span><span className="text-sm">{level}</span></li>)}</ol></div> : <p className="mt-5 text-sm italic text-slate-400">Este rubro admite respuesta abierta (sin escala numérica).</p>}</article>
    <section className="space-y-4 rounded-2xl border border-slate-700 bg-slate-800/70 p-5"><h2 className="text-xl font-bold">Estadísticas generales de valoraciones</h2>{levels.length ? levels.map((level, index) => <div key={`${level}-${index}`}><div className="mb-1 flex justify-between text-sm"><span>Nivel {index + 1}</span><span className="font-semibold">{[8, 15, 11, 6, 3][index] ?? 0}</span></div><div className="h-3 rounded bg-slate-700"><div className="h-3 rounded bg-cyan-500" style={{ width: `${[48, 90, 66, 36, 18][index] ?? 0}%` }} /></div></div>) : <p className="text-sm text-slate-400">Sin valoraciones registradas.</p>}</section>
    <section className="space-y-3"><h2 className="text-xl font-bold">Convocatorias donde se utiliza este rubro</h2>{seedCalls.map((call) => <article className="rounded-xl border border-slate-700 bg-slate-800/80 p-4" key={call.id}><h3 className="font-semibold text-white">{call.title}</h3><p className="text-sm text-slate-300">Clave: {call.key} · Edición: {call.edition}</p><p className="mt-2 text-sm text-slate-400">Sin valoraciones registradas en esta demostración.</p></article>)}</section>
    {saved && <p className="saved-evidence" role="status">Los cambios se guardaron solo en esta demostración.</p>}
    {dialogOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialogOpen(false); }}><form className="w-full max-w-2xl space-y-4 rounded-xl border border-gray-700 bg-gray-800 p-6 text-gray-100" onSubmit={(event) => { event.preventDefault(); setTitle(draft.title); setKey(draft.key); setCategory(draft.category); setDescription(draft.description); setLevels(draft.levels); setDialogOpen(false); setSaved(true); }}><div className="flex items-center"><h2 className="grow text-lg font-semibold">Editar rubro</h2><button type="button" aria-label="Cerrar" onClick={() => setDialogOpen(false)}><X size={20} /></button></div><label className="grid gap-1 text-sm">Título<input required value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Clave<input value={draft.key} onChange={(event) => setDraft((current) => ({ ...current, key: event.target.value }))} /></label><label className="grid gap-1 text-sm">Categoría<input value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} /></label></div><label className="grid gap-1 text-sm">Descripción<textarea rows={4} value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} /></label><div className="space-y-2"><p className="text-sm">Niveles</p>{draft.levels.map((level, index) => <div className="flex items-center gap-2" key={index}><span className="min-w-6 rounded-full bg-slate-700 px-2 py-1 text-center text-xs">{index + 1}</span><input aria-label={`Nivel ${index + 1}`} className="flex-1" value={level} onChange={(event) => setDraft((current) => ({ ...current, levels: current.levels.map((item, itemIndex) => itemIndex === index ? event.target.value : item) }))} /><button type="button" aria-label={`Quitar nivel ${index + 1}`} className="rounded border border-gray-600 px-2 py-1 text-xs" onClick={() => setDraft((current) => ({ ...current, levels: current.levels.filter((_, itemIndex) => itemIndex !== index) }))}>Quitar</button></div>)}<button type="button" className="rounded border border-cyan-600 px-3 py-2 text-sm text-cyan-300" onClick={() => setDraft((current) => ({ ...current, levels: [...current.levels, ''] }))}>Agregar nivel</button></div><div className="flex justify-end gap-2"><button type="button" className="rounded border border-gray-600 px-4 py-2 text-sm" onClick={() => setDialogOpen(false)}>Cancelar</button><button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-sm">Guardar</button></div></form></div>}
  </main>;
}

export function BlockDetailPage({ blockId, initialBlock, onAddProject }: { blockId: number; initialBlock?: BlockData; onAddProject: (blockId: number, block: BlockData) => void }) {
  type BlockEdit = { title: string; category: string; key: string; start: string; end: string; place: string; maxProjects: number };
  const [blockIndex, setBlockIndex] = useState(initialBlock ? blockId - 1 : (blockId - 1) % blocks.length);
  const block = initialBlock ?? blocks[blockIndex % blocks.length];
  const [blockEdits, setBlockEdits] = useState<Record<number, BlockEdit>>({});
  const [orderedProjects, setOrderedProjects] = useState(block.projects);
  const [attended, setAttended] = useState<Record<number, boolean>>({});
  const [presented, setPresented] = useState<Record<number, boolean>>({});
  const [active, setActive] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const editedBlock = blockEdits[blockIndex];
  const place = editedBlock?.place ?? block.place;
  const date = editedBlock
    ? `${new Date(editedBlock.start).toLocaleString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} – ${new Date(editedBlock.end).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`
    : block.date;
  const maxProjects = editedBlock?.maxProjects ?? block.maxProjects;
  const moveProject = (projectIndex: number, direction: -1 | 1) => {
    const targetIndex = projectIndex + direction;
    if (targetIndex < 0 || targetIndex >= orderedProjects.length) return;
    setOrderedProjects((current) => {
      const next = [...current];
      [next[projectIndex], next[targetIndex]] = [next[targetIndex], next[projectIndex]];
      return next;
    });
    setSaved(true);
  };
  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4">
    <header className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-slate-100 shadow-xl"><p className="text-xs font-semibold uppercase tracking-widest text-cyan-300/90">Convocatoria</p><h1 className="mt-1 text-2xl font-extrabold">Encuentro de Proyectos CuGDL</h1><p className="mt-2 text-sm text-slate-300">Clave: PROY-2026 · Edición: 2026</p><div className="mt-4 flex flex-wrap gap-2">{blocks.map((item, index) => { const edits = blockEdits[index]; return <button type="button" className={`rounded-lg px-4 py-2 text-sm font-semibold ${blockIndex === index ? 'bg-cyan-600 text-white' : 'bg-slate-700 text-slate-200'}`} key={item.title} onClick={() => { setBlockIndex(index); setOrderedProjects(item.projects); setAttended({}); setPresented({}); setActive(false); setSaved(false); }}>{edits?.title ?? item.title} · {edits?.category ?? item.category}</button>; })}{initialBlock && blockIndex >= blocks.length && <span className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white">{editedBlock?.title ?? initialBlock.title} · {editedBlock?.category ?? initialBlock.category}</span>}</div><p className="mt-4 text-sm text-slate-300">{date} · {place}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" className={`rounded px-3 py-1.5 text-xs font-semibold ${active ? 'bg-emerald-700' : 'bg-indigo-600'}`} onClick={() => { setActive(true); setSaved(true); }}>{active ? 'Recargar bloque activo' : 'Comenzar bloque'}</button><button type="button" className="rounded bg-slate-600 px-3 py-1.5 text-xs font-semibold hover:bg-slate-500" onClick={() => setEditOpen(true)}>Editar bloque</button>{active && <span className="self-center text-sm text-emerald-300" role="status">Bloque activo para evaluadores.</span>}</div></header>
    <section className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-800 p-4"><table className="w-full text-sm text-slate-200"><thead className="border-b border-slate-600"><tr>{['#', 'Asistió', 'Título', 'Presentó', 'Presentación', 'Orden'].map((heading) => <th className="px-3 py-2 text-left font-semibold" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-700">{orderedProjects.map((project, index) => <tr className="hover:bg-slate-700/30" key={project.id}><td className="py-2 pl-3 text-gray-400">{index + 1}</td><td className="py-2 text-center"><input aria-label={`${project.title}: asistió`} type="checkbox" checked={attended[project.id] ?? false} onChange={(event) => { setAttended((current) => ({ ...current, [project.id]: event.target.checked })); setSaved(true); }} /></td><td className="px-3 py-2 font-semibold"><a className="hover:underline" href={`/proyectos/${project.id}`}>{project.title}</a></td><td className="px-3 py-2 text-center"><input aria-label={`${project.title}: presentó`} type="checkbox" checked={presented[project.id] ?? false} onChange={(event) => { setPresented((current) => ({ ...current, [project.id]: event.target.checked })); setSaved(true); }} /></td><td className="px-3 py-2 text-center text-slate-400">Sin presentación</td><td className="px-3 py-2 text-center"><button type="button" aria-label={`Subir ${project.title}`} className="rounded bg-slate-600 px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-40" disabled={index === 0} onClick={() => moveProject(index, -1)}>↑</button> <button type="button" aria-label={`Bajar ${project.title}`} className="rounded bg-slate-600 px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-40" disabled={index === orderedProjects.length - 1} onClick={() => moveProject(index, 1)}>↓</button></td></tr>)}</tbody></table><p className="mt-3 text-xs text-slate-300">Cupo máximo: {maxProjects}</p><button type="button" className="mt-2 inline-block rounded-md bg-slate-700 px-3 py-2 text-xs transition-colors hover:bg-slate-600" onClick={() => onAddProject(blockIndex + 1, block)}>+ Agregar proyecto</button></section>
    {saved && <p className="saved-evidence" role="status">Cambios preparados en la demostración local; no se han enviado al servidor.</p>}
    {editOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditOpen(false); }}><form className="w-full max-w-2xl space-y-4 rounded-xl border border-gray-700 bg-gray-800 p-6 text-gray-100" role="dialog" aria-modal="true" aria-labelledby="edit-block-title" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const nextBlock: BlockEdit = { title: String(form.get('titulo')), category: String(form.get('categoria')), key: String(form.get('clave')), start: String(form.get('fecha_ini')), end: String(form.get('fecha_fin')), place: String(form.get('lugar')), maxProjects: Number(form.get('max_proyectos')) }; setBlockEdits((current) => ({ ...current, [blockIndex]: nextBlock })); setEditOpen(false); setSaved(true); }}><div className="flex items-center"><h2 id="edit-block-title" className="grow text-lg font-semibold">Editar bloque horario</h2><button type="button" aria-label="Cerrar" className="rounded px-2 py-1 hover:bg-gray-700" onClick={() => setEditOpen(false)}>×</button></div><label className="grid gap-1 text-sm">Título para identificar este bloque horario<input name="titulo" required defaultValue={editedBlock?.title ?? block.title} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Inicio del evento<input name="fecha_ini" type="datetime-local" required defaultValue={editedBlock?.start ?? block.start} /></label><label className="grid gap-1 text-sm">Finalización del evento<input name="fecha_fin" type="datetime-local" required defaultValue={editedBlock?.end ?? block.end} /></label></div><label className="grid gap-1 text-sm">Lugar<input name="lugar" required defaultValue={editedBlock?.place ?? block.place} /></label><label className="grid gap-1 text-sm">Máximo de proyectos que se pueden registrar<input name="max_proyectos" type="number" min="1" required defaultValue={editedBlock?.maxProjects ?? block.maxProjects} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-sm">Categoría o modalidad<input name="categoria" defaultValue={editedBlock?.category ?? block.category} /></label><label className="grid gap-1 text-sm">Clave<input name="clave" defaultValue={editedBlock?.key ?? block.key} /></label></div><div className="flex justify-end gap-2"><button type="button" className="rounded border border-gray-600 px-4 py-2 text-sm" onClick={() => setEditOpen(false)}>Cancelar</button><button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-sm">Guardar</button></div></form></div>}
  </main>;
}

export function DuplicateCheckpointsPage() {
  const [visible, setVisible] = useState(true);
  return <main className="flex flex-col items-center justify-start gap-6 p-6 text-slate-100"><section className="w-full max-w-6xl rounded-lg border-2 border-cyan-400 bg-slate-800 p-4 shadow-lg"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h1 className="text-lg font-semibold text-cyan-300">Checkpoints duplicados</h1><button type="button" className="rounded bg-red-600 px-3 py-2 text-sm font-medium hover:bg-red-500" onClick={() => setVisible(false)}>Eliminar duplicados</button></div>{visible ? <div className="overflow-auto rounded-md border border-slate-700"><table className="min-w-full bg-slate-900/40 text-left text-sm"><thead className="text-cyan-300"><tr>{['CheckpointID', 'GrupoID', 'PersonaID', 'ActividadID', 'AsignadoPor', 'Puntos', 'ProyectoID'].map((heading) => <th className="whitespace-nowrap px-3 py-2 font-semibold" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-700"><tr>{['305', '2', '1', '14', '3', '8', '24'].map((value, index) => <td className="whitespace-nowrap px-3 py-2" key={index}>{value}</td>)}</tr><tr>{['306', '2', '1', '14', '3', '—', '24'].map((value, index) => <td className="whitespace-nowrap px-3 py-2" key={index}>{value}</td>)}</tr></tbody></table></div> : <p className="text-sm text-amber-300" role="status">Los duplicados se ocultaron en esta demostración; no se eliminaron datos reales.</p>}</section></main>;
}

export function TimerPage() {
  const [remaining, setRemaining] = useState(180);
  const [running, setRunning] = useState(false);
  const remainingRef = useRef(180);
  const totalSeconds = Math.ceil(remaining);
  const display = `${String(Math.floor(totalSeconds / 60)).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`;

  useEffect(() => {
    if (!running) return undefined;
    let lastTick = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      remainingRef.current = Math.max(0, remainingRef.current - (now - lastTick) / 1000);
      lastTick = now;
      setRemaining(remainingRef.current);
      if (remainingRef.current === 0) setRunning(false);
    }, 100);
    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        setRunning((current) => remainingRef.current > 0 && !current);
      } else if (event.code === 'Escape' || event.key.toLowerCase() === 'r') {
        event.preventDefault();
        remainingRef.current = 180;
        setRemaining(180);
        setRunning(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const reset = () => {
    remainingRef.current = 180;
    setRemaining(180);
    setRunning(false);
  };
  return <main className="flex h-screen w-screen overflow-hidden bg-zinc-950 font-mono text-zinc-100">
    <button type="button" className="group flex w-1/4 flex-col items-center justify-center gap-2 border-r border-zinc-800 bg-zinc-900 transition-colors hover:bg-zinc-800 active:bg-zinc-700" onClick={reset}><span className="text-sm font-bold uppercase tracking-widest text-zinc-500 transition-colors group-hover:text-zinc-300">Reset (R)</span><span className="text-3xl text-zinc-500 group-hover:text-zinc-300" aria-hidden="true">↻</span></button>
    <div className="flex w-1/2 items-center justify-center px-4"><div className={`text-center font-black leading-none tracking-tighter tabular-nums transition-colors ${remaining === 0 ? 'animate-pulse text-red-500' : 'text-zinc-100'}`} style={{ fontSize: 'min(25vw, 35vh)' }} role="timer" aria-label={`${display} restantes`}>{display}</div></div>
    <button type="button" className={`group flex w-1/4 flex-col items-center justify-center gap-2 border-l border-zinc-800 transition-colors ${running ? 'bg-amber-950/20 hover:bg-amber-900/30 active:bg-amber-900/50' : 'bg-emerald-950/30 hover:bg-emerald-900/40 active:bg-emerald-900/60'}`} onClick={() => setRunning((current) => remainingRef.current > 0 && !current)}><span className={`text-sm font-bold uppercase tracking-widest transition-colors ${running ? 'text-amber-400 group-hover:text-amber-300' : 'text-emerald-400 group-hover:text-emerald-300'}`}>{running ? 'Pause' : remaining < 180 ? 'Resume' : 'Start'}</span><span className={`text-3xl ${running ? 'text-amber-400' : 'text-emerald-400'}`} aria-hidden="true">{running ? 'Ⅱ' : '▷'}</span></button>
  </main>;
}

export function RugdlFormPage() {
  const [submitted, setSubmitted] = useState(false);
  return <main className="min-h-screen text-white"><div className="mx-auto max-w-6xl px-6 py-12 md:py-16"><header className="mb-12 text-center"><img className="mx-auto h-32 w-32" src="/assets/img/logo/logo-proyectalia-cuadrado-128.png" alt="Proyectalia" /><h1 className="mt-5 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-5xl font-bold text-transparent md:text-7xl">Audiciones RuGDL</h1><p className="mt-4 text-xl text-slate-300 md:text-2xl">Formulario de inscripción para audiciones</p></header><form className="mx-auto max-w-3xl space-y-6 rounded-xl border border-slate-800 bg-slate-900 p-6" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}><label className="grid gap-1 text-sm font-medium">Nombre o pseudónimo<input name="nombre" maxLength={200} required /></label><label className="grid gap-1 text-sm font-medium">Matrícula (código de estudiante)<input name="matricula" maxLength={50} required pattern="[0-9]*" inputMode="numeric" /></label><label className="grid gap-1 text-sm font-medium">Correo<input name="correo" type="email" required /></label><label className="grid gap-1 text-sm font-medium">Carrera<select name="programa_id" required defaultValue=""><option value="" disabled>Seleccione...</option>{['Ciencias Computacionales', 'Diseño y Comunicación', 'Innovación Educativa'].map((program, index) => <option value={index + 1} key={program}>{program}</option>)}</select></label><label className="grid gap-1 text-sm font-medium">Turno<select name="turno" required defaultValue=""><option value="" disabled>Seleccione...</option><option value="matutino">Matutino</option><option value="vespertino">Vespertino</option></select></label><label className="grid gap-1 text-sm font-medium">Disciplina artística<input name="disciplina_artistica" maxLength={100} required /></label><label className="grid gap-1 text-sm font-medium">Sube tu pista (mp3/wav)<input name="pista" type="file" accept=".mp3,.wav,audio/mpeg,audio/wav" /></label><label className="grid gap-1 text-sm font-medium">Descripción de lo que vas a presentar<textarea name="descripcion" rows={4} maxLength={500} required /></label><label className="grid gap-1 text-sm font-medium">Notas o consideraciones adicionales<textarea name="notas" rows={3} maxLength={300} /></label><div className="space-y-2 text-sm text-slate-300"><p>Importante: si vas a reproducir una pista de audio durante tu audición, debes subirla en este formulario. Si llevas el archivo en un enlace o USB, podría ser necesario mover tu audición al final.</p><p>La actuación debe tener una duración máxima de 3 minutos.</p></div><div className="text-center"><button type="submit" className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-4 font-semibold text-white shadow-lg transition hover:scale-105 hover:from-blue-600 hover:to-purple-700">Enviar</button></div>{submitted && <p className="saved-evidence" role="status">Formulario validado. La inscripción no se envió porque esta réplica no está conectada al servidor.</p>}</form></div></main>;
}

export function SessionsPage() {
  const [sessions, setSessions] = useState([
    { id: 'sess-2026-03-20-a', person: 'Ana López García', created: '2026-03-20 10:40', lastSeen: '2026-03-20 11:15' },
    { id: 'sess-2026-03-20-b', person: 'Diego Ruiz Hernández', created: '2026-03-20 09:12', lastSeen: '2026-03-20 10:58' },
  ]);
  return <main className="mx-auto w-full max-w-5xl space-y-4 p-4"><h1 className="text-xl font-bold text-slate-100">Sesiones</h1><div className="overflow-x-auto rounded-lg border border-slate-700 bg-slate-800"><table className="w-full text-left text-sm text-slate-300"><thead className="bg-slate-900 text-cyan-300"><tr>{['Persona', 'Sesión', 'Inicio', 'Última actividad', 'Acción'].map((heading) => <th className="px-4 py-3" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-700">{sessions.map((session) => <tr key={session.id}><td className="px-4 py-3">{session.person}</td><td className="px-4 py-3 font-mono text-xs">{session.id}</td><td className="px-4 py-3">{session.created}</td><td className="px-4 py-3">{session.lastSeen}</td><td className="px-4 py-3"><button type="button" className="text-rose-300 hover:underline" onClick={() => setSessions((current) => current.filter((item) => item.id !== session.id))}>Cerrar sesión</button></td></tr>)}</tbody></table>{sessions.length === 0 && <p className="p-4 text-sm text-slate-400">No hay sesiones en la demostración.</p>}</div></main>;
}

type LearningTopic = { id: number; title: string; description: string; children?: LearningTopic[] };

const routeTopics: LearningTopic[] = [
  { id: 2, title: 'Pensamiento computacional', description: 'Conceptos para analizar problemas y diseñar soluciones.', children: [
    { id: 3, title: 'Abstracción', description: 'Identificar la información relevante de un problema.', children: [{ id: 4, title: 'Modelado de datos', description: 'Organizar entidades, atributos y relaciones.' }] },
    { id: 5, title: 'Diseño de algoritmos', description: 'Representar una secuencia ordenada de pasos.' },
  ] },
  { id: 6, title: 'Programación', description: 'Transformar algoritmos en instrucciones ejecutables.' },
];

function LearningTopicList({ items, showNumbers, prefix = '' }: { items: LearningTopic[]; showNumbers: boolean; prefix?: string }) {
  return <ul className="space-y-4">{items.map((topic, index) => {
    const number = prefix ? `${prefix}.${index + 1}` : String(index + 1);
    return <li className="rounded border-l-4 border-blue-500 bg-gray-800 p-3" key={topic.id}><h2 className="mb-1 font-medium text-white">{showNumbers ? `${number}. ` : ''}{topic.title}</h2><p className="mb-2 text-sm text-gray-300">{topic.description}</p><a className="text-xs text-cyan-300 hover:underline" href={`/temas/${topic.id}`}>Abrir tema</a>{topic.children && <div className="ml-4 mt-3"><LearningTopicList items={topic.children} showNumbers={showNumbers} prefix={number} /></div>}</li>;
  })}</ul>;
}

export function LearningRoutePage({ themeId }: { themeId: number }) {
  const [showNumbers, setShowNumbers] = useState(new URLSearchParams(window.location.search).get('nums') !== '0');
  const root = themeId === 1 ? { title: 'Pensamiento computacional', description: 'Ruta recomendada de habilidades y herramientas para aprender a resolver problemas.' } : { title: 'Ruta de aprendizaje', description: 'Explora los subtemas ordenados para construir tus habilidades paso a paso.' };
  const toggleNumbers = () => {
    const next = !showNumbers;
    setShowNumbers(next);
    const url = new URL(window.location.href);
    url.searchParams.set('nums', next ? '1' : '0');
    window.history.replaceState(window.history.state, '', url);
  };
  return <main className="w-full max-w-5xl space-y-4 p-4 mx-auto"><header className="p-4"><a href={`/temas/${themeId}`}><h1 className="text-xl font-medium text-white">{root.title}</h1><p className="text-sm text-gray-300">{root.description}</p></a><button type="button" className="mt-3 text-sm text-cyan-300 hover:underline" onClick={toggleNumbers}>{showNumbers ? 'Ocultar números' : 'Mostrar números'}</button></header><LearningTopicList items={routeTopics} showNumbers={showNumbers} /></main>;
}

export function TopicTreePage({ themeId }: { themeId: number }) {
  const foundTopic = findLearningTopic(themeId);
  const root: LearningTopic = themeId === 1
    ? { id: 1, title: 'Pensamiento computacional', description: 'Ruta de habilidades y herramientas para aprender a resolver problemas.', children: routeTopics }
    : foundTopic ?? { id: themeId, title: `Tema ${themeId}`, description: 'Ruta de aprendizaje del tema seleccionado.' };
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([root.id, ...(root.children ?? []).map((topic) => topic.id)]));
  const toggleNode = (topicId: number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  };
  const renderTopics = (topics: LearningTopic[], depth = 0): React.ReactNode => <ul className={depth ? 'ml-7 border-l border-slate-600 pl-4' : 'space-y-2'}>
    {topics.map((topic) => {
      const hasChildren = Boolean(topic.children?.length);
      const isExpanded = expanded.has(topic.id);
      return <li key={topic.id} className="py-1">
        <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2">
          {hasChildren ? <button type="button" className="grid h-7 w-7 shrink-0 place-items-center rounded bg-slate-700 text-sm hover:bg-slate-600" aria-label={`${isExpanded ? 'Contraer' : 'Expandir'} ${topic.title}`} aria-expanded={isExpanded} onClick={() => toggleNode(topic.id)}>{isExpanded ? '−' : '+'}</button> : <span className="h-7 w-7 shrink-0" aria-hidden="true" />}
          <a className="min-w-0 flex-1 text-sm text-cyan-200 hover:text-cyan-100" href={`/temas/${topic.id}`} target="_blank" rel="noreferrer">{topic.title}</a>
        </div>
        {topic.children && isExpanded && renderTopics(topic.children, depth + 1)}
      </li>;
    })}
  </ul>;
  return <main className="mx-auto w-full max-w-5xl space-y-4 p-4 text-slate-100">
    <header className="rounded-lg bg-slate-900 p-4"><a className="text-cyan-200 hover:underline" href={`/temas/${themeId}`}><h1 className="text-xl font-medium">Ruta de aprendizaje</h1><p className="mt-1 text-sm text-slate-300">{root.title}</p></a></header>
    <section className="rounded-lg border border-slate-700 bg-slate-900/70 p-4" aria-label="Árbol de temas">{renderTopics([root])}</section>
  </main>;
}

function findLearningTopic(topicId: number, items: LearningTopic[] = routeTopics): LearningTopic | undefined {
  for (const topic of items) {
    if (topic.id === topicId) return topic;
    const child = topic.children && findLearningTopic(topicId, topic.children);
    if (child) return child;
  }
  return undefined;
}

function findLearningParent(topicId: number, items: LearningTopic[] = routeTopics): LearningTopic | undefined {
  for (const topic of items) {
    if (topic.children?.some((child) => child.id === topicId)) return topic;
    const parent = topic.children && findLearningParent(topicId, topic.children);
    if (parent) return parent;
  }
  return undefined;
}

function collectLearningTopics(items: LearningTopic[]): LearningTopic[] {
  return items.flatMap((topic) => [topic, ...(topic.children ? collectLearningTopics(topic.children) : [])]);
}

function extractLearningTopic(items: LearningTopic[], topicId: number): { items: LearningTopic[]; extracted?: LearningTopic } {
  let extracted: LearningTopic | undefined;
  const remaining = items.flatMap((topic) => {
    if (topic.id === topicId) {
      extracted = topic;
      return [];
    }
    if (!topic.children) return [topic];
    const result = extractLearningTopic(topic.children, topicId);
    if (result.extracted) {
      extracted = result.extracted;
      return [{ ...topic, children: result.items }];
    }
    return [topic];
  });
  return { items: remaining, extracted };
}

type TopicMaterial = { id: number; title: string; description: string; url: string };

export function TopicManagementPage({ topicId, onOpenRoute, onOpenGraph }: {
  topicId: number;
  onOpenRoute: () => void;
  onOpenGraph: () => void;
}) {
  const topic = findLearningTopic(topicId) ?? {
    id: topicId,
    title: topicId === 1 ? 'Pensamiento computacional' : `Tema ${topicId}`,
    description: 'Conceptos y herramientas para analizar problemas y diseñar soluciones.',
  };
  const parent = topicId === 1 ? undefined : findLearningParent(topicId) ?? { id: 1, title: 'Temas' };
  const [title, setTitle] = useState(topic.title);
  const [description, setDescription] = useState(topic.description);
  const [children, setChildren] = useState(topic.children ?? (topicId === 1 ? routeTopics : []));
  const [newChild, setNewChild] = useState('');
  const [topicSearch, setTopicSearch] = useState('');
  const [levels, setLevels] = useState(['Reconoce los conceptos principales', 'Aplica los conceptos para resolver problemas']);
  const [materials, setMaterials] = useState<TopicMaterial[]>([
    { id: 1, title: 'Introducción al tema', description: 'Lectura y recursos de referencia para iniciar.', url: '' },
  ]);
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialDescription, setMaterialDescription] = useState('');
  const [materialUrl, setMaterialUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'subtemas' | 'niveles' | 'relevancia' | 'material'>(() => {
    if (topicId === 1) return 'subtemas';
    const savedTab = window.localStorage.getItem('activeTab');
    return savedTab === 'niveles' || savedTab === 'relevancia' || savedTab === 'material' ? savedTab : 'subtemas';
  });
  const [relevance, setRelevance] = useState<Record<number, number>>({ 1: 0, 2: 0 });
  const [saved, setSaved] = useState('');
  useEffect(() => {
    window.localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);
  const directChildIds = new Set(children.map((child) => child.id));
  const existingTopicMatches = topicSearch.trim()
    ? collectLearningTopics(children).filter((candidate) => !directChildIds.has(candidate.id)
      && candidate.title.toLowerCase().includes(topicSearch.trim().toLowerCase()))
    : [];

  const setLevel = (index: number, value: string) => {
    setLevels((current) => current.map((level, currentIndex) => currentIndex === index ? value : level));
  };
  const moveChild = (index: number, direction: -1 | 1) => {
    setChildren((current) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
    setSaved('Orden de subtemas actualizado localmente.');
  };
  const addChild = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTitle = newChild.trim();
    if (!nextTitle) return;
    setChildren((current) => [...current, { id: Date.now(), title: nextTitle, description: 'Describe el propósito y los contenidos de este tema.' }]);
    setNewChild('');
    setSaved('Subtema agregado localmente.');
  };
  const linkExistingTopic = (topicIdToLink: number) => {
    setChildren((current) => {
      const result = extractLearningTopic(current, topicIdToLink);
      return result.extracted ? [...result.items, result.extracted] : current;
    });
    setTopicSearch('');
    setSaved('Tema existente vinculado localmente.');
  };
  const addMaterial = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMaterials((current) => [...current, { id: Date.now(), title: materialTitle.trim(), description: materialDescription.trim(), url: materialUrl.trim() }]);
    setMaterialTitle('');
    setMaterialDescription('');
    setMaterialUrl('');
    setSaved('Material agregado localmente.');
  };

  return <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4 text-slate-100">
    {parent && <div className="flex flex-wrap items-center justify-between gap-3"><a className="rounded bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-600" href={`/temas/${parent.id}`}>← Volver a {parent.title}</a><span className="inline-flex items-center gap-1 text-xs text-gray-400"><Clock3 size={13} /> Registrado: 2026-03-20</span><span className="rounded bg-sky-800 px-3 py-2 text-sm text-white">Habilidad</span></div>}
    <header className="space-y-3">
      {topicId === 1 ? <h1 className="text-2xl font-semibold text-white">{title}</h1> : <label className="block"><span className="sr-only">Título del tema</span><input className="w-full border-b border-gray-600 bg-transparent px-2 py-2 text-2xl font-medium text-white outline-none focus:border-cyan-400" value={title} onChange={(event) => { setTitle(event.target.value); setSaved(''); }} onBlur={() => setSaved('Título actualizado localmente.')} /></label>}
      {topicId === 1 && <p className="text-sm text-gray-400">{description}</p>}
      <div className="flex flex-wrap gap-2"><button type="button" className="rounded bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600" onClick={onOpenRoute}>Ruta completa</button><button type="button" className="rounded bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600" onClick={onOpenGraph}>Árbol</button></div>
    </header>
    {topicId !== 1 && <nav className="flex flex-wrap border-b border-slate-600" aria-label="Secciones del tema">{([
      ['subtemas', 'Subtemas'],
      ['niveles', 'Niveles de dominio'],
      ['relevancia', 'Relevancia por programa'],
      ['material', 'Material y actividades'],
    ] as const).map(([key, label]) => <button className={`border-b-2 px-4 py-2 text-sm font-medium ${activeTab === key ? 'border-cyan-400 bg-slate-800/50 text-white' : 'border-transparent text-gray-400 hover:text-white'}`} key={key} type="button" aria-pressed={activeTab === key} onClick={() => setActiveTab(key)}>{label}</button>)}</nav>}
    {saved && <p className="saved-evidence" role="status"><Check size={14} className="mr-1 inline" />{saved} No se envió al servidor.</p>}
    {activeTab === 'subtemas' && <section className="space-y-4" aria-label="Subtemas">
      <ul className="space-y-4">{children.map((child, index) => <li className="relative flex rounded-lg bg-gray-800 text-gray-100 shadow-lg transition-colors hover:bg-gray-700" key={child.id}>
        <div className="flex flex-col items-center justify-center gap-1 border-r border-slate-700 bg-black/10 px-2 text-gray-400">
          <button type="button" aria-label={`Mover ${child.title} arriba`} disabled={index === 0} className="rounded px-1 hover:bg-slate-700 disabled:opacity-30" onClick={() => moveChild(index, -1)}>↑</button>
          <span aria-hidden="true">⋮⋮</span>
          <button type="button" aria-label={`Mover ${child.title} abajo`} disabled={index === children.length - 1} className="rounded px-1 hover:bg-slate-700 disabled:opacity-30" onClick={() => moveChild(index, 1)}>↓</button>
        </div>
        <a className="w-full p-4" href={`/temas/${child.id}`}><h2 className="text-lg font-bold">{child.title}</h2><p className="text-sm text-gray-300">{child.description}</p><span className="mt-2 inline-block rounded bg-sky-800 px-2 py-1 text-xs text-white">Hab.</span></a>
      </li>)}</ul>
      {children.length === 0 && <p className="rounded bg-slate-800 p-4 text-sm text-slate-400">Todavía no hay subtemas asociados.</p>}
      <form className="flex flex-wrap gap-2" onSubmit={addChild}><label className="min-w-0 flex-1"><span className="sr-only">Nombre del subtema</span><input className="w-full rounded-lg bg-gray-800 px-3 py-2 text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-400" value={newChild} onChange={(event) => setNewChild(event.target.value)} placeholder="Agregar habilidad..." required /></label><button className="rounded-lg bg-cyan-600 px-4 py-2 text-white hover:bg-cyan-700" type="submit"><Plus size={16} className="mr-1 inline" />Agregar</button></form>
      <label className="grid gap-2 text-sm text-slate-300">Vincular tema existente<input className="rounded-lg bg-gray-800 px-3 py-2 text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-400" value={topicSearch} onChange={(event) => setTopicSearch(event.target.value)} placeholder="Buscar tema para vincular..." /></label>
      {topicSearch && existingTopicMatches.length > 0 && <ul className="space-y-1 rounded-lg border border-slate-700 bg-slate-900 p-2" aria-label="Temas existentes">{existingTopicMatches.map((candidate) => <li key={candidate.id}><button className="w-full rounded px-3 py-2 text-left text-sm text-cyan-200 hover:bg-slate-800" type="button" onClick={() => linkExistingTopic(candidate.id)}>{candidate.title}<span className="ml-2 text-xs text-slate-400">· Vincular como subtema</span></button></li>)}</ul>}
      {topicSearch && existingTopicMatches.length === 0 && <p className="text-xs text-slate-400">No hay temas existentes que coincidan.</p>}
    </section>}
    {activeTab === 'niveles' && <section className="space-y-4 rounded-lg bg-gray-800 p-4">
      <h2 className="text-lg font-semibold text-white">Niveles de dominio</h2><label className="grid gap-1 text-sm text-slate-300">Descripción del tema<textarea className="w-full rounded border border-gray-600 bg-slate-700 p-3 text-white" rows={3} value={description} onChange={(event) => setDescription(event.target.value)} onBlur={() => setSaved('Descripción actualizada localmente.')} /></label>
      <ol className="space-y-3">{levels.map((level, index) => <li className="flex items-center gap-3" key={index}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-sm font-medium text-white">{index + 1}</span><input className="flex-1 rounded-lg border border-gray-600 bg-gray-700 p-2 text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-400" aria-label={`Descripción nivel ${index + 1}`} value={level} onChange={(event) => setLevel(index, event.target.value)} onBlur={() => setSaved('Nivel actualizado localmente.')} placeholder="Descripción..." /></li>)}</ol>
      <div className="flex justify-end"><button type="button" className="flex items-center gap-2 rounded bg-slate-700 px-5 py-2 text-white hover:bg-green-700" onClick={() => { setLevels((current) => [...current, '']); setSaved('Nuevo nivel agregado.'); }}><Plus size={15} />Agregar nivel</button></div>
    </section>}
    {activeTab === 'relevancia' && <section className="space-y-4 rounded-lg bg-gray-800 p-4"><h2 className="text-lg font-semibold text-white">Relevancia por programa</h2><p className="text-sm text-gray-400">¿Qué tan importante es esta habilidad de acuerdo al perfil de egreso?</p>{[{ id: 1, title: 'Licenciatura en Tecnologías e Información', key: 'LTI' }, { id: 2, title: 'Ingeniería en Computación', key: 'INCO' }].map((program) => {
        const value = relevance[program.id] ?? 0;
        const label = value === 0 ? 'Nada relevante' : value <= 3 ? 'Poco relevante' : value <= 6 ? 'Moderadamente relevante' : value <= 8 ? 'Muy relevante' : 'Esencial';
        return <article className="rounded-lg bg-gray-700 p-4" key={program.id}><div className="mb-3 flex items-center justify-between"><h3 className="font-medium text-white">{program.title}</h3><span className="rounded bg-gray-600 px-2 py-1 text-xs text-gray-400">{program.key}</span></div><div className="flex items-center gap-4"><label className="min-w-20 text-sm text-gray-300" htmlFor={`relevance-${program.id}`}>Relevancia:</label><input id={`relevance-${program.id}`} className="h-2 flex-1 accent-cyan-500" type="range" min="0" max="10" value={value} onChange={(event) => setRelevance((current) => ({ ...current, [program.id]: Number(event.target.value) }))} /><span className="min-w-8 rounded bg-cyan-600 px-2 py-1 text-center text-sm text-white">{value}</span></div><p className="mt-2 text-xs text-gray-400">{label}</p></article>;
      })}</section>}
    {activeTab === 'material' && <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-white"><BookOpen size={18} />Material y actividades</h2>
      {materials.map((material, index) => <article className="space-y-3 rounded-lg bg-gray-800 p-4" key={material.id}><div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 font-medium text-white"><FileText size={16} />Editar material</h3><button type="button" className="text-sm text-rose-300 hover:text-rose-200" aria-label={`Eliminar ${material.title}`} onClick={() => { setMaterials((current) => current.filter((item) => item.id !== material.id)); setSaved('Material eliminado localmente.'); }}>Eliminar</button></div><label className="grid gap-1 text-sm text-gray-300">Título del material<input aria-label={`Título del material ${index + 1}`} className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white" value={material.title} onChange={(event) => { const value = event.target.value; setMaterials((current) => current.map((item) => item.id === material.id ? { ...item, title: value } : item)); }} onBlur={() => setSaved('Material actualizado localmente.')} /></label><label className="grid gap-1 text-sm text-gray-300">Instrucciones o descripción<textarea aria-label={`Descripción del material ${index + 1}`} className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white" rows={2} value={material.description} onChange={(event) => { const value = event.target.value; setMaterials((current) => current.map((item) => item.id === material.id ? { ...item, description: value } : item)); }} onBlur={() => setSaved('Material actualizado localmente.')} /></label><label className="grid gap-1 text-sm text-gray-300">Enlace al material<input aria-label={`Enlace del material ${index + 1}`} className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white" type="url" value={material.url} onChange={(event) => { const value = event.target.value; setMaterials((current) => current.map((item) => item.id === material.id ? { ...item, url: value } : item)); }} onBlur={() => setSaved('Material actualizado localmente.')} placeholder="https://..." /></label>{material.url && <a className="inline-block text-sm text-cyan-300 hover:underline" href={material.url} target="_blank" rel="noreferrer">Abrir recurso</a>}</article>)}
      <form className="space-y-3 rounded-lg bg-gray-800 p-4" onSubmit={addMaterial}><h3 className="font-medium text-white">Agregar nuevo material</h3><label className="grid gap-1 text-sm text-gray-300">Título del material<input className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white" value={materialTitle} onChange={(event) => setMaterialTitle(event.target.value)} required /></label><label className="grid gap-1 text-sm text-gray-300">Instrucciones o descripción<textarea className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white" rows={3} value={materialDescription} onChange={(event) => setMaterialDescription(event.target.value)} /></label><label className="grid gap-1 text-sm text-gray-300">Enlace al material<input className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white" type="url" value={materialUrl} onChange={(event) => setMaterialUrl(event.target.value)} placeholder="https://..." /></label><button className="rounded-lg bg-cyan-600 px-4 py-2 text-white hover:bg-cyan-700" type="submit">Agregar material</button></form>
    </section>}
  </main>;
}

export function ProjectManagementPage({ projectId, isAdmin, onBack, onOpenCall }: {
  projectId: number;
  isAdmin: boolean;
  onBack: () => void;
  onOpenCall: (callId: number) => void;
}) {
  const project = projects[(projectId - 1) % projects.length];
  const [title, setTitle] = useState(project.title);
  const [summary, setSummary] = useState(project.summary);
  const [keywords, setKeywords] = useState(project.tags.join(', '));
  const [repo, setRepo] = useState('');
  const [participants, setParticipants] = useState(project.people);
  const [newParticipant, setNewParticipant] = useState('');
  const [saved, setSaved] = useState(false);
  const [participationSaved, setParticipationSaved] = useState(false);
  const saveChanges = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };
  return <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4">
    <button className="back-link self-start" type="button" onClick={onBack}><ArrowLeft size={16} /> Volver a proyectos</button>
    <section className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-gray-100 shadow-xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-cyan-300">Proyecto · {project.key}</p><h1 className="mt-1 text-2xl font-extrabold">{title}</h1><p className="mt-2 text-xs text-slate-400">Registrado: {project.id === 1 ? '2026-03-12' : project.id === 2 ? '2026-02-28' : '2026-02-07'}</p></div><span className="rounded bg-cyan-900/60 px-3 py-1 text-xs text-cyan-100">Proyecto académico</span></div>
      <p className="leading-relaxed text-slate-300">{summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">{keywords.split(',').map((tag) => tag.trim()).filter(Boolean).map((tag) => <span className="rounded-full border border-cyan-700/50 bg-cyan-900/60 px-3 py-1 text-xs text-cyan-100" key={tag}>{tag}</span>)}</div>
      {repo && <a className="mt-4 inline-flex rounded-lg bg-cyan-600 px-4 py-2 font-semibold text-white hover:bg-cyan-500" href={repo} target="_blank" rel="noreferrer">Link a presentación</a>}
    </section>
    <form className="grid gap-4 rounded-xl border border-slate-700 bg-slate-800 p-5 text-white" onSubmit={saveChanges}>
      <h2 className="text-lg font-bold">Información del proyecto</h2>
      <label className="grid gap-1 text-sm font-medium">Título del proyecto<input required minLength={3} maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label className="grid gap-1 text-sm font-medium">Resumen<textarea required rows={3} value={summary} onChange={(event) => setSummary(event.target.value)} /></label>
      <label className="grid gap-1 text-sm font-medium">Palabras clave<input value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="Ej. Innovación, Tecnología" /></label>
      <label className="grid gap-1 text-sm font-medium">Link a presentación, carpeta o repositorio<input type="url" value={repo} onChange={(event) => setRepo(event.target.value)} placeholder="https://..." /></label>
      <label className="grid gap-1 text-sm font-medium">Mentor / Asesor<select defaultValue=""><option value="">Sin asignar</option><option>Andrea Salas</option><option>Sofía Martín</option></select></label>
      <button className="primary-button justify-center" type="submit">Guardar cambios</button>
      {saved && <p className="saved-evidence" role="status">Cambios guardados solo en esta demostración local.</p>}
    </form>
    <section className="rounded-xl border border-slate-700 bg-slate-800 p-5 text-white">
      <h2 className="text-lg font-bold">Participantes</h2>
      <ul className="mt-3 space-y-2">{participants.map((participant) => <li className="flex items-center justify-between rounded bg-slate-700 px-3 py-2" key={participant}><span><Users size={14} className="mr-2 inline" />{participant}</span><small className="text-slate-400">Colaborador</small></li>)}</ul>
      {isAdmin ? <form className="mt-4 flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); if (!newParticipant.trim()) return; setParticipants((current) => [...current, newParticipant.trim()]); setNewParticipant(''); setParticipationSaved(true); }}><input className="min-w-0 flex-1" value={newParticipant} onChange={(event) => setNewParticipant(event.target.value)} placeholder="Nombre del participante" required /><select aria-label="Rol de participante" defaultValue="COLABORADOR"><option value="COLABORADOR">Colaborador</option><option value="ADMINISTRADOR">Administrador</option></select><button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-sm font-medium hover:bg-cyan-500">Agregar</button></form> : <p className="mt-3 text-center text-sm text-slate-400">Si formas parte del proyecto, contacta con su administrador para que te agregue.</p>}
      {participationSaved && <p className="saved-evidence mt-3" role="status">Participante agregado localmente.</p>}
    </section>
    <section className="space-y-3"><h2 className="text-lg font-bold text-white">Convocatorias</h2>{seedCalls.map((call) => <button key={call.id} type="button" className="flex w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-800 p-4 text-left hover:border-cyan-500" onClick={() => onOpenCall(call.id)}><span><strong className="block text-white">{call.title}</strong><small className="text-slate-400">{call.edition} · {call.active ? 'Registro abierto' : 'Registro cerrado'}</small></span><ChevronRight size={18} /></button>)}</section>
    <section className="rounded-xl border border-slate-700 bg-slate-800 p-5 text-white"><h2 className="text-lg font-bold">Valoraciones</h2><p className="mt-1 text-sm text-slate-400">Aún no hay valoraciones registradas para este proyecto.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{evaluationRubrics.map((rubro) => <article className="rounded-lg bg-slate-900/60 p-4" key={rubro.id}><h3 className="font-semibold">{rubro.title}</h3><div className="mt-2 flex items-center justify-between text-sm text-slate-400"><span>Sin evaluaciones</span><strong>—</strong></div><div className="mt-2 h-2 rounded bg-slate-700" /></article>)}</div><h3 className="mt-5 font-semibold">Comentarios</h3><p className="mt-1 text-sm text-slate-400">No hay comentarios para mostrar.</p></section>
    <button type="button" className="back-link self-start" onClick={onBack}><ArrowLeft size={16} /> Volver a proyectos</button>
  </main>;
}

export function ProjectConvocationPage({ projectId, callId, onBack }: { projectId: number; callId: number; onBack: () => void }) {
  const project = projects[(projectId - 1) % projects.length];
  const call = seedCalls.find((item) => item.id === callId) ?? seedCalls[0];
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [presentation, setPresentation] = useState(false);
  const [saved, setSaved] = useState(false);
  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4">
    <button className="back-link self-start" type="button" onClick={onBack}><ArrowLeft size={16} /> Volver al proyecto</button>
    <section className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-gray-100 shadow-xl"><p className="text-xs uppercase tracking-widest text-cyan-300">Participación en {call.title}</p><h1 className="mt-1 text-2xl font-extrabold">{project.title}</h1><p className="mt-2 text-slate-300">{project.summary}</p><div className="mt-3 flex flex-wrap gap-2">{project.tags.map((tag) => <span className="rounded-full bg-cyan-900 px-3 py-1 text-xs text-cyan-100" key={tag}>{tag}</span>)}</div></section>
    <section className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-100">Elige un día y turno para presentar tu proyecto. Los registros nuevos se agregan al final de la lista.</section>
    <section className="rounded-xl border border-slate-700 bg-slate-800 p-5 text-white"><h2 className="text-lg font-bold">Presentación del proyecto</h2><p className="mt-1 text-sm text-slate-400">Sube un PDF para respaldo de tu presentación (máximo 20 MB).</p><label className="mt-3 grid gap-2 text-sm">Archivo PDF<input type="file" accept="application/pdf" onChange={() => { setPresentation(true); setSaved(true); }} /></label><p className="mt-2 text-sm text-amber-300">{presentation ? 'Presentación seleccionada en esta demostración.' : 'Sin presentación registrada.'}</p></section>
    <section className="space-y-4"><h2 className="text-xl font-bold text-white">Horarios {call.title}</h2><p className="text-sm text-slate-400">Cuando eliges un horario se te coloca al final de la cola. Puedes cambiarlo mientras haya lugares disponibles.</p><div className="flex min-w-0 gap-4 overflow-x-auto pb-2">{blocks.map((block, index) => <article className="w-80 shrink-0 rounded-xl border border-slate-700 bg-slate-800 p-4" key={block.title}><h3 className="text-center font-bold text-cyan-300">{block.title} · {block.category}</h3><p className="mt-2 text-center text-xs text-slate-400">{block.date} · {block.place}</p><ol className="mt-4 space-y-2 text-sm">{block.projects.map((item, projectIndex) => <li className="rounded border border-slate-600 bg-slate-700/60 px-3 py-2" key={item.id}>{projectIndex + 1}. {item.title}</li>)}</ol><p className="mt-3 text-center text-xs text-slate-400">{50 - block.projects.length} lugares disponibles</p>{selectedBlock === index ? <button className="mt-3 w-full rounded border-2 border-dotted border-rose-500 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/10" type="button" onClick={() => { setSelectedBlock(null); setSaved(true); }}>Dejar de participar</button> : <button className="mt-3 w-full rounded bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500" type="button" disabled={!call.active} onClick={() => { setSelectedBlock(index); setSaved(true); }}>Queremos este horario</button>}</article>)}</div></section>
    {saved && <p className="saved-evidence" role="status">Cambios guardados solo en esta demostración local.</p>}
  </main>;
}

export function EvaluatorBlocksPage({ callId, onOpenBlock }: { callId: number; onOpenBlock: (blockId: number) => void }) {
  const call = seedCalls.find((item) => item.id === callId) ?? seedCalls[0];
  return <main className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 p-4"><h1 className="text-xl font-semibold text-white">Seleccione el horario</h1><p className="text-sm text-slate-400">{call.title} · {call.edition}</p><div className="flex flex-wrap justify-center gap-4">{blocks.map((block, index) => <button key={block.title} className="w-80 rounded-xl border border-slate-700 bg-slate-800 p-5 text-center shadow-lg transition hover:border-cyan-400 hover:bg-slate-700" type="button" onClick={() => onOpenBlock(index + 1)}><h2 className="text-base font-bold text-cyan-300">{block.title} · {block.category}</h2><p className="mt-2 text-sm text-slate-300">{block.date}</p><p className="text-sm text-slate-400">{block.place}</p></button>)}</div></main>;
}

export function StudentClassPage({ groupId }: { groupId: number }) {
  const course = groupId === 2 ? 'Diseño de soluciones' : 'Programación';
  const groupLabel = groupId === 2 ? 'B' : 'A';
  const [submitted, setSubmitted] = useState<Record<number, boolean>>({});
  const [submittedEvidence, setSubmittedEvidence] = useState<Record<number, { type: 'texto' | 'imagen' | 'pdf'; value: string }>>({});
  const [tab, setTab] = useState<Record<number, 'texto' | 'imagen' | 'pdf'>>({});
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [message, setMessage] = useState('');
  const [deletedEvaluatedEvidence, setDeletedEvaluatedEvidence] = useState<Record<number, boolean>>({});
  const [evidenceToDelete, setEvidenceToDelete] = useState<{ activityId: number; kind: 'evaluated' | 'submitted' } | null>(null);
  const evaluatedEvidence: Record<number, { value: string; reviewed: string; comment: string }> = {
    1: { value: 'Identifiqué mis intereses y propongo utilizar tecnología para facilitar el acceso a espacios tranquilos de estudio.', reviewed: '2026-08-15', comment: 'Buen trabajo al relacionar tus intereses con una necesidad de la comunidad.' },
    2: { value: 'El problema se puede representar con usuarios, espacios disponibles y horarios de reserva.', reviewed: '2026-08-19', comment: 'La abstracción identifica los elementos principales del problema.' },
  };
  const deliveredCount = Object.keys(evaluatedEvidence).filter((id) => !deletedEvaluatedEvidence[Number(id)]).length
    + Object.values(submitted).filter(Boolean).length;
  const switchTab = (activityId: number, next: 'texto' | 'imagen' | 'pdf') => setTab((current) => ({ ...current, [activityId]: next }));
  const deleteEvidence = () => {
    if (!evidenceToDelete) return;
    if (evidenceToDelete.kind === 'evaluated') {
      setDeletedEvaluatedEvidence((current) => ({ ...current, [evidenceToDelete.activityId]: true }));
    } else {
      setSubmittedEvidence((current) => {
        const next = { ...current };
        delete next[evidenceToDelete.activityId];
        return next;
      });
      setSubmitted((current) => ({ ...current, [evidenceToDelete.activityId]: false }));
    }
    setEvidenceToDelete(null);
    setMessage('Evidencia eliminada localmente. No se envió ninguna solicitud al servidor.');
  };
  return <main className="mx-auto w-full max-w-3xl space-y-4 p-4">
    <header className="rounded-lg bg-gray-800 p-4"><h1 className="text-2xl font-medium text-white">{course}</h1><p className="mt-1 text-sm text-gray-400">Grupo {groupLabel} · 2026 A · Checkpoints</p><div className="mt-4 flex flex-wrap justify-around gap-3 text-sm text-gray-300"><p>Actividades entregadas: <strong className="text-white">{deliveredCount}</strong></p><p>Pronóstico de calificación: <strong className="text-white">32</strong></p><p>Actividades evaluadas: <strong className="text-white">2</strong></p><p>Calificación acumulada: <strong className="rounded bg-slate-700 px-2 py-1 text-lg text-white">17</strong></p></div></header>
    <section className="space-y-4">{studentActivities.map((activity, index) => {
      const activeTab = tab[activity.id] ?? 'texto';
      const previousEvidence = evaluatedEvidence[activity.id];
      const newEvidence = submittedEvidence[activity.id];
      return <details className="group rounded-lg bg-gray-800 p-4" key={activity.id} open={index === 0}>
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3"><span><span className="mr-2 rounded border border-purple-400 p-1 text-sm text-purple-300">{index + 1}</span><strong className="text-lg text-white">{activity.title}</strong><small className="mt-2 block text-gray-400">Entrega · {activity.due}</small></span><span className="text-right text-sm">{submitted[activity.id] ? <span className="text-emerald-300">✓ Entregado</span> : activity.score ? <span className="text-green-400">{activity.score}</span> : <span className="text-gray-400">Pendiente</span>}</span></summary>
        <div className="mt-4 border-t border-slate-700 pt-3"><p className="text-sm text-slate-300">{activity.description}</p><details className="mt-3"><summary className="cursor-pointer text-xs text-gray-400">Instrucciones</summary><p className="mt-2 text-sm text-gray-300">Describe el proceso que seguiste, incluye los pasos principales y explica qué aprendiste.</p></details>
          {previousEvidence && <section className="mt-4 rounded-lg bg-slate-900 p-3"><p className="text-xs text-gray-400">Evaluada el {previousEvidence.reviewed} · {activity.score}</p>{deletedEvaluatedEvidence[activity.id] ? <p className="mt-2 text-sm text-gray-400">La evidencia de prueba fue eliminada.</p> : <><p className="mt-2 whitespace-pre-wrap text-sm text-gray-200">{previousEvidence.value}</p><button className="mt-2 text-xs text-rose-300 hover:underline" type="button" onClick={() => setEvidenceToDelete({ activityId: activity.id, kind: 'evaluated' })}>Eliminar evidencia</button></>}<p className="mt-2 text-sm text-cyan-100">💬 {previousEvidence.comment}</p></section>}
          {newEvidence && <section className="mt-4 rounded-lg bg-slate-900 p-3" aria-label="Evidencia enviada localmente"><p className="text-xs text-gray-400">Evidencia de {newEvidence.type} · Enviada en esta demostración</p><p className="mt-2 whitespace-pre-wrap text-sm text-gray-200">{newEvidence.value}</p><button className="mt-2 text-xs text-rose-300 hover:underline" type="button" onClick={() => setEvidenceToDelete({ activityId: activity.id, kind: 'submitted' })}>Eliminar evidencia</button></section>}
          <div className="mt-4 rounded-lg bg-slate-900 p-3"><h3 className="mb-3 text-sm font-semibold text-gray-200">Agregar evidencia</h3><div className="mb-3 flex gap-2">{(['texto', 'imagen', 'pdf'] as const).map((kind) => <button className={`rounded px-3 py-1.5 text-sm ${activeTab === kind ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`} key={kind} type="button" onClick={() => switchTab(activity.id, kind)}>{kind === 'texto' ? 'Texto' : kind === 'imagen' ? 'Imagen' : 'PDF'}</button>)}</div><form className="space-y-3" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; const file = form.querySelector<HTMLInputElement>('input[type="file"]')?.files?.[0]; const value = activeTab === 'texto' ? (answers[activity.id] ?? '').trim() : file?.name ?? ''; if (!value) { setMessage('Escribe una respuesta o selecciona un archivo antes de enviar.'); return; } setSubmitted((current) => ({ ...current, [activity.id]: true })); setSubmittedEvidence((current) => ({ ...current, [activity.id]: { type: activeTab, value } })); setAnswers((current) => ({ ...current, [activity.id]: '' })); form.reset(); setMessage(`Evidencia de "${activity.title}" guardada localmente. No se envió al servidor.`); }}><label className="grid gap-1 text-sm text-gray-300">{activeTab === 'texto' ? 'Respuesta de texto' : activeTab === 'imagen' ? 'Archivo de imagen' : 'Archivo PDF'}{activeTab === 'texto' ? <textarea className="w-full rounded border border-gray-600 bg-slate-700 p-3 text-gray-100" rows={4} value={answers[activity.id] ?? ''} onChange={(event) => setAnswers((current) => ({ ...current, [activity.id]: event.target.value }))} placeholder="Escribe una respuesta Markdown o comparte un enlace..." required /> : <input className="w-full rounded border border-gray-600 bg-slate-700 p-2 text-gray-100" type="file" accept={activeTab === 'imagen' ? 'image/*' : 'application/pdf'} required />}</label><button className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500" type="submit">{activeTab === 'texto' ? 'Guardar' : 'Subir'}</button></form></div>
        </div>
      </details>;
    })}</section>
    <p className="text-sm text-slate-400">Puedes solicitar al docente que te asigne actividades. Explora temas relacionados en la <a className="text-cyan-300 underline" href="/carriles">ruta de aprendizaje</a>.</p>
    {message && <p className="saved-evidence" role="status">{message} (solo demostración).</p>}
    {evidenceToDelete && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="presentation"><section className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900 p-5 text-gray-200 shadow-xl" role="alertdialog" aria-modal="true" aria-labelledby="delete-evidence-title"><h2 id="delete-evidence-title" className="text-lg font-semibold">¿Eliminar esta evidencia?</h2><p className="mt-2 text-sm text-gray-400">No se puede deshacer. En esta demostración solo se quitará la evidencia local.</p><div className="mt-4 flex justify-end gap-2"><button className="rounded border border-gray-600 px-4 py-2" type="button" onClick={() => setEvidenceToDelete(null)}>Cancelar</button><button className="rounded bg-rose-700 px-4 py-2" type="button" onClick={deleteEvidence}>Eliminar</button></div></section></div>}
  </main>;
}

export function GroupStudentCheckpointsPage({ groupId, personId, onOpenCheckpoint }: { groupId: number; personId: number; onOpenCheckpoint: (checkpointId: number) => void }) {
  const person = people.find((item) => item.id === personId) ?? people[0];
  const course = groupId === 2 ? 'Diseño de soluciones' : 'Programación';
  const [onlyPending, setOnlyPending] = useState(['1', 'true'].includes(new URLSearchParams(window.location.search).get('pendientes') ?? ''));
  const [assigned, setAssigned] = useState<number[]>([]);
  const records = [
    { id: 501, activity: 'Mapa de ideas y propósito', score: '8/10', status: 'Evaluada' },
    { id: 502, activity: 'Abstracción de un problema cotidiano', score: '9/10', status: 'Evaluada' },
    { id: 503, activity: 'Modelo de datos de ejemplo', score: 'Revisión pendiente', status: 'Pendiente' },
    { id: 504, activity: 'Algoritmo para una situación cotidiana', score: 'Sin entrega', status: 'Sin entrega' },
  ];
  const visibleRecords = records.filter((record) => !onlyPending || record.status === 'Pendiente');
  const togglePending = () => {
    const next = !onlyPending;
    setOnlyPending(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('pendientes', '1');
    else url.searchParams.delete('pendientes');
    window.history.replaceState(window.history.state, '', url);
  };
  return <main className="mx-auto w-full max-w-3xl space-y-4 p-4">
    <header className="rounded-lg bg-gray-800 p-4"><p className="text-xs uppercase tracking-wide text-cyan-300">Checkpoints del alumno · {course}</p><h1 className="mt-1 text-xl font-medium text-white">{person.name}</h1><div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-400"><span>{person.fullName}</span><span>{person.email}</span><span>{person.username}</span><span>{person.code}</span></div><div className="mt-4 flex flex-wrap justify-around gap-3 text-sm text-gray-300"><span>Actividades entregadas: <b className="text-white">3</b></span><span>Pronóstico de calificación: <b className="text-white">25</b></span><span>Evaluadas: <b className="text-white">2</b></span><span>Acumulado: <b className="text-white">17</b></span></div></header>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-400"><span>Mostrando {visibleRecords.length} {onlyPending ? 'pendientes de revisión' : 'checkpoints'}.</span><button type="button" className="hover:text-white" onClick={togglePending}>{onlyPending ? `Ver todos (${records.length})` : 'Ver pendientes'}</button></div>
    {visibleRecords.map((record) => <article className="rounded-lg bg-gray-800 p-4" key={record.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-medium text-white">{record.activity}</h2><p className="mt-1 text-xs text-gray-400">Grupo {groupId} · Asignada el 2026-03-15</p></div><span className={record.status === 'Evaluada' ? 'activity-score' : 'activity-score activity-score--empty'}>{record.score}</span></div><p className="mt-3 text-sm text-slate-300">{record.status === 'Evaluada' ? 'Entrega de texto registrada por el alumno.' : record.status === 'Pendiente' ? 'La evidencia está pendiente de revisión.' : 'El alumno todavía no entrega evidencia.'}</p>{record.status === 'Pendiente' && <button className="mt-3 rounded bg-cyan-700 px-3 py-2 text-sm text-white hover:bg-cyan-600" type="button" onClick={() => onOpenCheckpoint(record.id)}>Evaluar checkpoint</button>}</article>)}
    <section className="rounded-lg bg-gray-800 p-4"><h2 className="mb-3 text-lg font-medium text-white">Asignar actividad</h2><form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const id = Number(data.get('actividad')); setAssigned((current) => [...current, id]); }}><label className="grid min-w-0 flex-1 gap-1 text-sm">Actividad *<select className="rounded border border-gray-600 bg-slate-700 p-2 text-white" name="actividad" required defaultValue=""><option value="" disabled>Seleccione una actividad...</option>{studentActivities.map((activity) => <option value={activity.id} key={activity.id}>{activity.title}</option>)}</select></label><button className="rounded bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500" type="submit">Asignar</button></form>{assigned.length > 0 && <div className="mt-3 text-sm text-emerald-300" role="status"><p>{assigned.length} actividad(es) asignada(s) localmente:</p><ul className="mt-1 list-inside list-disc">{assigned.map((id, index) => <li key={`${id}-${index}`}>{studentActivities.find((activity) => activity.id === id)?.title}</li>)}</ul></div>}</section>
  </main>;
}

export function CheckpointEvaluationPage({ checkpointId }: { checkpointId: number }) {
  const [score, setScore] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  return <main className="mx-auto w-full max-w-3xl p-4">
    <article className="relative rounded-lg bg-gray-800 p-4 text-white shadow-lg"><div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-lg font-medium">Ana López</h1><a className="text-sm text-gray-300 hover:underline" href="/actividades/1">Mapa de ideas y propósito</a></div><div className="text-right"><span className="font-bold text-green-400">{score ?? 0}/10 puntos</span><p className="text-xs text-slate-400">Checkpoint #{checkpointId}</p></div></div><div className="my-4 rounded bg-gray-900 p-3 text-gray-300"><p className="text-xs text-gray-500">2026-03-18 09:31:50 · Evidencia de texto</p><p className="mt-2 whitespace-pre-wrap">Identifiqué el problema de la falta de espacios tranquilos para estudiar. Propongo adaptar un aula con reservaciones digitales.</p></div><p className="text-xs text-gray-400">Asignado: 2026-03-15 · Entregado: 2026-03-18 · Revisión pendiente</p><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{ value: 0, label: 'Insuficiente' }, { value: 9, label: 'Deficiente' }, { value: 10, label: 'Adecuado' }, { value: 11, label: 'Sobresaliente' }].map((option) => <button className={`flex flex-col rounded p-2 transition ${option.value === 10 ? 'bg-emerald-700 hover:bg-emerald-600' : 'bg-violet-700 hover:bg-violet-600'} ${score === option.value ? 'ring-4 ring-emerald-400' : ''}`} key={option.value} type="button" aria-pressed={score === option.value} onClick={() => { setScore(option.value); setSaved(false); setError(''); }}><strong className="text-2xl">{option.value}</strong><span className="text-xs">{option.label}</span></button>)}</div><form className="mt-4" onSubmit={(event) => { event.preventDefault(); if (score === null) { setError('Selecciona un puntaje antes de guardar.'); return; } setError(''); setSaved(true); }}><label className="grid gap-1 text-xs text-gray-400">Comentario<textarea className="mt-1 w-full resize-y rounded border border-slate-600 bg-slate-700 p-2 text-sm text-white" maxLength={3000} rows={2} placeholder="Comentario..." value={comment} onChange={(event) => { setComment(event.target.value); setSaved(false); }} /></label><button className="mt-3 rounded bg-cyan-700 px-4 py-2 text-white hover:bg-cyan-600" type="submit">Guardar revisión</button></form>{error && <p className="mt-3 text-rose-300" role="alert">{error}</p>}{saved && <p className="saved-evidence mt-3" role="status">Evaluación preparada localmente; no fue enviada al servidor.</p>}</article>
  </main>;
}
