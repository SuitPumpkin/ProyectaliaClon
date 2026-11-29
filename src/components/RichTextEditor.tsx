import { useEffect, useRef, useState } from 'react';
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Check, Code2,
  Heading2, Italic, Link2, List, ListOrdered, Quote, Redo2, Strikethrough,
  Underline, Undo2,
} from 'lucide-react';

type Command = 'bold' | 'italic' | 'underline' | 'strikeThrough' | 'insertUnorderedList' | 'insertOrderedList' | 'formatBlock' | 'justifyLeft' | 'justifyCenter' | 'justifyRight' | 'justifyFull';
type SlashAction = { label: string; description: string; command: Command | 'insertToggle' | 'insertChecklist'; value?: string };

const allowedTags = new Set([
  'a', 'blockquote', 'br', 'code', 'del', 'details', 'div', 'em', 'h1', 'h2',
  'h3', 'h4', 'hr', 'i', 'li', 'ol', 'p', 'pre', 's', 'strong', 'summary',
  'u', 'ul',
]);
const allowedProtocols = new Set(['http:', 'https:', 'mailto:']);
const allowedAlignments = new Set(['left', 'center', 'right', 'justify']);

const slashActions: SlashAction[] = [
  { label: 'Texto', description: 'Escribe texto normal', command: 'formatBlock', value: 'p' },
  { label: 'Título 1', description: 'Encabezado grande', command: 'formatBlock', value: 'h1' },
  { label: 'Título 2', description: 'Encabezado mediano', command: 'formatBlock', value: 'h2' },
  { label: 'Título 3', description: 'Encabezado pequeño', command: 'formatBlock', value: 'h3' },
  { label: 'Subtítulo', description: 'Encabezado secundario', command: 'formatBlock', value: 'h4' },
  { label: 'Lista', description: 'Lista con viñetas', command: 'insertUnorderedList' },
  { label: 'Lista numerada', description: 'Lista ordenada', command: 'insertOrderedList' },
  { label: 'Checklist', description: 'Lista de tareas', command: 'insertChecklist' },
  { label: 'Cita', description: 'Resalta una idea', command: 'formatBlock', value: 'blockquote' },
  { label: 'Código', description: 'Texto monoespaciado', command: 'formatBlock', value: 'pre' },
  { label: 'Desplegable', description: 'Bloque que puedes abrir y cerrar', command: 'insertToggle' },
];

function inlineMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent?.replace(/[\\`*_{}[\]]/g, '\\$&') ?? '';
  if (!(node instanceof HTMLElement)) return Array.from(node.childNodes).map(inlineMarkdown).join('');
  const content = Array.from(node.childNodes).map(inlineMarkdown).join('');
  switch (node.tagName.toLowerCase()) {
    case 'strong':
    case 'b': return `**${content}**`;
    case 'em':
    case 'i': return `*${content}*`;
    case 'u': return `<u>${content}</u>`;
    case 's':
    case 'strike':
    case 'del': return `~~${content}~~`;
    case 'code': return `\`${content}\``;
    case 'a': return `[${content}](${node.getAttribute('href') ?? ''})`;
    case 'br': return '\n';
    default: return content;
  }
}

function htmlToMarkdown(html: string): string {
  const document = new DOMParser().parseFromString(html, 'text/html');
  const render = (node: Node, listDepth = 0): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (!(node instanceof HTMLElement)) return Array.from(node.childNodes).map((child) => render(child, listDepth)).join('');
    const tag = node.tagName.toLowerCase();
    const content = Array.from(node.childNodes).map((child) => render(child, listDepth)).join('');
    const alignment = node.getAttribute('align');
    const aligned = (body: string) => alignment && allowedAlignments.has(alignment)
      ? `<div align="${alignment}">\n${body}\n</div>\n\n`
      : `${body}\n\n`;
    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const heading = content.trim();
      if (!heading) return '';
      const prefix = '#'.repeat(Number(tag[1]));
      return aligned(`${prefix} ${heading}`);
    }
    if (tag === 'p' || tag === 'div') {
      const body = content.trim();
      return aligned(body);
    }
    if (tag === 'blockquote') return `${content.trim().split('\n').map((line) => `> ${line}`).join('\n')}\n\n`;
    if (tag === 'pre') return `\`\`\`\n${node.textContent?.trim() ?? ''}\n\`\`\`\n\n`;
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(node.children).filter((child) => child.tagName.toLowerCase() === 'li');
      return `${items.map((item, index) => `${'  '.repeat(listDepth)}${tag === 'ol' ? `${index + 1}.` : '-'} ${render(item, listDepth + 1).trim()}`).join('\n')}\n\n`;
    }
    if (tag === 'li') return content;
    if (tag === 'details') {
      const summary = node.querySelector(':scope > summary')?.textContent?.trim() || 'Detalles';
      const body = Array.from(node.children).filter((child) => child.tagName.toLowerCase() !== 'summary').map((child) => render(child, listDepth)).join('').trim();
      return `<details>\n<summary>${summary}</summary>\n${body}\n</details>\n\n`;
    }
    if (tag === 'hr') return '---\n\n';
    return inlineMarkdown(node);
  };
  return Array.from(document.body.childNodes).map((node) => render(node)).join('').replace(/\n{3,}/g, '\n\n').trim();
}

function sanitizeEditorHtml(html: string): string {
  const document = new DOMParser().parseFromString(html, 'text/html');
  const cleanNode = (node: Node): void => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
        return;
      }

      if (!(child instanceof HTMLElement)) {
        cleanNode(child);
        return;
      }

      const tag = child.tagName.toLowerCase();
      if (!allowedTags.has(tag)) {
        const parent = child.parentNode;
        if (!parent) return;
        cleanNode(child);
        while (child.firstChild) parent.insertBefore(child.firstChild, child);
        child.remove();
        return;
      }

      const inlineStyle = child.getAttribute('style')?.match(/text-align\s*:\s*(left|center|right|justify)/i);
      if (inlineStyle && ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'blockquote'].includes(tag)) {
        child.setAttribute('align', inlineStyle[1].toLowerCase());
      }

      Array.from(child.attributes).forEach((attribute) => {
        const name = attribute.name.toLowerCase();
        if (tag === 'a' && name === 'href') {
          try {
            const url = new URL(attribute.value, window.location.origin);
            if (!allowedProtocols.has(url.protocol)) child.removeAttribute(attribute.name);
            else child.setAttribute('href', url.toString());
          } catch {
            child.removeAttribute(attribute.name);
          }
          return;
        }
        if (name === 'align' && ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'blockquote'].includes(tag) && allowedAlignments.has(attribute.value.toLowerCase())) {
          child.setAttribute(attribute.name, attribute.value.toLowerCase());
          return;
        }
        if (tag !== 'a' || name !== 'href') {
          child.removeAttribute(attribute.name);
        }
      });

      cleanNode(child);
    });
  };

  cleanNode(document.body);
  return document.body.innerHTML;
}

function RichTextEditor({ onSave }: { onSave: (markdown: string) => void }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const slashMenuRef = useRef<HTMLDivElement>(null);
  const [markdown, setMarkdown] = useState('');
  const [slashQuery, setSlashQuery] = useState<string | null>(null);
  const [slashIndex, setSlashIndex] = useState(0);
  const [showMarkdown, setShowMarkdown] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (slashQuery === null) return undefined;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (slashMenuRef.current && !slashMenuRef.current.contains(event.target as Node)) {
        setSlashQuery(null);
      }
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, [slashQuery]);

  const updateMarkdown = () => {
    const nextMarkdown = htmlToMarkdown(editorRef.current?.innerHTML ?? '');
    setMarkdown(nextMarkdown);
    return nextMarkdown;
  };

  const updateSlashQuery = () => {
    const selection = window.getSelection();
    const node = selection?.anchorNode;
    if (!node || node.nodeType !== Node.TEXT_NODE || selection.anchorOffset < 0) return;
    const beforeCaret = node.textContent?.slice(0, selection.anchorOffset) ?? '';
    const slashIndex = beforeCaret.lastIndexOf('/');
    const query = slashIndex >= 0 ? beforeCaret.slice(slashIndex + 1) : '';
    if (slashIndex >= 0 && !/\s/.test(query)) {
      setSlashQuery(query);
      setSlashIndex(0);
    } else {
      setSlashQuery(null);
    }
  };

  const saveSafely = () => {
    const rawHtml = editorRef.current?.innerHTML ?? '';
    const sanitizedHtml = sanitizeEditorHtml(rawHtml);
    const sanitizedMarkdown = htmlToMarkdown(sanitizedHtml);

    if (!sanitizedMarkdown.trim()) {
      setValidationError('Escribe una respuesta antes de guardarla.');
      return;
    }

    if (sanitizedHtml !== rawHtml) {
      setValidationError('Se eliminaron elementos o enlaces no seguros de la respuesta.');
    } else {
      setValidationError('');
    }

    if (editorRef.current) editorRef.current.innerHTML = sanitizedHtml;
    setMarkdown(sanitizedMarkdown);
    onSave(sanitizedMarkdown);
  };

  const execute = (command: Command, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    updateMarkdown();
    setSlashQuery(null);
  };

  const insertSpecialBlock = (command: 'insertToggle' | 'insertChecklist') => {
    editorRef.current?.focus();
    const html = command === 'insertToggle'
      ? '<details open><summary>Nuevo desplegable</summary><p>Escribe los detalles aquí...</p></details><p><br></p>'
      : '<ul><li>☐ Nueva tarea</li></ul><p><br></p>';
    document.execCommand('insertHTML', false, html);
    updateMarkdown();
    setSlashQuery(null);
  };

  const insertLink = () => {
    const url = window.prompt('URL del enlace');
    if (url) execute('createLink' as Command, url);
  };

  const chooseSlashAction = (action: SlashAction) => {
    const selection = window.getSelection();
    if (selection?.rangeCount) {
      const range = selection.getRangeAt(0);
      const node = range.startContainer;
      const text = node.textContent ?? '';
      const slashIndex = text.lastIndexOf('/');
      if (slashIndex >= 0 && node.nodeType === Node.TEXT_NODE) {
        range.setStart(node, slashIndex);
        range.deleteContents();
      }
    }
    if (action.command === 'insertToggle' || action.command === 'insertChecklist') {
      insertSpecialBlock(action.command);
    } else if (action.command === 'formatBlock' && editorRef.current && !editorRef.current.textContent?.trim()) {
      const editor = editorRef.current;
      const block = document.createElement(action.value ?? 'p');
      block.append(document.createElement('br'));
      editor.replaceChildren(block);
      editor.focus();
      const blockRange = document.createRange();
      blockRange.selectNodeContents(block);
      blockRange.collapse(false);
      const currentSelection = window.getSelection();
      currentSelection?.removeAllRanges();
      currentSelection?.addRange(blockRange);
      updateMarkdown();
      setSlashQuery(null);
    } else {
      execute(action.command, action.value);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const filteredActions = slashActions.filter((action) => action.label.toLowerCase().includes((slashQuery ?? '').toLowerCase()));
    if (slashQuery !== null && filteredActions.length > 0) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSlashIndex((current) => (current + 1) % filteredActions.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSlashIndex((current) => (current - 1 + filteredActions.length) % filteredActions.length);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        chooseSlashAction(filteredActions[slashIndex]);
        return;
      }
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setSlashQuery(null);
    }
    if (event.key === '/' && !event.shiftKey) window.setTimeout(() => { setSlashQuery(''); setSlashIndex(0); }, 0);
    if (event.key === ' ' && slashQuery !== null) setSlashQuery(null);
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      saveSafely();
    }
  };

  const filteredActions = slashActions.filter((action) => action.label.toLowerCase().includes((slashQuery ?? '').toLowerCase()));
  return (
    <div className="rich-text-editor">
      <div className="rich-toolbar" aria-label="Herramientas de formato">
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('formatBlock', 'p')} title="Texto normal">Texto</button>
        <span className="rich-divider" />
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('bold')} aria-label="Negrita"><Bold size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('italic')} aria-label="Cursiva"><Italic size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('underline')} aria-label="Subrayado"><Underline size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('strikeThrough')} aria-label="Tachado"><Strikethrough size={16} /></button>
        <span className="rich-divider" />
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('insertUnorderedList')} aria-label="Lista con viñetas"><List size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('insertOrderedList')} aria-label="Lista numerada"><ListOrdered size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('formatBlock', 'blockquote')} aria-label="Cita"><Quote size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('formatBlock', 'pre')} aria-label="Código"><Code2 size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={insertLink} aria-label="Insertar enlace"><Link2 size={16} /></button>
        <span className="rich-divider" />
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('justifyLeft')} aria-label="Alinear a la izquierda" title="Alinear a la izquierda"><AlignLeft size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('justifyCenter')} aria-label="Centrar" title="Centrar"><AlignCenter size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('justifyRight')} aria-label="Alinear a la derecha" title="Alinear a la derecha"><AlignRight size={16} /></button>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => execute('justifyFull')} aria-label="Justificar" title="Justificar"><AlignJustify size={16} /></button>
        <span className="rich-divider" />
        <button type="button" onClick={() => document.execCommand('undo')} aria-label="Deshacer"><Undo2 size={16} /></button>
        <button type="button" onClick={() => document.execCommand('redo')} aria-label="Rehacer"><Redo2 size={16} /></button>
      </div>
      <div className="rich-editor-wrap">
        <div
          ref={editorRef}
          className="rich-editor-content"
          contentEditable
          role="textbox"
          aria-multiline="true"
          data-placeholder="Escribe tu respuesta... Usa / para insertar un bloque"
          onInput={() => { setValidationError(''); updateMarkdown(); updateSlashQuery(); }}
          onKeyDown={handleKeyDown}
          suppressContentEditableWarning
        />
        {slashQuery !== null && filteredActions.length > 0 && <div ref={slashMenuRef} className="slash-menu" role="listbox" aria-label="Bloques disponibles">{filteredActions.map((action, index) => <button className={index === slashIndex ? 'slash-option-active' : ''} type="button" role="option" aria-selected={index === slashIndex} key={action.label} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseSlashAction(action)}><span className="slash-icon">{action.command === 'formatBlock' && action.value === 'blockquote' ? <Quote size={15} /> : action.command === 'formatBlock' ? <Heading2 size={15} /> : action.command === 'insertOrderedList' ? <ListOrdered size={15} /> : action.command === 'insertToggle' ? <span>▾</span> : <List size={15} />}</span><span><strong>{action.label}</strong><small>{action.description}</small></span></button>)}</div>}
      </div>
      <div className="rich-editor-meta"><span>Markdown compatible · {markdown.length} caracteres</span><button type="button" onClick={() => setShowMarkdown(!showMarkdown)}>{showMarkdown ? 'Ocultar Markdown' : 'Ver Markdown'}</button></div>
      {showMarkdown && <pre className="markdown-output">{markdown || 'El Markdown generado aparecerá aquí.'}</pre>}
      {validationError && <p className="rich-validation" role="status">{validationError}</p>}
      <button type="button" className="rich-save" onClick={saveSafely}><Check size={15} /> Guardar respuesta</button>
    </div>
  );
}

export default RichTextEditor;
