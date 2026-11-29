// @ts-check


// ================================================================ //
// ========== UTILS =============================================== //

let prevLog = ""
let logToConsole = true
let logToScreen = false

/**
 * @param {string} txt 
 */
function log(txt) {
	if (logToScreen) {
		const debugDiv = document.getElementById("debugDiv");
		if (!(debugDiv instanceof HTMLDivElement)) {
			throw new Error('Debug log enabled but no div#debugDiv found in DOM.');
		}
		if (prevLog == txt) {
			if (debugDiv.lastChild instanceof HTMLElement) {
				debugDiv.lastChild.innerText += "."
			}
		} else {
			prevLog = txt
			const pre = document.createElement("p");
			pre.classList.add("text-xs")
			pre.textContent = txt;
			debugDiv.appendChild(pre);
		}
	}
	if (logToConsole) {
		console.log(txt)
	}
}

// ================================================================ //

class App {
	/** @type {Grafo} */ grafo
	/** @type {Repositorio} */ repo	
	/** @type {Historial} */ hist
	/** @type {Estado} */ #estado
	/** @type {SharedState} */ memory
	/** @type {View} */ view
	/** @type {Toolbar} */ toolbar

	constructor() {
		this.grafo = new Grafo();
		this.repo = new Repositorio();
		this.hist = new Historial(this.grafo);
		this.#estado = new EstadoInerte();
		this.memory = new SharedState();
		this.toolbar = new Toolbar(this.memory);
		this.view = new View(this.grafo, this.memory, this.toolbar.colorTool);
		
		this.repo.loadFromServer()
			.then(grafoDTO => {
				grafoDTO.nodos.forEach(nodo => this.grafo.agregarNodo(nodo));
				grafoDTO.relaciones.forEach(relacion => this.grafo.relaciones.set(relacion.id, relacion));
				this.view.drawAll();
				this.focusNodeFromHash();
			})
			.catch(error => console.error('Error loading data from server:', error));

		this.toolbar.updateHistoryButtons(this.hist.canUndo(), this.hist.canRedo());

		if (this.memory.zoomLocked) {
			this.toolbar.showZoomLockButton();
		} else {
			this.toolbar.showZoomUnlockButton();
		}

		this.setEstado(new EstadoNavegar());
		this.setupEventListeners();
		this.focusNodeFromHash();
	}

	/**
	 * @param {Estado} nuevoEstado 
	 */
	setEstado(nuevoEstado) {
		// El estado viejo limpia su desorden. // this.estado?.onExit?.(this);
        if (this.#estado && typeof this.#estado.onExit === 'function') {
            this.#estado.onExit(this);
        }
		// Cambiamos el estado
		if (nuevoEstado === null || nuevoEstado === undefined) {
			throw new Error('No se puede cambiar a un estado nulo o indefinido');
		}
		log(`Cambiando ${this.#estado ? this.#estado.constructor.name : 'null'} -> ${nuevoEstado.constructor.name}`);
		this.#estado = nuevoEstado;
		// El estado nuevo configura lo que necesita
        if (this.#estado && typeof this.#estado.onEnter === 'function') {
            this.#estado.onEnter(this);
        }
	}

	setupEventListeners() {
		window.addEventListener('hashchange', () => this.focusNodeFromHash());

		this.view.canvas.addEventListener("pointerdown", (e) => {
			this.view.canvas.setPointerCapture(e.pointerId); // evita que el pointermove o pointerup se pierda si el mouse sale del canvas (pointerleave).
			if (this.memory.evCache.some(ev => ev.pointerId === e.pointerId)) {
				console.warn(`PointerEvent with id ${e.pointerId} shouldn't already be in cache.`);
				this.memory.evCache = [];
			}
			this.memory.evCache.push(e); // Para manejar multi-touch.
			this.#estado.onPointerDown(this, e);
		});
		this.view.canvas.addEventListener("pointermove", (e) => { this.#estado.onPointerMove(this, e) });
		this.view.canvas.addEventListener("pointerup", (e) => {
			this.view.canvas.releasePointerCapture(e.pointerId);
			this.memory.evCache = this.memory.evCache.filter(ev => ev.pointerId !== e.pointerId);
			this.#estado.onPointerUp(this, e)
		});
		this.view.canvas.addEventListener("pointercancel", (e) => {
			this.view.canvas.releasePointerCapture(e.pointerId);
			this.memory.evCache = this.memory.evCache.filter(ev => ev.pointerId !== e.pointerId);
			this.#estado.onPointerCancel(this, e)
		});

		// this.view.canvas.addEventListener("pointerleave", (e) => { console.log("PointerLeave") });
		
		// Prevenir que click derecho abra el menú contextual nativo.
		this.view.canvas.addEventListener('contextmenu', (e) => { e.preventDefault() });

        this.view.canvas.addEventListener('wheel', (e) => { this.#estado.onWheel(this, e) });
		document.addEventListener('keydown', (e) => { this.#estado.onKeyDown(this, e) });

		window.addEventListener('resize', () => this.view.resizeToWindow());
		this.toolbar.toolPanBtn.addEventListener('click', () => this.setEstado(new EstadoNavegar()));
		this.toolbar.toolSelectBtn.addEventListener('click', () => this.setEstado(new EstadoSeleccionar()));
		this.toolbar.toolRelationBtn.addEventListener('click', () => this.setEstado(new EstadoTrazarRelacion()) );
		this.toolbar.toolAgregarBtn.addEventListener('click', () => this.setEstado(new EstadoAgregarNodo()) );

		this.toolbar.zoomLockBtn.addEventListener('click', () => this.unlockZoom());
		this.toolbar.zoomUnlockBtn.addEventListener('click', () => this.lockZoom());
		this.toolbar.zoomInBtn.addEventListener('click', () => this.view.zoomIn());
		this.toolbar.zoomOutBtn.addEventListener('click', () => this.view.zoomOut());

		this.toolbar.undoBtn.addEventListener('click', () => this.undo());
		this.toolbar.redoBtn.addEventListener('click', () => this.redo());
		
		this.toolbar.biggerBtn.addEventListener('click', () => this.makeSelectedBiggerType());
		this.toolbar.smallerBtn.addEventListener('click', () => this.makeSelectedSmallerType());
		this.toolbar.eliminarBtn.addEventListener('click', () => this.eliminarSeleccionados());

		this.toolbar.colorTool.buttons.forEach((btn, index) => {
			btn.addEventListener("click", () => this.seleccionarColor(index));
		});


		this.repo.onPending = () => { this.toolbar.showSavePending(); };
		this.repo.onLoading = () => { this.toolbar.showSaveLoading(); };
		this.repo.onSuccess = (msg) => { this.toolbar.showSaveSuccess(); };
		this.repo.onFailure = (msg) => { this.toolbar.showSaveFail(); };

	}

	

	/**
	 * @param {Comando[]} comandos 
	 */
	hacer(...comandos) {
		this.hist.do(...comandos);
		this.view.drawAll();
		this.toolbar.updateHistoryButtons(this.hist.canUndo(), this.hist.canRedo());
		this.repo.registrarAccion(comandos)
	}
	undo() {
		const accionRealizada = this.hist.undo();
		// console.log('App: undo performed. canUndo=', this.hist.canUndo(), 'canRedo=', this.hist.canRedo());
		this.view.drawAll();
		this.toolbar.updateHistoryButtons(this.hist.canUndo(), this.hist.canRedo());
		if (accionRealizada) {
			this.repo.registrarAccion(accionRealizada);
		}
	}
	redo() {
		const accionRealizada = this.hist.redo();
		this.view.drawAll();
		this.toolbar.updateHistoryButtons(this.hist.canUndo(), this.hist.canRedo());
		if (accionRealizada) {
			this.repo.registrarAccion(accionRealizada);
		}
	}

	lockZoom() {
		this.memory.zoomLocked = true;
		this.toolbar.showZoomLockButton();
		this.view.saveViewport();
	}
	unlockZoom() {
		this.memory.zoomLocked = false;
		this.toolbar.showZoomUnlockButton();
		this.view.saveViewport();
	}

	setBulkButtons() {
		if (app.memory.selectedNodes.length > 0 || app.memory.selectedRelations.length > 0) {
			app.toolbar.eliminarBtn.disabled = false;
		} else {
			app.toolbar.eliminarBtn.disabled = true;
		}
		if (app.memory.selectedNodes.length > 0) {
			app.toolbar.biggerBtn.disabled = false;
			app.toolbar.smallerBtn.disabled = false;
		} else {
			app.toolbar.biggerBtn.disabled = true;
			app.toolbar.smallerBtn.disabled = true;
		}
	}

	/**
	 * @param {string} nodoId
	 * @param {{ select?: boolean, center?: boolean }} [options]
	 * @returns {boolean}
	 */
	focusNodeById(nodoId, options = {}) {
		const { select = true, center = true } = options;
		if (!nodoId) {
			return false;
		}
		const nodo = this.grafo.nodos.get(nodoId);
		if (!nodo) {
			return false;
		}
		if (select) {
			this.clearSelection();
			this.memory.selectNode(nodo);
		}
		if (center) {
			const canvasCenterX = this.view.canvas.width / 2;
			const canvasCenterY = this.view.canvas.height / 2;
			this.view.viewport.x = canvasCenterX - nodo.pos.x * this.view.viewport.scale;
			this.view.viewport.y = canvasCenterY - nodo.pos.y * this.view.viewport.scale;
		}
		this.view.drawAll();
		this.view.saveViewport();
		return true;
	}

	focusNodeFromHash() {
		const rawHash = window.location.hash.replace(/^#/, '').trim();
		if (!rawHash) {
			return false;
		}
		return this.focusNodeById(rawHash);
	}

	/**
	 * @param {number} canvasX 
	 * @param {number} canvasY 
	 * @returns {[Nodo|null, Coord]}
	 */
	getNodoAt(canvasX, canvasY) {
		const worldPos = this.view.viewport.screenToWorld(canvasX, canvasY);
		// console.log("canvas:", canvasX, canvasY, "world:", Math.round(worldPos.x), Math.round(worldPos.y));
        return [
			this.view.geometria.findNodeAt(this.grafo, worldPos.x, worldPos.y),
			worldPos
		];
	}

	/**
	 * @param {number} canvasX 
	 * @param {number} canvasY 
	 * @returns {Relacion|null}
	 */
	getRelacionAt(canvasX, canvasY) {
		const worldPos = this.view.viewport.screenToWorld(canvasX, canvasY);
		return this.view.geometria.findRelationLineAt(this.grafo, worldPos.x, worldPos.y);
	}

	/**
	 * Select nodes within a rectangular area
	 * @param {number} x1 - Top-left world X coordinate of the rectangle
	 * @param {number} y1 - Top-left Yworld  coordinate of the rectangle
	 * @param {number} x2 - Bottom-right world X coordinate of the rectangle
	 * @param {number} y2 - Bottom-right world Y coordinate of the rectangle
	 * @returns {Nodo[]} Array of selected nodes
	 */
	getNodesInRect(x1, y1, x2, y2) {
		// Normalize rectangle coordinates
		const rectLeft = Math.min(x1, x2);
		const rectRight = Math.max(x1, x2);
		const rectTop = Math.min(y1, y2);
		const rectBottom = Math.max(y1, y2);
		const selectedNodes = [];
		this.grafo.nodos.forEach(node => {
			const { x, y } = node.pos;
			if (x >= rectLeft && x <= rectRight && y >= rectTop && y <= rectBottom) {
				selectedNodes.push(node);
			}
		});
		return selectedNodes;
	}

	/**
	 * @param {number} x1 
	 * @param {number} y1 
	 * @param {number} x2 
	 * @param {number} y2 
	 */
	selectNodesAndRelationsInRect(x1, y1, x2, y2) {
		const { selectedNodes: nodos, selectedRelations: relaciones} = this.view.geometria.getNodesAndRelationsInRectangle(this.grafo, x1, y1, x2, y2);
	}

	clearSelection() {
		this.memory.selectedNodes = [];
		this.memory.selectedRelations = [];
		this.view.drawAll();
		this.toolbar.disableBulkButtons();
	}

	eliminarSeleccionados() {
		if (app.memory.selectedNodes.length === 0 && app.memory.selectedRelations.length === 0) {
			alert("Nada seleccionado para eliminar.");
			return;
		}

		/** @type {number} */ let relacionesSinSeleccionar = 0;

		/** @type {(CmdEliminarNodo | CmdQuitarRelacion)[]} */	const cmds = [];

		// Add commands to delete selected relations
		app.memory.selectedRelations.forEach(rel => cmds.push({ comando: "quitarRelacion", relacionID: rel.id }));

		// Add commands to delete relations connected to deleted nodes that are not already in selected relations
		app.memory.selectedNodes.forEach(nodo => {
			app.grafo.relaciones.forEach(rel => {
				if (
					(rel.desde === nodo.id || rel.hasta === nodo.id) &&
					!app.memory.selectedRelations.some(selectedRel => selectedRel.id === rel.id) &&
					!cmds.some(cmd => cmd.comando === "quitarRelacion" && cmd.relacionID === rel.id)
				) {
					cmds.push({ comando: "quitarRelacion", relacionID: rel.id });
					relacionesSinSeleccionar++;
				}
			});
		});

		// Add commands to delete selected nodes
		app.memory.selectedNodes.forEach(nodo => cmds.push({ comando: "eliminarNodo", id: nodo.id }));

		// Confirmar con usuario
		if (app.memory.selectedNodes.length > 1 || app.memory.selectedRelations.length > 1 || relacionesSinSeleccionar > 1) {
			if (!confirm(`¿Eliminar selección de ${app.memory.selectedNodes.length} nodos y ${app.memory.selectedRelations.length + relacionesSinSeleccionar} relaciones?`)) {
				return;
			}
		}
		
		try {
			app.hacer(...cmds);
			app.clearSelection();
		} catch (err) {
			alert(err.message);
		}
	}

	/**
	 * @param {number} i
	 */
	seleccionarColor(i) {
		this.toolbar.colorTool.selectColor(i);
		if (this.memory.selectedNodes.length === 0) return;
		const cmds = [];
		for (const nodo of this.memory.selectedNodes) {
			cmds.push(crearComandoCambiarColor(nodo.id, i));
		}
		try {
			this.hacer(...cmds);
		} catch (err) {
			alert(err.message);
		}
	}

	/**
	 * @param {number} t1 
	 */
	makeSelectedType(t1) {
		console.log("Cambiando nodos a tipo", t1);
		if (this.memory.selectedNodes.length === 0) return;
		if (t1 > 5 || t1 < 0) {
			console.warn("Tipo de nodo inválido. Debe estar entre 0 y 5.");
			return;
		}
		/** @type {CmdCambiarTipoNodo[]} */ const cmds = [];
		for (const nodo of this.memory.selectedNodes) {
			cmds.push({ comando: "cambiarTipoNodo", id: nodo.id, t1: t1 });
		}
		try {
			this.hacer(...cmds);
		} catch (err) {
			alert(err.message);
		}
		this.view.drawAll();
	}

	makeSelectedBiggerType() {
		if (this.memory.selectedNodes.length === 0) return;
		/** @type {CmdCambiarTipoNodo[]} */ const cmds = [];
		for (const nodo of this.memory.selectedNodes) {
			if (nodo.t1 >= 5) continue; // límite arbitrario para no hacer nodos gigantes.
			cmds.push({ comando: "cambiarTipoNodo", id: nodo.id, t1: nodo.t1 + 1 });
		}
		try {
			this.hacer(...cmds);
		} catch (err) {
			alert(err.message);
		}
		this.view.drawAll();
	}

	makeSelectedSmallerType() {
		if (this.memory.selectedNodes.length === 0) return;
		/** @type {CmdCambiarTipoNodo[]} */ const cmds = [];
		for (const nodo of this.memory.selectedNodes) {
			if (nodo.t1 <= 1) continue; // límite para no hacer nodos invisibles o con tamaño negativo.
			cmds.push({ comando: "cambiarTipoNodo", id: nodo.id, t1: nodo.t1 - 1 });
		}
		try {
			this.hacer(...cmds);
		} catch (err) {
			alert(err.message);
		}
		this.view.drawAll();
	}

}

// ================================================================ //

/** @param {App} app @param {WheelEvent} e */
function zoomConRueda(app, e) {
	e.preventDefault();
	// console.log('Wheel event: deltaX=', e.deltaX, 'deltaY=', e.deltaY, 'clientX=', e.clientX, 'clientY=', e.clientY);
	if (app.memory.zoomLocked) {
		if (e.ctrlKey) {
			if (e.deltaY < 0) {
				app.view.zoomIntoPoint(e.clientX, e.clientY);
			} else {
				app.view.zoomOutFromPoint(e.clientX, e.clientY);
			}
		
		} else if (e.shiftKey) {
			if (e.deltaY < 0) {
				app.view.panLeft();
			} else {
				app.view.panRight();
			}

		} else {
			if (e.deltaY < 0) {
				app.view.panUp();
			} else {
				app.view.panDown();
			}
		}

	} else {
		if (e.ctrlKey) {
			if (e.deltaY < 0) {
				app.view.panUp();
			} else {
				app.view.panDown();
			}
		
		} else if (e.shiftKey) {
			if (e.deltaY < 0) {
				app.view.panLeft();
			} else {
				app.view.panRight();
			}

		} else {
			if (e.deltaY < 0) {
				app.view.zoomIntoPoint(e.clientX, e.clientY);
			} else {
				app.view.zoomOutFromPoint(e.clientX, e.clientY);
			}
		}
	}
}

/** @param {App} app @param {KeyboardEvent} e */
function keyboardTools(app, e) {
	if (false) {

	} else if (e.key === 'f' && (e.ctrlKey || e.metaKey)) {
		e.preventDefault();
		app.setEstado(new EstadoBuscarNodo());

	} else if (e.key >= '0' && e.key <= '9') {
		const number = parseInt(e.key);
		if (e.shiftKey) {
			app.makeSelectedType(number);
		} else {
			app.seleccionarColor(number)
		}
	
	} else if (e.key === 'ArrowUp') {
		app.view.panUp();
	} else if (e.key === 'ArrowDown') {
		app.view.panDown();
	} else if (e.key === 'ArrowLeft') {
		app.view.panLeft();
	} else if (e.key === 'ArrowRight') {
		app.view.panRight();

	} else if (e.key === '+') {
		if (!e.ctrlKey) app.view.zoomIn();
	} else if (e.key === '-') {
		if (!e.ctrlKey) app.view.zoomOut();
	
	} else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
		app.undo();
	} else if (e.key === 'y' && (e.ctrlKey || e.metaKey)) {
		app.redo();

	} else if (e.key === 'Escape') {
		app.clearSelection();
		window.location.hash = '';
		

	} else if (e.key === 'a') {
		app.setEstado(new EstadoNavegar());
		
	} else if (e.key === 's') {
		app.setEstado(new EstadoSeleccionar());
		
	} else if (e.key === 'd') {
		app.setEstado(new EstadoAgregarNodo());
		
	} else if (e.key === 'f') {
		app.setEstado(new EstadoTrazarRelacion());

	} else if (e.key === 'c') {
		app.view.panToCenter();

	} else if (e.key === 'q') {
		app.makeSelectedType(1);
	} else if (e.key === 'w') {
		app.makeSelectedType(2);
	} else if (e.key === 'e') {
		app.makeSelectedType(3);
	} else if (e.key === 'r') {
		app.makeSelectedType(4);
	} else if (e.key === 't') {
		app.makeSelectedType(5);
	}
}

// ================================================================ //

class SharedState {

	/** @property {PointerEvent[]} */ evCache; // Para manejar multi-touch. Guarda los eventos pointerdown activos (1 por dedo). Se limpia en pointerup o pointercancel.

	/** @type {Coord} */ lastCursorPos = { x: 0, y: 0 };

	/** @type {Nodo[]} */  selectedNodes = [];
	/** @type {Relacion[]} */  selectedRelations = [];

	/** @type {Nodo|null} */  singleDraggedNode = null;

	/** @type {Nodo|null} */  sourceNodeForRelation = null;
    /** @type {Coord|null} */ ghostLineEnd = null; // Coordenada donde está el mouse

	/** @type {Coord|null} */  selectRectangleOrigin = null;
	/** @type {Coord|null} */  selectRectangleEnd = null;

	/** @type {boolean} */ zoomLocked = false;

	/** @type {Coord|null} */ nodoFantasma

	constructor() {
		this.evCache = [];
	}

	/** @param {Coord} coords */
	mostrarNodoFantasma(coords) {
		this.nodoFantasma = coords;
	}
	desactivarNodoFantasma() {
		this.nodoFantasma = null;
	}

	// ======= Selección ======== //

	/**
	 * @param {Nodo} nodo 
	 * @returns boolean
	 */		
	estaSeleccionado(nodo) {
		return this.selectedNodes.includes(nodo);
	}

	/**
     * Toggle node selection
     * @param {Nodo} nodo - Node to toggle
     */
    toggleNodeSelection(nodo) {
        const index = this.selectedNodes.indexOf(nodo);
        if (index === -1) {
            this.selectedNodes.push(nodo);
        } else {
            this.selectedNodes.splice(index, 1);
        }
    }

	/**
     * Selects node if unselected
     * @param {Nodo} nodo - Node to select
     */
	selectNode(nodo) {
        const index = this.selectedNodes.indexOf(nodo);
        if (index === -1) {
            this.selectedNodes.push(nodo);
        }
	}

	// ======= Relación ======== //

	/**
	 * @param {Nodo} nodo 
	 * @returns boolean
	 */	
	isSourceNodeForRelation(nodo) {
		return this.sourceNodeForRelation === nodo;
	}

	/**
     * Selects relacion if unselected
     * @param {Relacion} relacion
     */
	selectRelation(relacion) {
		const index = this.selectedRelations.indexOf(relacion);
		if (index === -1) {
			this.selectedRelations.push(relacion);
		}
	}
	
	/**
	 * Toggle relacion selection
	 * @param {Relacion} relacion
	 */
	toggleRelationSelection(relacion) {
		const index = this.selectedRelations.indexOf(relacion);
		if (index === -1) {
			this.selectedRelations.push(relacion);
		} else {
			this.selectedRelations.splice(index, 1);
		}
	}

	/**
	 * @param {Relacion} relacion
	 * @return boolean
	 */
	esRelacionSeleccionada(relacion) {
		return this.selectedRelations.includes(relacion);
	}
}

/** @interface */
class Estado {

	/** @param {App} app */
	onEnter(app) {}
		
	/** @param {App} app */
	onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) { throw Error("onPointerDown not implemented"); }

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) { throw Error("onPointerMove not implemented"); }

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) { throw Error("onPointerUp not implemented"); }

	/** @param {App} app @param {PointerEvent} e */
	onPointerCancel(app, e) { throw Error("onPointerCancel not implemented"); }
	
	/** @param {App} app @param {WheelEvent} e */
	onWheel(app, e) {
		// throw Error("onWheel not implemented");
		zoomConRueda(app, e);
	}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) { 
		// throw Error("onKeyDown not implemented"); 
		keyboardTools(app, e);
	}

}

class EstadoInerte extends Estado {
	/** @param {App} app */
	// onEnter(app) {}
		
	/** @param {App} app */
	// onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerDown(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerMove(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerUp(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	// onKeyDown(app, e) {}
}

// Explorando el grafo sin editarlo.
class EstadoNavegar extends Estado {
	/** @type {Coord|null} */ lastClickPos = null;
	/** @type {number|null} */ lastClickTime = null;

	/** @param {App} app */
	onEnter(app) {
		app.toolbar.selectHandTool();
		app.view.setCursorStyle(CURSORS.GRAB);
	}

	/** @param {App} app */
	onExit(app) { 
		app.view.setCursorStyle(CURSORS.DEFAULT);
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) {
		if (e.button > 3) return; // responde a 0:izq 1:middle 2:right btn.
		const [nodoTarget, worldPos] = app.getNodoAt(e.clientX, e.clientY);
		const currentTime = Date.now();

		if (
			this.lastClickPos &&
			Math.abs(this.lastClickPos.x - e.clientX) < 5 &&
			Math.abs(this.lastClickPos.y - e.clientY) < 5 &&
			this.lastClickTime &&
			currentTime - this.lastClickTime < 300
		) {
			// Double click detected
			if (nodoTarget) {
				const url = `/nodos/${nodoTarget.id}`;
				document.location = url;
				// window.open(url, '_blank');
			}
		} else {
			// Single click or first click
			this.lastClickPos = { x: e.clientX, y: e.clientY };
			this.lastClickTime = currentTime;

			if (!nodoTarget) {
				app.setEstado(new EstadoMoviendoEspacio(e.clientX, e.clientY, "navegar"));
			}
		}
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) {
		const [nodoTarget, worldPos] = app.getNodoAt(e.clientX, e.clientY);
		if (nodoTarget) {
			if (
				e.buttons == 1 && // un botón presionado (debería ser izquierdo si la lógica en onPointerDown sigue estando bien)
				this.lastClickPos &&
				Math.abs(this.lastClickPos.x - e.clientX) < 5 &&
				Math.abs(this.lastClickPos.y - e.clientY) < 5
			) {
				app.setEstado(new EstadoMoviendoEspacio(e.clientX, e.clientY, "navegar"));
			} else {
				app.view.setCursorStyle(CURSORS.DEFAULT);
			}
		} else {
			app.view.setCursorStyle(CURSORS.GRAB);
		}
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {
		// Debería ser click singlar (cualquier botón) sobre un solo nodo si la lógica de onPointerDown y onPointerMove está bien.
		console.log("PointerUp sobre nodo")
	}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	// onKeyDown(app, e) {}
}

class EstadoMoviendoEspacio extends Estado {
	/** @property {number} */ lastX
	/** @property {number} */ lastY
	/** @property {"navegar"|"seleccionar"|"agregarNodo"|"trazarRelacion"|"trazandoRelacion"} */ estadoSiguiente
	
	
	/** @property {number} */ prevTouchesDistance

	/**
	 * @param {number} clickX
	 * @param {number} clickY
	 * @param {"navegar"|"seleccionar"|"agregarNodo"|"trazarRelacion"|"trazandoRelacion"} estadoSiguiente 
	 */
	constructor(clickX, clickY, estadoSiguiente) {
		super();
		this.lastX = clickX;
		this.lastY = clickY;
		this.estadoSiguiente = estadoSiguiente;
		this.prevTouchesDistance = -1;
	}

	/** @param {App} app */
	terminarMovimiento(app) {
		switch (this.estadoSiguiente) {
			case "navegar":
				return app.setEstado(new EstadoNavegar());
				
			case "seleccionar":
				return app.setEstado(new EstadoSeleccionar());

			case "agregarNodo":
				return app.setEstado(new EstadoAgregarNodo());

			case "trazarRelacion":
				return app.setEstado(new EstadoTrazarRelacion());
			
			case "trazandoRelacion":
				const origen = app.memory.sourceNodeForRelation;
				if (origen) {
					return app.setEstado(new EstadoTrazandoRelacion(origen));
				} else {
					return app.setEstado(new EstadoTrazarRelacion());
				}
			
			default:
				return app.setEstado(new EstadoSeleccionar());
		}
	}

	/** @param {App} app */
	onEnter(app) {
		app.view.setCursorStyle(CURSORS.GRABBING);
	}
		
	/** @param {App} app */
	onExit(app) {
		app.view.saveViewport();
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) {
		// Mover al punto medio para no saltar desde la posición recordada con un dedo.
		if (app.memory.evCache.length === 2) {
			const [touch1, touch2] = app.memory.evCache;
			this.lastX = (touch1.clientX + touch2.clientX) / 2;
			this.lastY = (touch1.clientY + touch2.clientY) / 2;
		} else {
			log("EvCache length: " + app.memory.evCache.length);
		}
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) { 
		// Update the event in the cache
		const index = app.memory.evCache.findIndex(ev => ev.pointerId === e.pointerId);
		if (index >= 0) {
			app.memory.evCache[index] = e;
		}

		if (app.memory.evCache.length === 2) {
			const [touch1, touch2] = app.memory.evCache;
			const currentTouchesDistance = Math.hypot(
				touch2.clientX - touch1.clientX,
				touch2.clientY - touch1.clientY
			);
			// Pinch zoom
			if (this.prevTouchesDistance > 0) {
				const scaleFactor = currentTouchesDistance / this.prevTouchesDistance;
                const newScale = app.view.viewport.scale * scaleFactor;
				if (app.view.viewport.setScale(newScale)) {
					const centerX = (touch1.clientX + touch2.clientX) / 2;
                    const centerY = (touch1.clientY + touch2.clientY) / 2;
                    app.view.viewport.x = centerX - (centerX - app.view.viewport.x) * scaleFactor;
                    app.view.viewport.y = centerY - (centerY - app.view.viewport.y) * scaleFactor;
                }
			}
			this.prevTouchesDistance = currentTouchesDistance;

			// Two finger pan
			const deltaX = (touch1.clientX - this.lastX + touch2.clientX - this.lastX) / 2;
			const deltaY = (touch1.clientY - this.lastY + touch2.clientY - this.lastY) / 2;
			this.lastX = (touch1.clientX + touch2.clientX) / 2;
			this.lastY = (touch1.clientY + touch2.clientY) / 2;
			app.view.pan(deltaX, deltaY);


		// Single touch pan
		} else if (e.isPrimary) {
			const deltaX = e.clientX - this.lastX;
			const deltaY = e.clientY - this.lastY;
			this.lastX = e.clientX;
			this.lastY = e.clientY;
			app.view.pan(deltaX, deltaY);
		}
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) { 
		if (app.memory.evCache.length < 2) {
			this.prevTouchesDistance = -1;
		}
		this.terminarMovimiento(app);
	}
	
	/** @param {App} app @param {PointerEvent} e */
	onPointerCancel(app, e) { 
		if (app.memory.evCache.length < 2) {
			this.prevTouchesDistance = -1;
		}
		this.terminarMovimiento(app);
	}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) {
		if (e.key === 'Escape') {
			this.terminarMovimiento(app);
		}
	}
}


class EstadoBuscarNodo extends Estado {

	/** @type {HTMLInputElement} */
	searchInput

	/** @type {HTMLDivElement} */
	resultadosDiv

	constructor() {
		super();
		let searchInput = document.getElementById("searchInput");
		if (!searchInput || !(searchInput instanceof HTMLInputElement)) {
			throw Error("No se encontró el elemento de input para búsqueda. Asegúrate de que exista un elemento con id 'searchInput' en el HTML.");
		}
		this.searchInput = searchInput;

		let resultadosDiv = document.getElementById("resultados");
		if (!resultadosDiv || !(resultadosDiv instanceof HTMLDivElement)) {
			throw Error("No se encontró el elemento para mostrar resultados de búsqueda. Asegúrate de que exista un elemento con id 'resultados' en el HTML.");
		}
		this.resultadosDiv = resultadosDiv;
	}

	/** @param {App} app */
	onEnter(app) {
		// this.searchInput.focus();
		this.searchInput.value = "";
		this.resultadosDiv.innerHTML = "";
		this.searchInput.focus();
	}
		
	/** @param {App} app */
	// onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) {
		console.log("input de búsqueda enfocado: ", e.target);
		// si e.target es canvas, salir de estado de búsqueda
		if (e.target instanceof HTMLCanvasElement) {
			app.setEstado(new EstadoNavegar());
		}
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) {
		if (e.key === 'Escape') {
			app.setEstado(new EstadoNavegar());
		}
		const query = this.searchInput.value.trim().toLowerCase();
		if (query.length === 0) {
			this.resultadosDiv.innerHTML = "";
		}
		if (query.length < 3) {
			return;
		}
		console.log("Buscando nodos con query:", this.searchInput.value);
		
		// Buscar en servidor /nodos/buscar.json
		fetch(`/nodos/buscar?q=${encodeURIComponent(query)}`)
			.then(response => response.json())
			.then(data => {
				// Limpiar resultados anteriores
				this.resultadosDiv.innerHTML = "";
				app.clearSelection();
				
				if (data.length === 0) {
					return;
				}
				// console.log("Nodos encontrados:", data);

				/**
				 * @type {{ NodoID: string; Titulo: string }[]}
				 */
				const nodosFound = data.map((/** @type {{ NodoID: string; Titulo: string }} */ item) => ({
					NodoID: item.NodoID,
					Titulo: item.Titulo
				}));

				nodosFound.forEach((found) => {
					const nodo = app.grafo.nodos.get(found.NodoID);
					if (nodo) {
						app.memory.selectNode(nodo)
					} else {
						console.warn(`Nodo con ID ${found.NodoID} no encontrado en el grafo local. Es posible que haya un desfasaje entre el servidor y el cliente.`);
					}
					// Append found nodes to search results container
					const resultItem = document.createElement("p");
					resultItem.textContent = found.Titulo;
					resultItem.classList.add("bg-slate-600", "p-1", "mt-1", "rounded", "cursor-pointer", "hover:bg-slate-500");
					resultItem.addEventListener("click", () => {
						const nodo = app.grafo.nodos.get(found.NodoID);
						if (nodo) {
							const targetHash = `#${found.NodoID}`;
							if (window.location.hash !== targetHash) {
								window.history.pushState(null, '', targetHash);
							}
							app.focusNodeById(found.NodoID);
						} else {
							alert("Nodo no encontrado en el grafo local.");
						}
					});
					this.resultadosDiv.appendChild(resultItem);
				});
				app.view.drawAll();

			})
			.catch(err => {
				console.error("Error al buscar nodos:", err);
				alert("Ocurrió un error al buscar nodos. Intenta de nuevo.");
			});

		// app.setEstado(new EstadoNavegar());
	}

}


class EstadoMoviendoNodos extends Estado {
	/** @property {number} */ originalClickX
	/** @property {number} */ originalClickY
	/** @property {Coord} */ lastPos = { x: 0, y: 0 }
	/** @property {Coord} */ originalPos = { x: 0, y: 0 }
	/** @property {Nodo[]} */ nodos

	/**
	 * @param {number} clickX 
	 * @param {number} clickY 
	 * @param {...Nodo} nodos - nodos que se están moviendo (puede ser uno o varios si hay selección múltiple)
	 */
	constructor(clickX, clickY, ...nodos) {
		super();
		this.originalClickX = clickX;
		this.originalClickY = clickY;
		this.nodos = nodos;
	}

	/** @param {App} app */
	cancelarMovimiento(app) {
		const totalDeltaX = this.lastPos.x - this.originalPos.x;
		const totalDeltaY = this.lastPos.y - this.originalPos.y;
		this.nodos.forEach(node => {
			node.pos.x -= totalDeltaX;
			node.pos.y -= totalDeltaY;
		});
		app.view.drawAll();
	}

	/** @param {App} app */
	onEnter(app) {
		if (this.nodos.length === 0) {
			console.error("Estado inválido: no se pueden mover 0 nodos");
		}
		this.originalPos = app.view.viewport.screenToWorld(this.originalClickX, this.originalClickY);
		this.lastPos = this.originalPos;
	}
		
	/** @param {App} app */
	// onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerDown(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) { 
		if (!e.isPrimary) return; // solo responde al dedo principal en caso de multi-touch.
		const wordPos = app.view.viewport.screenToWorld(e.clientX, e.clientY);
		const deltaX = wordPos.x - this.lastPos.x;
		const deltaY = wordPos.y - this.lastPos.y;
		this.lastPos = wordPos;
		this.nodos.forEach(nodo => {
			nodo.pos.x += deltaX;
			nodo.pos.y += deltaY;
		});
		app.view.drawAll();
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {
		if (this.nodos.length === 0) {
			return app.setEstado(new EstadoSeleccionar());
		}
		const totalDeltaX = Math.round(this.lastPos.x - this.originalPos.x);
		const totalDeltaY = Math.round(this.lastPos.y - this.originalPos.y);
		if (totalDeltaX === 0 && totalDeltaY === 0) {
			return app.setEstado(new EstadoSeleccionar());
		}
		/** @type {Comando[]} */ const cmds = [];
		this.nodos.forEach(nodo => {
			// Volver a posición original para luego ejecutar el movimiento final en una sola acción.
			nodo.pos.x -= totalDeltaX;
			nodo.pos.y -= totalDeltaY;
			cmds.push({ comando: "moverNodoDelta", id: nodo.id, deltaX: totalDeltaX, deltaY: totalDeltaY });
		});
		try {
			app.hacer(...cmds);
		} catch (err) {
			alert(err.message);
		}
		app.view.drawAll();
		return app.setEstado(new EstadoSeleccionar());
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerCancel(app, e) {
		this.cancelarMovimiento(app);
		return app.setEstado(new EstadoSeleccionar());
	}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) {
		if (e.key === 'Escape') {
			this.cancelarMovimiento(app);
			return app.setEstado(new EstadoSeleccionar());
		}
	}
}

class EstadoAgregarNodo extends Estado {

	/** @param {App} app */
	onEnter(app) {
		app.toolbar.selectAddTool();
		app.view.setCursorStyle(CURSORS.COPY);
		app.memory.mostrarNodoFantasma({ x: 0, y: 0 });
	}
		
	/** @param {App} app */
	onExit(app) {
		app.memory.desactivarNodoFantasma();
		app.view.drawAll();
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) {
		// Si hay dos dedos tocando, mover espacio.
		if (app.memory.evCache.length === 2) {
			const [touch1, touch2] = app.memory.evCache;
			const clientX = (touch1.clientX + touch2.clientX) / 2;
			const clientY = (touch1.clientY + touch2.clientY) / 2;
			return app.setEstado(new EstadoMoviendoEspacio(clientX, clientY, "agregarNodo"));
		}
		// Navegar con click derecho o presionando la rueda.
		if (e.button === 1 || e.button === 2) {
			return app.setEstado(new EstadoMoviendoEspacio(e.clientX, e.clientY, "agregarNodo"));
		}
		this.pointerDownEnEsteEstado = true;
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) {
		const [nodoTarget, worldPos] = app.getNodoAt(e.clientX, e.clientY);
		if (nodoTarget) return; // No movemos el nodo fantasma si el mouse está sobre otro nodo
		app.memory.mostrarNodoFantasma(worldPos);
		app.view.drawAll();
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {
		if (!this.pointerDownEnEsteEstado) return;
		app.setEstado(new EstadoAgregandoNodo(e.clientX, e.clientY));
	}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	// onKeyDown(app, e) {}
}


class EstadoAgregandoNodo extends Estado {
	/** @property {number} */ lastX
	/** @property {number} */ lastY
	/**
	 * @param {number} clickX
	 * @param {number} clickY
	 */
	constructor(clickX, clickY) {
		super();
		this.lastX = clickX;
		this.lastY = clickY;
	}

	/** @param {App} app */
	onEnter(app) {
		const worldPos = app.view.viewport.screenToWorld(this.lastX, this.lastY);
		const newNodoID = `nodo-${Date.now()}-${app.grafo.nodos.size + 1}-${Math.floor(Math.random() * 1000)}`;

		// app.toolbar.colorTool.selectedColor

		const prompter = new PrompterDialog();
		prompter.preguntar({
			title: "Agregar nodo",
			placeholder: "Habilidad o conocimiento",
			validate: (titulo) => {
				try {
					const cmd = crearNodo(new Nodo({ 
						id: newNodoID,
						titulo,
						pos: worldPos,
						t1: 1, t2: app.toolbar.colorTool.selectedIndex,
						descripcion: ''
					}));
					app.hacer(cmd);

				} catch (err) {
					throw err;
				}
				return null;
			}
		}).then(titulo => {
			console.log("Nodo agregado con título:", titulo);
			app.setEstado(new EstadoSeleccionar());
			
		}).catch(error => {
			console.log("Cancelado agregar nodo:", error);
			app.setEstado(new EstadoSeleccionar());
		});
	}
		
	/** @param {App} app */
	// onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerDown(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerMove(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerUp(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) {}
}

class EstadoCambiandoNombreNodo extends Estado {
	/** @property {Nodo} */ nodo
	/**
	 * @param {Nodo} nodo
	 */
	constructor(nodo) {
		super();
		this.nodo = nodo;
	}

	/** @param {App} app */
	onEnter(app) {
		const prompter = new PrompterDialog();
		prompter.preguntar({
			title: "Cambiar títuilo",
			defaultValue: this.nodo?.titulo || "",
			placeholder: "Habilidad o conocimiento",
			validate: (titulo) => {
				try {
					const cmd = cambiarTituloNodo(this.nodo.id, titulo);
					app.hacer(cmd);

				} catch (err) {
					throw err;
				}
				return null;
			}
		}).then(titulo => {
			console.log("Nodo cambió de título:", titulo);
			app.setEstado(new EstadoSeleccionar());
			
		}).catch(error => {
			console.log("Cancelado:", error);
			app.setEstado(new EstadoSeleccionar());
		});
	}
		
	/** @param {App} app */
	// onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerDown(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerMove(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerUp(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) {}
}


class EstadoSeleccionar extends Estado {

	/** @type {Nodo|null} */ lastTapTarget = null;
	/** @type {Nodo|null} */ nodoTarget = null;
	/** @type {boolean} */ pointerDownEnEsteEstado = false;

    constructor() {
        super();
        // Timers
        this.singleTapTimer = null;
        this.longPressTimer = null;
        
        // State tracking
        this.lastTapTime = 0;
        this.lastTapTarget = null; // Could be a Nodo or null (empty space)
        
        // Drag tracking
        this.startX = 0;
        this.startY = 0;
        this.hasMoved = false;

        // Configuration
        this.DOUBLE_TAP_DELAY = 250; // ms to wait for a second click
        this.LONG_PRESS_DELAY = 500; // ms to trigger long press
        this.MOVE_TOLERANCE = 5; // pixels of wiggle room before it's considered a "drag"
    }

	/** @param {App} app */
	onEnter(app) {
		app.toolbar.selectArrowTool();
		app.view.setCursorStyle(CURSORS.DEFAULT);
		app.setBulkButtons();
	}
		
	/** @param {App} app */
	onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) {

		// Si hay dos dedos tocando, mover espacio.
		if (app.memory.evCache.length === 2) {
			const [touch1, touch2] = app.memory.evCache;
			const clientX = (touch1.clientX + touch2.clientX) / 2;
			const clientY = (touch1.clientY + touch2.clientY) / 2;
			return app.setEstado(new EstadoMoviendoEspacio(clientX, clientY, "seleccionar"));
		}

		this.pointerDownEnEsteEstado = true;
		const [nodoTarget, worldPos] = app.getNodoAt(e.clientX, e.clientY);
		if (nodoTarget) {
			this.nodoTarget = nodoTarget; // Guardamos el objetivo del click para usarlo en los handlers de acción (click, long press, etc)
			// console.log("pointerDown en nodo:", nodoTarget.titulo);
		}
		
		// Navegar presionando la rueda no importa si es sobre nodo.
		if (e.button === 1) {
			return app.setEstado(new EstadoMoviendoEspacio(e.clientX, e.clientY, "seleccionar"));
		}
		
		// Con click derecho
		if (e.button === 2) {
			if (this.nodoTarget) {
				return app.setEstado(new EstadoTrazandoRelacion(this.nodoTarget));
				// TODO: menú contextual para nodo.
			} else {
				return app.setEstado(new EstadoMoviendoEspacio(e.clientX, e.clientY, "seleccionar"));
			}
		}

		this.startX = e.clientX;
        this.startY = e.clientY;
        this.hasMoved = false;

        // 1. Start the Long Press Timer
        this.longPressTimer = setTimeout(() => {
            this.longPressTimer = null; // Clear reference
            if (!this.hasMoved) {
                this.executeLongPress(app, this.nodoTarget, worldPos);
            }
        }, this.LONG_PRESS_DELAY);
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) {

		const relacionTarget = app.getRelacionAt(e.clientX, e.clientY);
		if (relacionTarget) {
			app.view.setCursorStyle(CURSORS.ALIAS);
		} else {
			app.view.setCursorStyle(CURSORS.DEFAULT);
		}

		if (!this.pointerDownEnEsteEstado) return;
		// Calculate distance moved
        const dx = Math.abs(e.clientX - this.startX);
        const dy = Math.abs(e.clientY - this.startY);

        // If moved beyond the tiny wiggle room, it's a drag
        if (dx > this.MOVE_TOLERANCE || dy > this.MOVE_TOLERANCE) {
            this.hasMoved = true;

            // Cancel the long press timer if they start dragging
            if (this.longPressTimer) {
                clearTimeout(this.longPressTimer);
                this.longPressTimer = null;
            }

            // --- ARRASTRANDO ---
            if (e.buttons === 1) {
				if (this.nodoTarget) {
					if (app.memory.estaSeleccionado(this.nodoTarget)) {
						return app.setEstado(new EstadoMoviendoNodos(e.clientX, e.clientY, ...app.memory.selectedNodes));
					} else {
						return app.setEstado(new EstadoMoviendoNodos(e.clientX, e.clientY, this.nodoTarget));
					}
				} else {
					return app.setEstado(new EstadoSeleccionando(app.view.viewport.screenToWorld(this.startX, this.startY)));
				}
			}
        }
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {
		this.nodoTarget = null;

		// 1. Handle drag ending (ignore clicks)
        if (this.hasMoved) {
            // End drag logic here
            return; 
        }

        // 2. Handle Long Press ending
        if (this.longPressTimer) {
            // User let go BEFORE the long press triggered. Cancel it.
            clearTimeout(this.longPressTimer);
            this.longPressTimer = null;
        } else {
            // Timer is null but we didn't move? The long press already fired. 
            // Don't trigger a click on top of a long press.
            return;
        }

        // 3. Handle Single vs Double Click
        const currentTime = Date.now();
		const [nodoTarget, worldPos] = app.getNodoAt(e.clientX, e.clientY);
		const relacionTarget = app.getRelacionAt(e.clientX, e.clientY);

        const isDoubleTap = (currentTime - this.lastTapTime < this.DOUBLE_TAP_DELAY) 
                            && (nodoTarget === this.lastTapTarget);

        if (isDoubleTap) {
            // DOUBLE CLICK DETECTED
			if (this.singleTapTimer) {
            	clearTimeout(this.singleTapTimer); // Stop the pending single click!
			}
            this.lastTapTime = 0; // Reset to prevent triple-click bugs
            
            this.executeDoubleClick(app, nodoTarget, worldPos, { x: e.clientX, y: e.clientY });
        } else {
            // SINGLE CLICK DETECTED (But we must wait to see if it becomes a double)
            this.lastTapTime = currentTime;
            this.lastTapTarget = nodoTarget;

            this.singleTapTimer = setTimeout(() => {
                this.executeSingleClick(app, nodoTarget, relacionTarget, worldPos);
            }, this.DOUBLE_TAP_DELAY);
        }
	}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) {
		if (e.key === 'Escape') {
			return app.clearSelection();
		}

		if (e.key === 'Delete' || e.key === 'Backspace') {
			return app.eliminarSeleccionados();
		}

		keyboardTools(app, e);
	}

	// --- Action Handlers --- //

	/**
	 * @param {App} app 
	 * @param {Nodo|null} nodoTarget 
	 * @param {Relacion|null} relacionTarget
	 * @param {Coord} pos 
	 */
    executeSingleClick(app, nodoTarget, relacionTarget, pos) {
        if (nodoTarget) {
			app.memory.toggleNodeSelection(nodoTarget);
			app.view.drawAll();

		} else if (relacionTarget) {
			app.memory.toggleRelationSelection(relacionTarget);
			app.view.drawAll();

        } else {
            app.clearSelection();
        }
		
		app.setBulkButtons();
    }

	/**
	 * @param {App} app 
	 * @param {Nodo|null} nodoTarget 
	 * @param {Coord} worldPos 
	 * @param {Coord} clickPos
	 */
    executeDoubleClick(app, nodoTarget, worldPos, clickPos) {
        if (nodoTarget) {
            app.setEstado(new EstadoCambiandoNombreNodo(nodoTarget));
        } else {
			app.setEstado(new EstadoAgregandoNodo(clickPos.x, clickPos.y));
        }
    }

	/**
	 * @param {App} app 
	 * @param {Nodo|null} nodoTarget 
	 * @param {Coord} pos 
	 */
    executeLongPress(app, nodoTarget, pos) {
        if (nodoTarget) {
            console.log("Long Press on Node: Context Menu or Start Relation");
        }
    }
}

class EstadoSeleccionando extends Estado {
	/** @type {Coord} */ startPos
	/** @type {Nodo[]} */  nodosSeleccionadosOriginales = [];
	/** @type {Relacion[]} */  relsSeleccionadosOriginales = [];

	/**
	 * @param {Coord} startPos 
	 */
	constructor(startPos) {
		super();
		this.startPos = startPos;
	}

	/** @param {App} app */
	onEnter(app) {
		this.nodosSeleccionadosOriginales = [...app.memory.selectedNodes];
		this.relsSeleccionadosOriginales = [...app.memory.selectedRelations];
		app.memory.selectRectangleOrigin = this.startPos;
		app.view.setCursorStyle(CURSORS.CROSSHAIR);
	}
		
	/** @param {App} app */
	onExit(app) {
		app.memory.selectRectangleOrigin = null;
		app.memory.selectRectangleEnd = null;
		app.view.drawAll();
		app.view.setCursorStyle(CURSORS.DEFAULT);
	}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerDown(app, e) {}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) {
		if (app.memory.selectRectangleOrigin == null) return;
		app.memory.selectRectangleEnd = app.view.viewport.screenToWorld(e.clientX, e.clientY);
		
		const intersectados = app.getNodesInRect(app.memory.selectRectangleOrigin.x, app.memory.selectRectangleOrigin.y, app.memory.selectRectangleEnd.x, app.memory.selectRectangleEnd.y)

		const { selectedNodes: nodos, selectedRelations: relaciones} = app.view.geometria.getNodesAndRelationsInRectangle(app.grafo, app.memory.selectRectangleOrigin.x, app.memory.selectRectangleOrigin.y, app.memory.selectRectangleEnd.x, app.memory.selectRectangleEnd.y);

		app.memory.selectedNodes = [...new Set([...this.nodosSeleccionadosOriginales, ...nodos])]; // Set remueve duplicados
		app.memory.selectedRelations = [...new Set([...this.relsSeleccionadosOriginales, ...relaciones])];

		app.view.drawAll();
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {
		app.setEstado(new EstadoSeleccionar());
	}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	// onKeyDown(app, e) {}

}

class EstadoTrazarRelacion extends Estado {
	/** @param {App} app */
	onEnter(app) {
		app.toolbar.selectRelationTool();
		app.view.setCursorStyle(CURSORS.ALIAS);
	}
		
	/** @param {App} app */
	// onExit(app) {}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) {		
		// Si hay dos dedos tocando, mover espacio.
		if (app.memory.evCache.length === 2) {
			const [touch1, touch2] = app.memory.evCache;
			const clientX = (touch1.clientX + touch2.clientX) / 2;
			const clientY = (touch1.clientY + touch2.clientY) / 2;
			return app.setEstado(new EstadoMoviendoEspacio(clientX, clientY, "trazarRelacion"));
		}
		// Navegar con click derecho o presionando la rueda.
		if (e.button === 1 || e.button === 2) {
			return app.setEstado(new EstadoMoviendoEspacio(e.clientX, e.clientY, "trazarRelacion"));
		}
		this.pointerDownEnEsteEstado = true;
	}
	
	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) {}
	
	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {
		if (!this.pointerDownEnEsteEstado) return;
		const [nodoTarget, worldPos] = app.getNodoAt(e.clientX, e.clientY);
		if (nodoTarget) {
			app.setEstado(new EstadoTrazandoRelacion(nodoTarget))
		} else {
			app.setEstado(new EstadoSeleccionar());
		}
	}
	
	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	// onKeyDown(app, e) {}
}

class EstadoTrazandoRelacion extends Estado {

	/** @type {boolean} */ recordarOrigen = false;

    /**
     * @param {Nodo} nodoOrigen
     */
    constructor(nodoOrigen) {
        super();
        this.nodoOrigen = nodoOrigen; 
    }

	/** @param {App} app */
	onEnter(app) {
		app.memory.sourceNodeForRelation = this.nodoOrigen;
		app.toolbar.selectRelationTool();
		app.view.setCursorStyle(CURSORS.ALIAS);
		app.view.drawAll();
	}
		
	/** @param {App} app */
	onExit(app) {
		if (!this.recordarOrigen) {
			app.memory.sourceNodeForRelation = null;
			app.memory.ghostLineEnd = null;
		}
        app.view.setCursorStyle('default'); // O el que corresponda a EstadoSeleccion
        app.view.drawAll(); 		
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerDown(app, e) {
		// Si hay dos dedos tocando, mover espacio.
		if (app.memory.evCache.length === 2) {
			const [touch1, touch2] = app.memory.evCache;
			const clientX = (touch1.clientX + touch2.clientX) / 2;
			const clientY = (touch1.clientY + touch2.clientY) / 2;
			this.recordarOrigen = true; // No perder origen al navegar, para poder volver a trazar.
			return app.setEstado(new EstadoMoviendoEspacio(clientX, clientY, "trazandoRelacion"));
		}
		// Navegar con click derecho o presionando la rueda.
		if (e.button === 1 || e.button === 2) {
			this.recordarOrigen = true; // No perder origen al navegar, para poder volver a trazar.
			return app.setEstado(new EstadoMoviendoEspacio(e.clientX, e.clientY, "trazandoRelacion"));
		}
		this.pointerDownEnEsteEstado = true;
        app.view.setCursorStyle('crosshair');
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerMove(app, e) {
		const worldPos = app.view.viewport.screenToWorld(e.clientX, e.clientY);
        app.memory.ghostLineEnd = worldPos;
        app.view.drawAll();
	}

	/** @param {App} app @param {PointerEvent} e */
	onPointerUp(app, e) {
		if (!this.pointerDownEnEsteEstado) return;
		const [nodoTarget, worldPos] = app.getNodoAt(e.clientX, e.clientY);
        if (!nodoTarget) {
			app.setEstado(new EstadoSeleccionar()); // Cancelar con click en vacío.
			return;
		}
		if (nodoTarget.id === this.nodoOrigen.id) {
			app.setEstado(new EstadoTrazarRelacion()); // Elegir otro origen para la relación.
			return;
		}
		try {
			app.hacer(relacionarNodos(this.nodoOrigen, nodoTarget));
		} catch (err) {
			alert(err.message);
			return; // reintentar sin salir del modo.
		}
        app.setEstado(new EstadoSeleccionar()); 
	}

	/** @param {App} app @param {PointerEvent} e */
	// onPointerCancel(app, e) {}
	
	/** @param {App} app @param {WheelEvent} e */
	// onWheel(app, e) {}

	/** @param {App} app @param {KeyboardEvent} e */
	onKeyDown(app, e) {
		if (e.key === 'Escape') {
            app.setEstado(new EstadoSeleccionar()); 
        }
	}
}


// ================================================================ //
// ========== Modelo ============================================== //

/**
 * Coordenada en el mundo del grafo.
 * @typedef {Object} Coord
 * @property {number} x
 * @property {number} y
 */

/**
 * @typedef {Object} Relacion
 * @property {string} id
 * @property {string} desde
 * @property {string} hasta
 * @property {number} tipo
 * @property {string} descripcion
 */


/**
 * @typedef {Object} GrafoDTO
 * @property {Nodo[]} nodos
 * @property {Relacion[]} relaciones
 */

class Nodo {
	/** @type {string} */ id = ''
	/** @type {Coord} */ pos = { x: 0, y: 0 }
	/** @type {number} - Representa tamaño y letra 0-9. */ t1 = 1
	/** @type {number} - Representa color 0-9. */ t2 = 1
	/** @type {string} */ titulo = ''
	/** @type {string} */ descripcion = ''

	/**
	 * @param {any} data
	 */
	constructor(data) {
		this.id = data.id
		this.pos = data.pos
		this.t1 = data.t1
		this.t2 = data.t2
		this.titulo = data.titulo
		this.descripcion = data.descripcion

		if (!this.titulo) throw new Error('Nodo debe tener un titulo');
	}
}

class Grafo {
	/** @type {Map<string, Nodo>} */ nodos = new Map();
	/** @type {Map<string, Relacion>} */ relaciones = new Map();

	/** 
	 * @param {Nodo} nodo
	 */
	agregarNodo(nodo) {
		if (nodo.id === undefined || nodo.id === null || nodo.id === '') {
			throw new Error('El nodo debe tener un id definido.');
		}
		if (this.nodos.has(nodo.id)) {
			throw new Error(`Nodo con id ${nodo.id} ya existe.`);
		}
		this.nodos.set(nodo.id, nodo);
	}

	/**
	 * @param {string} id 
	 * @param {string} title 
	 * @returns Nodo
	 */
	crearNodo(id, title) {
		const nuevoNodo = new Nodo({ id, titulo: title, pos: { x: 0, y: 0 }, t1: 1, t2: 1, descripcion: '' });
		this.agregarNodo(nuevoNodo);
		return nuevoNodo;
	}

	/**
	 * @param {string} id 
	 * @param {Coord} newPos
	 */
	moverNodo(id, newPos) {
		const nodo = this.nodos.get(id);
		if (!nodo) {
			throw new Error(`Nodo con id ${id} no encontrado.`);
		}
		nodo.pos = newPos;
	}

	/**
	 * @param {string} id 
	 * @param {number} deltaX
	 * @param {number} deltaY
	 */
	moverNodoDelta(id, deltaX, deltaY) {
		const nodo = this.nodos.get(id);
		if (!nodo) {
			throw new Error(`Nodo con id ${id} no encontrado.`);
		}
		nodo.pos.x += deltaX;
		nodo.pos.y += deltaY;
	}

	/**
	 * @param {string} id ID del nodo.
	 * @param {string} nuevoTitulo
	 */
	cambiarTituloNodo(id, nuevoTitulo) {
		const nodo = this.nodos.get(id);
		if (!nodo) {
			throw new Error(`CambiarTitulo: nodo con id ${id} no encontrado.`);
		}
		nodo.titulo = nuevoTitulo;
	}

	/**
	 * @param {string} id ID del nodo.
	 * @param {number} t1 Tipo de nodo, valor entre 0 y 9 representa el tamaño.
	 */
	cambiarTipoNodo(id, t1) {
		const nodo = this.nodos.get(id);
		if (!nodo) {
			throw new Error(`CambiarTipo: nodo con id ${id} no encontrado.`);
		}
		nodo.t1 = t1;
	}

	/**
	 * @param {string} id ID del nodo.
	 * @param {number} t2 Color del nodo, valor entre 0 y 9 que representa una paleta predefinida de colores.
	 */
	cambiarColorNodo(id, t2) {
		const nodo = this.nodos.get(id);
		if (!nodo) {
			throw new Error(`CambiarColor: nodo con id ${id} no encontrado.`);
		}
		nodo.t2 = t2;
	}

	/**
	 * Buscar la relación actual entre nodoA y nodoB en ambos sentidos.
	 * @param {string} nodoA
	 * @param {string} nodoB
	 * @returns {Relacion|null}
	 */
	buscarRelacionEntreNodos(nodoA, nodoB) {
		for (let relacion of this.relaciones.values()) {
			if ((relacion.desde === nodoA && relacion.hasta === nodoB) || (relacion.desde === nodoB && relacion.hasta === nodoA)) {
				return relacion;
			}
		}
		return null;
	}

	/**
	 * @param {string} relacionID 
	 * @param {string} idA 
	 * @param {string} idB 
	 * @param {number} tipo 
	 * @param {string} descripcion 
	 * @returns {Relacion}
	 */
	relacionarNodos(relacionID, idA, idB, tipo = 1, descripcion = '') {
		const nodoA = this.nodos.get(idA);
		const nodoB = this.nodos.get(idB);
		if (!nodoA) {
			throw new Error(`Nodo con id ${idA} no encontrado.`);
		}
		if (!nodoB) {
			throw new Error(`Nodo con id ${idB} no encontrado.`);
		}
		// check for already existing relation between the same nodes
		if (this.buscarRelacionEntreNodos(idA, idB)) {
			throw new Error(`Ya existe una relación entre los nodos ${idA} y ${idB}.`);
		}
		const nuevaRelacion = { id: relacionID, desde: idA, hasta: idB, tipo, descripcion };
		this.relaciones.set(relacionID, nuevaRelacion);
		return nuevaRelacion;
	}

	/**
	 * @param {string} idRelacion 
	 */
	quitarRelacion(idRelacion) {
		if (!this.relaciones.has(idRelacion)) {
			throw new Error(`Relación con id ${idRelacion} no encontrada.`);
		}
		this.relaciones.delete(idRelacion);
	}


	/**
	 * 
	 * @param {Comando} cmd 
	 */
	ejecutarComando(cmd) {
		switch (cmd.comando) {
			case 'crearNodo':
				this.agregarNodo(cmd.nodo);
				break;

			case 'eliminarNodo':
				this.nodos.delete(cmd.id);
				break;

			case 'moverNodo':
				this.moverNodo(cmd.id, cmd.pos);
				break;

			case 'moverNodoDelta':
				this.moverNodoDelta(cmd.id, cmd.deltaX, cmd.deltaY);
				break;

			case 'relacionarNodos':
				this.relacionarNodos(cmd.relacionID, cmd.nodoA, cmd.nodoB);
				break;
			
			case "quitarRelacion":
				this.quitarRelacion(cmd.relacionID);
				break;
			
			case "cambiarTituloNodo":
				this.cambiarTituloNodo(cmd.id, cmd.titulo)
				break;

			case "cambiarTipoNodo":
				this.cambiarTipoNodo(cmd.id, cmd.t1)
				break;

			case "cambiarColorNodo":
				this.cambiarColorNodo(cmd.id, cmd.t2)
				break;

			default:
				console.warn(`Grafo.ejecutar: Comando desconocido: ${cmd.comando}`);
		}
	}

	/**
	 * Debe poder invertir el comando antes de que sea ejecutado el original.
	 * @param {Comando} cmd
	 * @returns {Comando}
	 */
	invertirComando(cmd) {
		switch (cmd.comando) {
			case 'crearNodo':
				return { comando: 'eliminarNodo', id: cmd.nodo.id };

			case 'eliminarNodo': {
				const nodo = this.nodos.get(cmd.id);
				if (nodo) {
					return { comando: 'crearNodo', nodo: nodo };
				} else {
					console.warn(`No se encontró nodo con id ${cmd.id} para invertir comando eliminarNodo.`);
				}
				break;
			}

			case 'moverNodo': {
				const nodo = this.nodos.get(cmd.id);
				if (nodo) {
					return { comando: 'moverNodo', id: nodo.id, pos: nodo.pos };
				} else {
					console.warn(`No se encontró nodo con id ${cmd.id} para invertir comando moverNodo.`);
				}
				break;
			}

			case 'moverNodoDelta': {
				const nodo = this.nodos.get(cmd.id);
				if (nodo) {
					return { comando: 'moverNodoDelta', id: nodo.id, deltaX: -cmd.deltaX, deltaY: -cmd.deltaY };
				} else {
					console.warn(`No se encontró nodo con id ${cmd.id} para invertir comando moverNodo.`);
				}
				break;
			}

			case "cambiarTituloNodo": {
				const nodo = this.nodos.get(cmd.id);
				if (nodo) {
					return { comando: "cambiarTituloNodo", id: cmd.id, titulo: nodo.titulo }
				} else {
					console.warn(`No se encontró nodo con id ${cmd.id} para invertir comando cambiarTituloNodo.`);
				}
				break;	
			}

			case "cambiarTipoNodo": {
				const nodo = this.nodos.get(cmd.id);
				if (nodo) {
					return { comando: "cambiarTipoNodo", id: cmd.id, t1: nodo.t1 }
				} else {
					console.warn(`No se encontró nodo con id ${cmd.id} para invertir comando cambiarTipoNodo.`);
				}
				break;	
			}

			case "cambiarColorNodo": {
				const nodo = this.nodos.get(cmd.id);
				if (nodo) {
					return { comando: "cambiarColorNodo", id: cmd.id, t2: nodo.t2 }
				} else {
					console.warn(`No se encontró nodo con id ${cmd.id} para invertir comando cambiarColorNodo.`);
				}
				break;	
			}

			case "relacionarNodos":
				return { comando: 'quitarRelacion', relacionID: cmd.relacionID };

			case "quitarRelacion":
				const relacionPorEliminar = this.relaciones.get(cmd.relacionID);
				if (relacionPorEliminar) {
					return { 
						comando: 'relacionarNodos', 
						relacionID: relacionPorEliminar.id,
						nodoA: relacionPorEliminar.desde, 
						nodoB: relacionPorEliminar.hasta,
						// tipo y descripcion podrían ser necesarios si el comando 'relacionarNodos' los requiere
					};
				} else {
					console.warn(`No se encontró relación con id ${cmd.relacionID} para invertir comando quitarRelacion.`);
				}
				break;

			case "noAccion":
				break;

			// Agregar casos para otros tipos de comandos
		}
		return { comando: 'noAccion' };
	}

}

// ================================================================ //
// ========== Comandos ============================================ //

/**
 * @typedef {Object} CmdNull
 * @property {"noAccion"} comando
 */

/**
 * Un comando representa una operación atómica.
 * @typedef { CmdNull
 * | CmdCrearNodo
 * | CmdEliminarNodo
 * | CmdMoverNodo
 * | CmdMoverNodoDelta
 * | CmdRelacionarNodos
 * | CmdQuitarRelacion
 * | CmdCambiarTituloNodo
 * | CmdCambiarTipoNodo
 * | CmdCambiarColorNodo 
 * } Comando
 */

/**
 * @typedef {Object} CmdCrearNodo
 * @property {"crearNodo"} comando
 * @property {Nodo} nodo
 */

/**
 * @typedef {Object} CmdEliminarNodo
 * @property {"eliminarNodo"} comando
 * @property {string} id
 */

/**
 * @typedef {Object} CmdMoverNodo
 * @property {"moverNodo"} comando
 * @property {string} id
 * @property {Coord} pos
 */

/**
 * @typedef {Object} CmdMoverNodoDelta
 * @property {"moverNodoDelta"} comando
 * @property {string} id
 * @property {number} deltaX
 * @property {number} deltaY
 */

/**
 * @typedef {Object} CmdCambiarTituloNodo
 * @property {"cambiarTituloNodo"} comando
 * @property {string} id
 * @property {string} titulo
 */

/**
 * @typedef {Object} CmdCambiarTipoNodo
 * @property {"cambiarTipoNodo"} comando
 * @property {string} id
 * @property {number} t1
 */

/**
 * @typedef {Object} CmdCambiarColorNodo
 * @property {"cambiarColorNodo"} comando
 * @property {string} id
 * @property {number} t2
 */

/**
 * @typedef {Object} CmdRelacionarNodos
 * @property {"relacionarNodos"} comando
 * @property {string} relacionID
 * @property {string} nodoA
 * @property {string} nodoB
 */

/**
 * @typedef {Object} CmdQuitarRelacion
 * @property {"quitarRelacion"} comando
 * @property {string} relacionID
 */

// ================================================================ //

/**
 * @param {string} id ID del nodo.
 * @param {string} nuevoTitulo
 * @returns {CmdCambiarTituloNodo}
 */
function cambiarTituloNodo(id, nuevoTitulo) {
	return { comando: "cambiarTituloNodo", id: id, titulo: nuevoTitulo }
}

/**
 * @param {string} id ID del nodo.
 * @param {number} t1 Tipo de nodo, valor entre 0 y 9 representa el tamaño.
 * @returns {CmdCambiarTipoNodo}
 */
function cambiarTipoNodo(id, t1) {
	return { comando: "cambiarTipoNodo", id: id, t1: t1 }
}

/**
 * @param {string} id ID del nodo.
 * @param {number} t2 Color del nodo, valor entre 0 y 9 que representa una paleta predefinida de colores.
 * @returns {CmdCambiarColorNodo}
 */
function crearComandoCambiarColor(id, t2) {
	return { comando: "cambiarColorNodo", id: id, t2: t2 }
}

/**
 * @param {Nodo} nodo
 * @returns {CmdCrearNodo}
 */
function crearNodo(nodo) {
	return { comando: "crearNodo", nodo: nodo }
}

/**
 * @param {Nodo} nodoA
 * @param {Nodo} nodoB
 * @returns {CmdRelacionarNodos}
 */
function relacionarNodos(nodoA, nodoB) {
	if (nodoA.id === nodoB.id) {
		throw new Error("No se puede relacionar un nodo consigo mismo.");
	}
	if (nodoA.id === undefined || nodoA.id === null || nodoA.id === '' || nodoB.id === undefined || nodoB.id === null || nodoB.id === '') {
		throw new Error("Ambos nodos deben tener un id definido para crear una relación.");
	}
	const relacionID = `r-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
	return { comando: "relacionarNodos", relacionID: relacionID, nodoA: nodoA.id, nodoB: nodoB.id }
}


// ================================================================ //
// ========== Historial =========================================== //

/**
 * Una accion puede ser una serie de comandos que se ejecutan juntos, por
 * ejemplo, mover un conjunto de nodos seleccionados.
 * @typedef {Comando[]} Accion
 */

/**
 * Historial de acciones para permitir undo/redo.
 */
class Historial {
    /** @type {Accion[]} */ #undoStack = []
    /** @type {Accion[]} */ #redoStack = []
    /** @type {Grafo} */ #grafo

	/** @param {Grafo} grafo */
	constructor(grafo) {
		this.#grafo = grafo
	}

	canUndo() {
		return this.#undoStack.length > 0;
	}
	canRedo() {
		return this.#redoStack.length > 0;
	}

	/**
	 * El usuario hace algo.
	 * @param {Comando[]} comandos
	 */
	do(...comandos) {
		const accion = comandos
			.map(cmd => { return cmd })
			.filter(cmd => cmd !== null)
		if (accion.length === 0) return

		const inversa = accion
			.map(cmd => this.#grafo.invertirComando(cmd))
			.filter(inverted => inverted !== null)
			.reverse();
		if (inversa.length === 0) return

		this.#ejecutar(accion)
		this.#redoStack = []
		this.#undoStack.push(inversa)
	}

	undo() {
		const accion = this.#undoStack.pop()
		if (!accion) return

		const inversa = accion
			.map(cmd => this.#grafo.invertirComando(cmd))
			.filter(inverted => inverted !== null) // Filtrar comandos invertidos nulos o no aplicables
			.reverse();
		if (inversa.length === 0) return

		this.#ejecutar(accion)
		this.#redoStack.push(inversa)
		return accion
	}

	redo() {
		const accion = this.#redoStack.pop()
		if (!accion) return

		const inversa = accion
			.map(cmd => this.#grafo.invertirComando(cmd))
			.filter(inverted => inverted !== null) // Filtrar comandos invertidos nulos o no aplicables
			.reverse();
		if (inversa.length === 0) return

		this.#ejecutar(accion)
		this.#undoStack.push(inversa)
		return accion
	}

	/**
	 * Ejecutar comandos atómicos de la acción.
	 * @param {Accion} accion
	 */
	#ejecutar(accion) {
		for (const cmd of accion) {
			this.#grafo.ejecutarComando(cmd)
		}
	}
}

// ================================================================ //
// ========== Viewport ============================================ //

/**
 * Viewport transformation and navigation state for infinite canvas.
 * Las coordenadas del mundo son las del canvas.
 * Las coordenadas screen son del dispositivo sobre el canvas (0,0 en esquina superior izquierda).
 */
class Viewport {
	/**
	 * @param {number} x - Initial X offset
	 * @param {number} y - Initial Y offset
	 * @param {number} scale - Initial scale factor
	 * @param {number} minScale - Minimum allowed scale
	 * @param {number} maxScale - Maximum allowed scale
	 */
	constructor(x = 0, y = 0, scale = 1, minScale = 0.05, maxScale = 10) {
		this.x = x;
		this.y = y;
		this.scale = scale;
		this.minScale = minScale;
		this.maxScale = maxScale;
	}

	/**
	 * Converts screen coordinates to world coordinates
	 * @param {number} screenX - Screen X coordinate
	 * @param {number} screenY - Screen Y coordinate
	 * @returns {{x: number, y: number}} World coordinates
	 */
	screenToWorld(screenX, screenY) {
		return {
			x: Math.round((screenX - this.x) / this.scale),
			y: Math.round((screenY - this.y) / this.scale)
		};
	}

	/**
	 * Converts world coordinates to screen coordinates
	 * @param {number} worldX - World X coordinate
	 * @param {number} worldY - World Y coordinate
	 * @returns {{x: number, y: number}} Screen coordinates
	 */
	worldToScreen(worldX, worldY) {
		return {
			x: Math.round(worldX * this.scale + this.x),
			y: Math.round(worldY * this.scale + this.y)
		};
	}

	/**
	 * Updates viewport scale with bounds checking
	 * @param {number} newScale - New scale value
	 * @returns {boolean} True if scale was updated
	 */
	setScale(newScale) {
		newScale = Math.round(newScale * 100) / 100; // Disminuir problemas con renderizar texto borroso?
		if (newScale >= this.minScale && newScale <= this.maxScale) {
			this.scale = newScale;
			return true;
		}
		return false;
	}
}



// ================================================================ //

class Geometria {
	/**
	 * @param {Nodo} nodo 
	 * @returns number
	 */
	getRadio(nodo) {
		return 10 + nodo.t1 * 20; // tamaño base + incremento por t1
	}

	/**
	 * Check if a point is inside this node
	 * @param {Nodo} nodo 
	 * @param {number} x - X coordinate
	 * @param {number} y - Y coordinate
	 * @returns {boolean} True if point is inside the node
	 */
	insideNodo(nodo, x, y) {
		const dx = x - nodo.pos.x;
		const dy = y - nodo.pos.y;
		// console.log(`Point (${x.toFixed(2)}, ${y.toFixed(2)}) is ${Math.sqrt(dx * dx + dy * dy) <= this.getRadio(nodo)} inside nodo ${nodo.id} at (${nodo.pos.x.toFixed(2)}, ${nodo.pos.y.toFixed(2)}) with radius ${this.getRadio(nodo)}`);
		return Math.sqrt(dx * dx + dy * dy) <= this.getRadio(nodo);
	}

	/**
	 * Find node at world coordinates
	 * @param {Grafo} grafo 
	 * @param {number} worldX - World X coordinate
	 * @param {number} worldY - World Y coordinate
	 * @returns {Nodo|null} Found node or null
	 */
	findNodeAt(grafo, worldX, worldY) {
		for (const nodo of grafo.nodos.values()) {
			if (this.insideNodo(nodo, worldX, worldY)) {
				// console.log(`Found node ${nodo.id} at (${worldX.toFixed(2)}, ${worldY.toFixed(2)})`);
				return nodo;
			}
		}
		return null;
	}

	/**
	 * Find node at world coordinates
	 * @param {Grafo} grafo 
	 * @param {number} worldX - World X coordinate
	 * @param {number} worldY - World Y coordinate
	 * @returns {Relacion|null} Found relation line or null
	 */
	findRelationLineAt(grafo, worldX, worldY) {
		for (const relacion of grafo.relaciones.values()) {
			const nodoA = grafo.nodos.get(relacion.desde);
			const nodoB = grafo.nodos.get(relacion.hasta);
			if (nodoA && nodoB) {
				const [lineStart, lineEnd] = this.getLineBetweenNodes(nodoA, nodoB);
				const dist = this.pointToLineDistance(worldX, worldY, lineStart.x, lineStart.y, lineEnd.x, lineEnd.y);
				if (dist <= 5) { // umbral de selección para líneas
					return relacion;
				}
			}
		}
		return null;
	}

	/**
	 * @param {Nodo} desdeNodo
	 * @param {Nodo} hastaNodo
	 * @returns {[Coord, Coord]} Coordenadas de inicio y fin de la línea entre los nodos, ajustadas para no tocar el centro de los nodos.
	 */
	getLineBetweenNodes(desdeNodo, hastaNodo) {
		// Calculate line endpoints (from edge of circles)
		const dx = hastaNodo.pos.x - desdeNodo.pos.x;
		const dy = hastaNodo.pos.y - desdeNodo.pos.y;
		const distance = Math.sqrt(dx * dx + dy * dy);

		if (distance === 0) return [{ x: desdeNodo.pos.x, y: desdeNodo.pos.y }, { x: desdeNodo.pos.x, y: desdeNodo.pos.y }]; // Evitar división por cero, aunque esto debería ser manejado por validación de relaciones.

		const unitX = dx / distance;
		const unitY = dy / distance;

		const startX = desdeNodo.pos.x + unitX * this.getRadio(desdeNodo);
		const startY = desdeNodo.pos.y + unitY * this.getRadio(desdeNodo);
		const endX = hastaNodo.pos.x - unitX * this.getRadio(hastaNodo);
		const endY = hastaNodo.pos.y - unitY * this.getRadio(hastaNodo);
		return [{ x: startX, y: startY }, { x: endX, y: endY }];
	}

	/**
	 * Find nodes and relations that intersect with a selection rectangle defined by two world coordinates (x1, y1) and (x2, y2).
	 * @param {Grafo} grafo
	 * @param {number} x1 - World X coordinate of first corner of rectangle
	 * @param {number} y1 - World Y coordinate of first corner of rectangle
	 * @param {number} x2 - World X coordinate of opposite corner of rectangle
	 * @param {number} y2 - World Y coordinate of opposite corner of rectangle
	 * @return {{selectedNodes: Nodo[], selectedRelations: Relacion[]}} Object containing arrays of selected nodes and relations
	 */
	getNodesAndRelationsInRectangle(grafo, x1, y1, x2, y2) {
		const selectedNodes = [];
		const selectedRelations = [];

		for (const nodo of grafo.nodos.values()) {
			if (nodo.pos.x >= Math.min(x1, x2) && nodo.pos.x <= Math.max(x1, x2) &&
				nodo.pos.y >= Math.min(y1, y2) && nodo.pos.y <= Math.max(y1, y2)) {
				selectedNodes.push(nodo);
			}
		}

		for (const relacion of grafo.relaciones.values()) {
			const nodoA = grafo.nodos.get(relacion.desde);
			const nodoB = grafo.nodos.get(relacion.hasta);
			if (nodoA && nodoB) {
				const [lineStart, lineEnd] = this.getLineBetweenNodes(nodoA, nodoB);
				// Verificar si la línea intersecta el rectángulo de selección
				if (this.lineIntersectsRect(lineStart.x, lineStart.y, lineEnd.x, lineEnd.y, x1, y1, x2, y2)) {
					selectedRelations.push(relacion);
				}
			}
		}

		return { selectedNodes, selectedRelations };
	}

	/**
	 * Calculate distance from point to line segment
	 * @param {number} px - Point X
	 * @param {number} py - Point Y
	 * @param {number} x1 - Line start X
	 * @param {number} y1 - Line start Y
	 * @param {number} x2 - Line end X
	 * @param {number} y2 - Line end Y
	 * @return {number} Distance from point to line segment
	 * Fuente: https://stackoverflow.com/a/1501725/12347616
	 * */
	pointToLineDistance(px, py, x1, y1, x2, y2) {
		const A = px - x1;
		const B = py - y1;
		const C = x2 - x1;
		const D = y2 - y1;
		const dot = A * C + B * D;
		const len_sq = C * C + D * D;
		let param = -1;
		if (len_sq !== 0) // in case of 0 length line
			param = dot / len_sq;

		let xx, yy;
		if (param < 0) {
			xx = x1;
			yy = y1;
		}
		else if (param > 1) {
			xx = x2;
			yy = y2;
		}
		else {
			xx = x1 + param * C;
			yy = y1 + param * D;
		}
		const dx = px - xx;
		const dy = py - yy;
		return Math.sqrt(dx * dx + dy * dy);
	}

	/**
	 * Check if line is contained within or intersects the rectangle area.
	 * @param {number} x1 - Line start X
	 * @param {number} y1 - Line start Y
	 * @param {number} x2 - Line end X
	 * @param {number} y2 - Line end Y
	 * @param {number} rx1 - Rect X1
	 * @param {number} ry1 - Rect Y1
	 * @param {number} rx2 - Rect X2
	 * @param {number} ry2 - Rect Y2
	 * @return {boolean} True if line is contained within or intersects the rectangle area
	 * */
	lineIntersectsRect(x1, y1, x2, y2, rx1, ry1, rx2, ry2) {
		// Normalize rectangle coordinates
		const rectLeft = Math.min(rx1, rx2);
		const rectRight = Math.max(rx1, rx2);
		const rectTop = Math.min(ry1, ry2);
		const rectBottom = Math.max(ry1, ry2);

		// Check if both points of the line are inside the rectangle
		/**
		 * @param {number} px @param {number} py @returns {boolean}
		 */
		const pointInsideRect = (px, py) => (
			px >= rectLeft && px <= rectRight && py >= rectTop && py <= rectBottom
		);

		if (pointInsideRect(x1, y1) || pointInsideRect(x2, y2)) {
			return true;
		}

		// Check if the line intersects any of the rectangle's edges
		return (
			this.lineIntersectsLine(x1, y1, x2, y2, rectLeft, rectTop, rectRight, rectTop) || // Top edge
			this.lineIntersectsLine(x1, y1, x2, y2, rectRight, rectTop, rectRight, rectBottom) || // Right edge
			this.lineIntersectsLine(x1, y1, x2, y2, rectRight, rectBottom, rectLeft, rectBottom) || // Bottom edge
			this.lineIntersectsLine(x1, y1, x2, y2, rectLeft, rectBottom, rectLeft, rectTop) // Left edge
		);
	}

	/**
	 * Check if two line segments intersect
	 * @param {number} x1 - Line1 start X
	 * @param {number} y1 - Line1 start Y
	 * @param {number} x2 - Line1 end X
	 * @param {number} y2 - Line1 end Y
	 * @param {number} x3 - Line2 start X
	 * @param {number} y3 - Line2 start Y
	 * @param {number} x4 - Line2 end X
	 * @param {number} y4 - Line2 end Y
	 * @return {boolean} True if lines intersect
	 * Fuente: https://stackoverflow.com/a/306332/12347616
	 * */
	lineIntersectsLine(x1, y1, x2, y2, x3, y3, x4, y4) {
		const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
		if (denom === 0) return false; // Lines are parallel

		const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
		const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;

		return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
	}

}


// 3863 -1502

// ================================================================ //

/**
 * @typedef {"alias"|"all-scroll"|"auto"|"cell"|"context-menu"|"col-resize"|"copy"|"crosshair"|"default"|"e-resize"|"ew-resize"|"grab"|"grabbing"|"help"|"move"|"n-resize"|"ne-resize"|"nesw-resize"|"ns-resize"|"nw-resize"|"nwse-resize"|"no-drop"|"none"|"not-allowed"|"pointer"|"progress"|"row-resize"|"s-resize"|"se-resize"|"sw-resize"|"text"|"vertical-text"|"w-resize"|"wait"|"zoom-in"|"zoom-out"} CSSCursor
 */

/**
 * @readonly 
 * @enum {CSSCursor} */
const CURSORS = {
	/** Cursor por defecto (flecha)				@type {CSSCursor} */ DEFAULT: 			"default",
	/** Link/click disponible (mano apuntando) 	@type {CSSCursor} */ POINTER: 			"pointer",
	/** Texto seleccionable o editable (I beam)	@type {CSSCursor} */ TEXT: 			"text",
	/** Texto seleccionable vertical (I beam)	@type {CSSCursor} */ TEXT_VERTICAL: 	"vertical-text",
	
	/** Celdas de una tabla (cruz gorda)		@type {CSSCursor} */ CELL: 			"cell",
	/** Selección precisa (cruceta delgada)		@type {CSSCursor} */ CROSSHAIR: 		"crosshair",
	
	/** Se puede mover (cruceta de flechas)		@type {CSSCursor} */ MOVE: 			"move",
	/** Scroll cualquier dirección (cruceta)	@type {CSSCursor} */ ALL_SCROLL: 		"all-scroll",

	/** Se puede arrastrar un elemento (mano)	@type {CSSCursor} */ GRAB: 			"grab",
	/** Arrastrando un elemento (mano cerrada)	@type {CSSCursor} */ GRABBING: 		"grabbing",
	/** No se puede soltar un elemento (mano)	@type {CSSCursor} */ NO_DROP: 			"no-drop",
	
	/** Pensando, sin interacciones (spinner) 	@type {CSSCursor} */ WAIT: 			"wait",
	/** Pensando, puede interactuar (arrow&spn)	@type {CSSCursor} */ PROGRESS: 		"progress",
	
	/** No se permite la acción 				@type {CSSCursor} */ NOT_ALLOWED: 		"not-allowed",
	/** Cursor de ayuda 						@type {CSSCursor} */ HELP: 			"help",
	
	/** Menú contextual disponible (flecha)		@type {CSSCursor} */ CONTEXT_MENU: 	"context-menu",
	/** Crear un link o alias (arrow & link)	@type {CSSCursor} */ ALIAS: 			"alias",
	/** Copiar (arrow & plus)					@type {CSSCursor} */ COPY: 			"copy",
	
	/** Cursor de zoom in 						@type {CSSCursor} */ ZOOM_IN: 			"zoom-in",
	/** Cursor de zoom out 						@type {CSSCursor} */ ZOOM_OUT: 		"zoom-out",

	/** Redimensionar columna (flecha-horiz)	@type {CSSCursor} */ RESIZE_COL: 		"col-resize",
	/** Redimensionar fila (flecha-vertical)	@type {CSSCursor} */ RESIZE_ROW: 		"row-resize",
	/** Redimensionar horizontal 				@type {CSSCursor} */ RESIZE_EW: 		"ew-resize",
	/** Redimensionar vertical 					@type {CSSCursor} */ RESIZE_NS: 		"ns-resize",
	/** Redimensionar este (derecha) 			@type {CSSCursor} */ RESIZE_E: 		"e-resize",
	/** Redimensionar oeste (izquierda)			@type {CSSCursor} */ RESIZE_W: 		"w-resize",
	/** Redimensionar norte (arriba)			@type {CSSCursor} */ RESIZE_N: 		"n-resize",
	/** Redimensionar sur (abajo)				@type {CSSCursor} */ RESIZE_S: 		"s-resize",
	/** Redimensionar noreste 					@type {CSSCursor} */ RESIZE_NE: 		"ne-resize",
	/** Redimensionar noroeste 					@type {CSSCursor} */ RESIZE_NW: 		"nw-resize",
	/** Redimensionar sureste 					@type {CSSCursor} */ RESIZE_SE: 		"se-resize",
	/** Redimensionar suroeste 					@type {CSSCursor} */ RESIZE_SW: 		"sw-resize",
	/** Redimensionar diagonal noreste-suroeste @type {CSSCursor} */ RESIZE_NESW: 		"nesw-resize",
	/** Redimensionar diagonal noroeste-sureste @type {CSSCursor} */ RESIZE_NWSE: 		"nwse-resize",

	/** Cursor automático						@type {CSSCursor} */ AUTO: 			"auto",
	/** Cursor invisible 						@type {CSSCursor} */ NONE: 			"none"
};


class View {
	/** @type {Grafo} */ grafo;

	/** @type {Viewport} */ viewport = new Viewport();
	/** @type {SharedState} */ sharedState;
	/** @type {Geometria} */ geometria = new Geometria();
	/** @type {ColorTool} */ colors
	/** @type {HTMLCanvasElement} */ canvas;
	/** @type {CanvasRenderingContext2D} */ ctx;

	/**
	 * Creates an instance of the application.
	 * @param {Grafo} grafo - The graph model to be visualized and manipulated.
	 * @param {SharedState} uiState - The UI state object that holds the current tool, selection, and other UI-related state.
	 * @param {ColorTool} colorTool para convertir t2 en color
	 * @param {string} canvasId - The ID of the canvas element to be used for rendering.
	 */
	constructor(grafo, uiState, colorTool, canvasId = "canvas") {

		const canvas = document.getElementById(canvasId);
		if (!(canvas instanceof HTMLCanvasElement)) {
			throw new Error('Error: No se puede iniciar aplicación: Element with ID "' + canvasId + '" is not a canvas.');
		}
		this.canvas = canvas;

		const ctx = canvas.getContext('2d');
		if (!(ctx instanceof CanvasRenderingContext2D)) {
			throw new Error('Error: No se puede iniciar aplicación: 2D context no disponible.');
		}
		this.ctx = ctx;

		this.grafo = grafo;
		this.sharedState = uiState;
		this.colors = colorTool;

		this.resizeToWindow();
		this.restoreViewport();
	}

	/**
	 * Resize canvas to fit window
	 */
	resizeToWindow() {
		this.canvas.width = window.innerWidth;
		this.canvas.height = window.innerHeight;
		this.drawAll();
	}


	/**
	 * @param {CSSCursor} tipo
	 * @returns void
	 */
	setCursorStyle(tipo) {
		this.canvas.style.cursor = tipo;
	}

	// ========== DIBUJAR =========== //

	drawAll() {
		// Reset to identity matrix for screen-space operations
		// Reset canvas transformation to identity (scale=1 and translate=0)
		this.ctx.setTransform(1, 0, 0, 1, 0, 0);

		// Clear entire visible area in screen coordinates
		this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

		// Apply viewport transformation for world-space drawing
		// Set canvas transformation based on viewport (scale and translate)
		// a: scale - The scale factor to apply to the x and y axes of the transformation.
		// b: skewX - The skew factor for the x-axis (not used in this implementation).
		// c: skewY - The skew factor for the y-axis (not used in this implementation).
		// d: scaleY - The scale factor to apply to the y-axis of the transformation.
		// e: translateX - The x-coordinate to translate the canvas context.
		// f: translateY - The y-coordinate to translate the canvas context.
		this.ctx.setTransform(
			this.viewport.scale, 0, 0,
			this.viewport.scale,
			this.viewport.x,
			this.viewport.y
		);

		this.grafo.relaciones.forEach(relacion => {
			this.drawRelacion(relacion);
		});

		this.grafo.nodos.forEach(nodo => {
			this.drawNodo(nodo);
		});

		if (this.sharedState.nodoFantasma) {
			this.ctx.beginPath();
			this.ctx.arc(this.sharedState.nodoFantasma.x, this.sharedState.nodoFantasma.y, 20, 0, 2 * Math.PI);
			this.ctx.fillStyle = "rgba(100, 100, 100, 0.5)";
			this.ctx.fill();
		}

		this.drawOriginMark()
		this.drawSeleccionRectangular();
		this.drawGhostRelationArrow();

		// Dibujar escala
		this.ctx.fillStyle = "yellow";
		this.ctx.font = "12px Arial";
		this.ctx.textAlign = 'left';
		this.ctx.textBaseline = 'middle';
		this.ctx.fillText(this.viewport.scale.toString(), 10, 10);
	}

	// Al origen del mundo.
	drawOriginMark() {
		const ctx = this.ctx;
		ctx.beginPath();
		ctx.moveTo(-10, 0);
		ctx.lineTo(10, 0);
		ctx.moveTo(0, -10);
		ctx.lineTo(0, 10);
		ctx.strokeStyle = '#FFFFFF77';
		ctx.lineWidth = 2;
		ctx.stroke();
	}

	/**
	 * Dibuja el nodo en el canvas, aplicando estilos basados en sus propiedades
	 * y estado de selección.
	 * @param {Nodo} nodo 
	 */
	drawNodo(nodo) {
		const ctx = this.ctx;

		const radio = this.geometria.getRadio(nodo);
		// const color = `hsl(${nodo.t2 * 36}, 70%, 50%)`; // color basado en t2
		let color = this.colors.getColorByIndex(nodo.t2); // color basado en t2
		let textColor = '#FFFFFF';
		const fontSize = `${6 + nodo.t1 * 8}px Arial`; // tamaño de fuente basado en t1

		// Draw selection border if selected
		if (this.sharedState.estaSeleccionado(nodo)) {
			ctx.beginPath();
			ctx.arc(nodo.pos.x, nodo.pos.y, radio + 4, 0, 2 * Math.PI);
			ctx.strokeStyle = '#00ff00';
			ctx.lineWidth = 3;
			ctx.stroke();
		} else if (this.sharedState.selectedNodes.length > 0) {
			// Si hay otros nodos seleccionados, atenuar los no seleccionados
			color = '#333333'; // Gris
			textColor = '#888888';
		}

		// Draw relation source indicator
		if (this.sharedState.isSourceNodeForRelation(nodo)) {
			ctx.beginPath();
			ctx.arc(nodo.pos.x, nodo.pos.y, radio + 8, 0, 2 * Math.PI);
			ctx.strokeStyle = '#ffaa00';
			ctx.lineWidth = 2;
			ctx.setLineDash([5, 5]);
			ctx.stroke();
			ctx.setLineDash([]);
		}

		ctx.beginPath();
		ctx.arc(nodo.pos.x, nodo.pos.y, radio, 0, 2 * Math.PI);
		ctx.fillStyle = color;
		ctx.fill();

		if (nodo.titulo) {
			ctx.fillStyle = textColor;
			ctx.font = fontSize;
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText(nodo.titulo, nodo.pos.x, nodo.pos.y);
		}

	}

	/**
	 * Dibuja una relación entre dos nodos, con una flecha apuntando de fromNode a toNode.
	 * @param {Relacion} relacion
	 * @returns 
	 */
	drawRelacion(relacion) {
		const desdeNodo = this.grafo.nodos.get(relacion.desde);
		const hastaNodo = this.grafo.nodos.get(relacion.hasta);
		if (!desdeNodo || !hastaNodo) return;
		const ctx = this.ctx;

		const [{ x: startX, y: startY }, { x: endX, y: endY }] = this.geometria.getLineBetweenNodes(desdeNodo, hastaNodo);

		// Draw line
		ctx.beginPath();
		ctx.moveTo(startX, startY);
		ctx.lineTo(endX, endY);
		ctx.strokeStyle = '#666';
		ctx.lineWidth = 2;
		ctx.stroke();

		if (this.sharedState.esRelacionSeleccionada(relacion)) {
			ctx.beginPath();
			ctx.moveTo(startX, startY);
			ctx.lineTo(endX, endY);
			ctx.strokeStyle = '#00ff00';
			ctx.lineWidth = 4;
			ctx.setLineDash([5, 5]);
			ctx.stroke();
			ctx.setLineDash([]);
		}

		// Draw arrowhead
		const arrowLength = 15;
		const arrowAngle = Math.PI / 6;

		const dx = hastaNodo.pos.x - desdeNodo.pos.x;
		const dy = hastaNodo.pos.y - desdeNodo.pos.y;
		const angle = Math.atan2(dy, dx);
		const arrowX1 = endX - arrowLength * Math.cos(angle - arrowAngle);
		const arrowY1 = endY - arrowLength * Math.sin(angle - arrowAngle);
		const arrowX2 = endX - arrowLength * Math.cos(angle + arrowAngle);
		const arrowY2 = endY - arrowLength * Math.sin(angle + arrowAngle);

		ctx.beginPath();
		ctx.moveTo(endX, endY);
		ctx.lineTo(arrowX1, arrowY1);
		ctx.moveTo(endX, endY);
		ctx.lineTo(arrowX2, arrowY2);
		ctx.stroke();

		// Draw text along the line if provided
		if (relacion.descripcion) {
			// ctx.save();

			// const midX = (startX + endX) / 2;
			// const midY = (startY + endY) / 2;

			// ctx.translate(midX, midY);
			// ctx.rotate(angle);

			// ctx.fillStyle = '#ffffff';
			// ctx.font = '12px Arial';
			// ctx.textAlign = 'center';
			// ctx.textBaseline = 'bottom';
			// ctx.fillText(this.text, 0, -5);

			// ctx.restore();
		}
	}

	/**
	 * Draw a selection rectangle on the canvas
	 */
	drawSeleccionRectangular() {
		if (!this.sharedState.selectRectangleOrigin) return;
		if (!this.sharedState.selectRectangleEnd) return;

		// Reset to identity matrix for screen-space operations
		// this.resetTransform();

		// Get the starting point of the rectangle
		const { x: x1, y: y1 } = this.sharedState.selectRectangleOrigin;
		const { x: x2, y: y2 } = this.sharedState.selectRectangleEnd;
		
		// Draw the rectangle
		this.ctx.beginPath();
		this.ctx.rect(x1, y1, x2 - x1, y2 - y1);
		this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)';
		this.ctx.lineWidth = 1;
		this.ctx.setLineDash([5, 5]);
		this.ctx.stroke();
		this.ctx.setLineDash([]);
	}

	drawGhostRelationArrow() {
		if (!this.sharedState.sourceNodeForRelation) return;
		if (!this.sharedState.ghostLineEnd) return;
		const fromNode = this.sharedState.sourceNodeForRelation;
		const toPos = this.sharedState.ghostLineEnd;
		const ctx = this.ctx;
		const dx = toPos.x - fromNode.pos.x;
		const dy = toPos.y - fromNode.pos.y;
		const distance = Math.sqrt(dx * dx + dy * dy);
		if (distance === 0) return;
		const unitX = dx / distance;
		const unitY = dy / distance;
		const startX = fromNode.pos.x + unitX * this.geometria.getRadio(fromNode);
		const startY = fromNode.pos.y + unitY * this.geometria.getRadio(fromNode);
		let endX = toPos.x;
		let endY = toPos.y;
		let lineColor = 'rgba(170, 170, 170, 0.5)'

		// if tooPos is a node, shorten the line to the edge of that node
		const toNode = this.geometria.findNodeAt(this.grafo, toPos.x, toPos.y)
		if (toNode) {
			lineColor = '#ffaa00';
			const toDx = toNode.pos.x - fromNode.pos.x;
			const toDy = toNode.pos.y - fromNode.pos.y;
			const toDistance = Math.sqrt(toDx * toDx + toDy * toDy);
			if (toDistance > 0) {
				const toUnitX = toDx / toDistance;
				const toUnitY = toDy / toDistance;
				endX = toNode.pos.x - toUnitX * this.geometria.getRadio(toNode);
				endY = toNode.pos.y - toUnitY * this.geometria.getRadio(toNode);
			}
		};

		ctx.beginPath();
		ctx.moveTo(startX, startY);
		ctx.lineTo(endX, endY);
		ctx.strokeStyle = lineColor;
		ctx.lineWidth = 2;
		ctx.setLineDash([5, 5]);
		ctx.stroke();
		// Draw arrowhead
		const arrowLength = 15;
		const arrowAngle = Math.PI / 6;
		const angle = Math.atan2(dy, dx);
		const arrowX1 = endX - arrowLength * Math.cos(angle - arrowAngle);
		const arrowY1 = endY - arrowLength * Math.sin(angle - arrowAngle);
		const arrowX2 = endX - arrowLength * Math.cos(angle + arrowAngle);
		const arrowY2 = endY - arrowLength * Math.sin(angle + arrowAngle);
		ctx.beginPath();
		ctx.moveTo(endX, endY);
		ctx.lineTo(arrowX1, arrowY1);
		ctx.moveTo(endX, endY);
		ctx.lineTo(arrowX2, arrowY2);
		ctx.stroke();
		ctx.setLineDash([]);
	}


	// ======= MOVER ======= //

	/**
	 * @param {number} dx 
	 * @param {number} dy 
	 */
	pan(dx, dy) {
		this.viewport.x += dx;
		this.viewport.y += dy;
		this.drawAll();
		// no saveViewport porque se ejecuta muchas veces en onPointerMove
	}
	panX(delta = 40) {
		this.viewport.x += delta;
		this.drawAll();
		this.saveViewport();
	}
	panY(delta = 40) {
		this.viewport.y += delta;
		this.drawAll();
		this.saveViewport();
	}
	panLeft(delta = 40) {
		this.viewport.x += delta;
		this.drawAll();
		this.saveViewport();
	}
	panRight(delta = 40) {
		this.viewport.x -= delta;
		this.drawAll();
		this.saveViewport();
	}
	panUp(delta = 40) {
		this.viewport.y += delta;
		this.drawAll();
		this.saveViewport();
	}
	panDown(delta = 40) {
		this.viewport.y -= delta;
		this.drawAll();
		this.saveViewport();
	}
	panToCenter() {
		this.viewport.x = this.canvas.width / 2;
		this.viewport.y = this.canvas.height / 2;
		this.drawAll();
		this.saveViewport();
	}

	// ======= ZOOM ======= //

	zoomIn() {
		this.viewport.x -= (this.canvas.width / 2 - this.viewport.x) * 0.1;
		this.viewport.y -= (this.canvas.height / 2 - this.viewport.y) * 0.1;
		this.viewport.setScale(this.viewport.scale * 1.1);
		this.drawAll();
		this.saveViewport();
	}
	zoomOut() {
		this.viewport.x += (this.canvas.width / 2 - this.viewport.x) * 0.1;
		this.viewport.y += (this.canvas.height / 2 - this.viewport.y) * 0.1;
		this.viewport.setScale(this.viewport.scale / 1.1);
		this.drawAll();
		this.saveViewport();
	}
	/**
	 * @param {number} x
	 * @param {number} y
	 */
	zoomIntoPoint(x, y) {
		this.viewport.x -= (x - this.viewport.x) * 0.1;
		this.viewport.y -= (y - this.viewport.y) * 0.1;
		this.viewport.setScale(this.viewport.scale * 1.1);
		this.drawAll();
		this.saveViewport();
	}
	/**
	 * @param {number} x
	 * @param {number} y
	 */
	zoomOutFromPoint(x, y) {
		this.viewport.x += (x - this.viewport.x) * 0.1;
		this.viewport.y += (y - this.viewport.y) * 0.1;
		this.viewport.setScale(this.viewport.scale / 1.1);
		this.drawAll();
		this.saveViewport();
	}

	// ================================================================ //

	/** Save the current zoom and pan state to localStorage */
	saveViewport() {
		const savedViewport = {
			x: this.viewport.x,
			y: this.viewport.y,
			scale: this.viewport.scale,
			zoomLocked: this.sharedState.zoomLocked
		};
		localStorage.setItem('viewportState', JSON.stringify(savedViewport));
		// console.log("Viewport state saved to localStorage.");
	}

	/** Restore the saved zoom and pan state from localStorage */
	restoreViewport() {
		const savedViewport = localStorage.getItem('viewportState');
		if (savedViewport) {
			try {
				const parsedViewport = JSON.parse(savedViewport);
				this.sharedState.zoomLocked = parsedViewport.zoomLocked;
				this.viewport.x = parsedViewport.x;
				this.viewport.y = parsedViewport.y;
				this.viewport.setScale(parsedViewport.scale);
				this.drawAll();
				// console.log("Viewport state restored from localStorage.");
			} catch (error) {
				console.error("Failed to parse saved viewport state:", error);
			}
		} else {
			// console.warn("No saved viewport state to restore.");
			this.panToCenter();
		}
	}

}


// ================================================================ //

/** Herramienta de selección de color para nodos. */
class ColorTool {
	/** @type {string[]} */ colorBtnSelectedClasses = ["ring-2", "ring-white"];
	/** @type {HTMLDivElement} */ container
	/** @type {HTMLButtonElement[]} */ buttons
	/** @type {string[]} */ colorList
	/** @type {number} */ selectedIndex
	/** @type {string | null} */ selectedColor

	constructor() {
		const container = document.getElementById("colorTool");
		if (!(container instanceof HTMLDivElement)) {
			throw new Error('ColorTool: missing required div#colorTool in DOM.');
		}
		this.container = container;
		this.buttons = [];
		this.colorList = [];
		this.selectedIndex = -1;
		this.selectedColor = null;

		for (let i = 0; i < 10; i++) {
			const btnId = `colorBtn${i}`;
			const btn = document.getElementById(btnId);
			if (!(btn instanceof HTMLButtonElement)) {
				throw new Error(`ColorTool: missing required button#${btnId} in DOM.`);
			}
			if (!this.container.contains(btn)) {
				throw new Error(`ColorTool: button#${btnId} must be inside div#colorTool.`);
			}
			const color = (btn.style.backgroundColor || btn.style.background || "").trim();
			if (!color) {
				throw new Error(`ColorTool: button#${btnId} must define an inline background color.`);
			}
			this.buttons.push(btn);
			this.colorList.push(color);
		}

		this.selectColor(1);
	}

	/**
	 * Selecciona un color por índice (0-9) y actualiza el estado de los botones.
	 * @param {number} idx
	 * @returns {string}
	 */
	selectColor(idx) {
		if (!Number.isInteger(idx) || idx < 0 || idx > 9) {
			throw new Error("ColorTool.selectColor: idx must be an integer between 0 and 9.");
		}
		// Indicar color seleccionado en barra
		if (this.selectedIndex >= 0) {
			this.buttons[this.selectedIndex].classList.remove(...this.colorBtnSelectedClasses);
		}
		this.buttons[idx].classList.add(...this.colorBtnSelectedClasses);
		this.buttons[idx].blur(); // focus-visible cuando se hace clcik interfiere visualmente con indicador de color seleccionado.
		// Guardar color seleccionado en el estado
		this.selectedIndex = idx;
		this.selectedColor = this.colorList[idx];
		return this.selectedColor;
	}

	/**
	 * Retorna el color asociado al índice dado (0-9).
	 * @param {number} idx
	 * @returns {string}
	 */
	getColorByIndex(idx) {
		if (!Number.isInteger(idx) || idx < 0 || idx > 9) {
			throw new Error("ColorTool.getColorByIndex: idx must be an integer between 0 and 9.");
		}
		return this.colorList[idx];
	}
}

// ================================================================ //

/**
 * Barra de herramientas.
 */
class Toolbar {
	/** @type {string[]} */ btnSelectedClasses = ["ring-2", "ring-white"];
	/** @type {HTMLButtonElement} */ toolPanBtn
	/** @type {HTMLButtonElement} */ toolSelectBtn
	/** @type {HTMLButtonElement} */ toolRelationBtn
	/** @type {HTMLButtonElement} */ toolAgregarBtn

	/** @type {HTMLButtonElement} */ biggerBtn
	/** @type {HTMLButtonElement} */ smallerBtn
	/** @type {HTMLButtonElement} */ eliminarBtn
	/** @type {HTMLButtonElement} */ saveBtn

	/** @type {HTMLButtonElement} */ zoomLockBtn
	/** @type {HTMLButtonElement} */ zoomUnlockBtn
	/** @type {HTMLButtonElement} */ zoomInBtn
	/** @type {HTMLButtonElement} */ zoomOutBtn

	/** @type {HTMLButtonElement} */ undoBtn
	/** @type {HTMLButtonElement} */ redoBtn

	/** @type {ColorTool} */ colorTool

	/**
	 * @param {SharedState} uiState
	 */
	constructor(uiState) {

		this.colorTool = new ColorTool();

		const toolPanBtn = document.getElementById("toolPanBtn");
		if (!(toolPanBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #toolPanBtn in DOM.');
		this.toolPanBtn = toolPanBtn

		const toolSelectBtn = document.getElementById("toolSelectBtn");
		if (!(toolSelectBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #toolSelectBtn in DOM.');
		this.toolSelectBtn = toolSelectBtn

		const toolRelationBtn = document.getElementById("toolRelationBtn");
		if (!(toolRelationBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #toolRelationBtn in DOM.');
		this.toolRelationBtn = toolRelationBtn

		const toolAgregarBtn = document.getElementById("toolAgregarBtn");
		if (!(toolAgregarBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #toolAgregarBtn in DOM.');
		this.toolAgregarBtn = toolAgregarBtn

		const saveBtn = document.getElementById("saveBtn");
		if (!(saveBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #saveBtn in DOM.');
		this.saveBtn = saveBtn
		
		const biggerBtn = document.getElementById("biggerBtn");
		if (!(biggerBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #biggerBtn in DOM.');
		this.biggerBtn = biggerBtn
		
		const smallerBtn = document.getElementById("smallerBtn");
		if (!(smallerBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #smallerBtn in DOM.');
		this.smallerBtn = smallerBtn

		const eliminarBtn = document.getElementById("eliminarBtn");
		if (!(eliminarBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #eliminarBtn in DOM.');
		this.eliminarBtn = eliminarBtn

		const zoomLockBtn = document.getElementById("zoomLockBtn");
		if (!(zoomLockBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #zoomLockBtn in DOM.');
		this.zoomLockBtn = zoomLockBtn
		
		const zoomUnlockBtn = document.getElementById("zoomUnlockBtn");
		if (!(zoomUnlockBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #zoomUnlockBtn in DOM.');
		this.zoomUnlockBtn = zoomUnlockBtn
		
		const zoomInBtn = document.getElementById("zoomInBtn");
		if (!(zoomInBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #zoomInBtn in DOM.');
		this.zoomInBtn = zoomInBtn

		const zoomOutBtn = document.getElementById("zoomOutBtn");
		if (!(zoomOutBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #zoomOutBtn in DOM.');
		this.zoomOutBtn = zoomOutBtn

		const undoBtn = document.getElementById("undoBtn");
		if (!(undoBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #undoBtn in DOM.');
		this.undoBtn = undoBtn

		const redoBtn = document.getElementById("redoBtn");
		if (!(redoBtn instanceof HTMLButtonElement)) throw new Error('Toolbar: missing required #redoBtn in DOM.');
		this.redoBtn = redoBtn

		if (uiState.zoomLocked) {
			this.showZoomLockButton();
		} else {
			this.showZoomUnlockButton();
		}

		this.showSavePending();

		this.disableBulkButtons();
	}

	showZoomLockButton() {
		this.zoomLockBtn.classList.remove('hidden');
		this.zoomUnlockBtn.classList.add('hidden');
	}
	showZoomUnlockButton() {
		this.zoomLockBtn.classList.add('hidden');
		this.zoomUnlockBtn.classList.remove('hidden');
	}

	selectHandTool() {
		if (document.activeElement === this.toolPanBtn) { this.toolPanBtn.blur(); }
		this.toolPanBtn.classList.add(...this.btnSelectedClasses)
		this.toolSelectBtn.classList.remove(...this.btnSelectedClasses)
		this.toolRelationBtn.classList.remove(...this.btnSelectedClasses)
		this.toolAgregarBtn.classList.remove(...this.btnSelectedClasses)
	}
	selectArrowTool() {
		if (document.activeElement === this.toolSelectBtn) { this.toolSelectBtn.blur(); }
		this.toolPanBtn.classList.remove(...this.btnSelectedClasses)
		this.toolSelectBtn.classList.add(...this.btnSelectedClasses)
		this.toolRelationBtn.classList.remove(...this.btnSelectedClasses)
		this.toolAgregarBtn.classList.remove(...this.btnSelectedClasses)
	}
	selectAddTool() {
		if (document.activeElement === this.toolAgregarBtn) { this.toolAgregarBtn.blur(); }
		this.toolPanBtn.classList.remove(...this.btnSelectedClasses)
		this.toolSelectBtn.classList.remove(...this.btnSelectedClasses)
		this.toolRelationBtn.classList.remove(...this.btnSelectedClasses)
		this.toolAgregarBtn.classList.add(...this.btnSelectedClasses)
	}
	selectRelationTool() {
		if (document.activeElement === this.toolPanBtn) { this.toolPanBtn.blur(); }
		this.toolPanBtn.classList.remove(...this.btnSelectedClasses)
		this.toolSelectBtn.classList.remove(...this.btnSelectedClasses)
		this.toolRelationBtn.classList.add(...this.btnSelectedClasses)
		this.toolAgregarBtn.classList.remove(...this.btnSelectedClasses)
	}

	updateHistoryButtons(canUndo = false, canRedo = false) {
		this.undoBtn.disabled = !canUndo;
		this.redoBtn.disabled = !canRedo;
	}

	disableBulkButtons() {
		this.biggerBtn.disabled = true;
		this.smallerBtn.disabled = true;
		this.eliminarBtn.disabled = true;
	}
	// enableBulkButtons() {
	// 	this.biggerBtn.disabled = false;
	// 	this.smallerBtn.disabled = false;
	// 	this.eliminarBtn.disabled = false;
	// }

	showSavePending() {
		this.saveBtn.innerHTML = `<i class="fas fa-save" title="Guardado automático activado"></i>`;
	}
	showSaveLoading() {
		this.saveBtn.innerHTML = `<i class="fas fa-save opacity-50" title="Guardando..."></i>`;
	}
	showSaveSuccess() {
		// text-green-400
		this.saveBtn.innerHTML = `<i class="fas fa-save" title="Guardado con éxito"></i>`;
	}
	showSaveFail() {
		this.saveBtn.innerHTML = `<i class="fas fa-save text-red-400" title="Falla al guardar"></i>`;
	}
}


/**
 * Utilidad para preguntar un valor de texto al usuario.
 * @example
 * const prompter = new PrompterDialog();
 * prompter.preguntar({
 * 	title: "¿Cuál es tu nombre?",
 * }).then(nombre => {
 * 	console.log("Nombre ingresado:", nombre);
 * }).catch(error => {
 * 	console.error("El usuario canceló el prompt:", error);
 * });
 */
class PrompterDialog {
	
	/** @type {HTMLDialogElement} */ dialog
	/** @type {HTMLFormElement} */ form
	/** @type {HTMLLabelElement} */ label
	/** @type {HTMLInputElement} */ input
	/** @type {HTMLParagraphElement} */ details
	/** @type {HTMLButtonElement} */ cancelBtn
	/** @type {HTMLButtonElement} */ submitBtn
	// /** @type {(value: string) => string | null} */ validate

	constructor() {
		const promptDialog = document.getElementById('promptDialog');
		if (!(promptDialog instanceof HTMLDialogElement)) throw new Error('Formularios: missing #nodeDialog in DOM.');
		this.dialog = promptDialog;

		const promptForm = document.getElementById('promptForm');
		if (!(promptForm instanceof HTMLFormElement)) throw new Error('Formularios: missing #nodeForm in DOM.');
		this.form = promptForm;

		const promptLabel = document.getElementById('promptLabel');
		if (!(promptLabel instanceof HTMLLabelElement)) throw new Error('Formularios: missing #nodeDialogTitle in DOM.');
		this.label = promptLabel;

		const promptInput = document.getElementById('promptInput');
		if (!(promptInput instanceof HTMLInputElement)) throw new Error('Formularios: missing #nodeText in DOM.');
		this.input = promptInput;

		const promptDetails = document.getElementById('promptDetails');
		if (!(promptDetails instanceof HTMLParagraphElement)) throw new Error('Formularios: missing #cancelBtn in DOM.');
		this.details = promptDetails;

		const promptCancelBtn = document.getElementById('promptCancelBtn');
		if (!(promptCancelBtn instanceof HTMLButtonElement)) throw new Error('Formularios: missing #nodeSubmitBtn in DOM.');
		this.cancelBtn = promptCancelBtn;

		const promptSubmitBtn = document.getElementById('promptSubmitBtn');
		if (!(promptSubmitBtn instanceof HTMLButtonElement)) throw new Error('Formularios: missing #nodeSubmitBtn in DOM.');
		this.submitBtn = promptSubmitBtn;

	}

	/**
	 * @typedef {Object} PromptConfig
	 * @property {string} title - The title or question to display in the prompt dialog.
	 * @property {string} [defaultValue] - An optional default value to pre-fill the input field.
	 * @property {string} [details] - Additional details or instructions to show below the input field.
	 * @property {string} [placeholder] - Placeholder text for the input field.
	 * @property {string} [submitText] - Custom text for the submit button (default is "Aceptar").
	 * @property {string} [cancelText] - Custom text for the cancel button (default is "Cancelar").
	 * @property {(value: string) => string | null} [validate]
	 */

	/**
	 * @param {PromptConfig} cfg 
	 */
	preguntar(cfg) {
		if (!cfg) {
			cfg = {
				title: 'Introduzca un valor:',
				defaultValue: '',
				details: '',
				placeholder: '',
				submitText: 'Aceptar',
				cancelText: 'Cancelar',
			}
		}

		this.label.textContent = cfg.title;
		this.input.value = cfg.defaultValue || '';
		this.input.placeholder = cfg.placeholder || '';
		this.details.textContent = cfg.details || '';
		this.details.style.color = '';
		this.submitBtn.textContent = cfg.submitText || 'Aceptar';
		this.cancelBtn.textContent = cfg.cancelText || 'Cancelar';
	
		this.dialog.showModal();
		requestAnimationFrame(() => this.input.focus()); // porque showModal() no es síncrono ni lo hace interactivo inmediatamente.
		setTimeout(() => {
			if (document.activeElement !== this.input) {
				this.input.focus(); // a veces el focus se pierde al abrir el dialog, esto es un intento de recuperarlo. No es ideal pero funciona en la mayoría de los casos.
			}
		}, 100);

		return new Promise((resolve, reject) => {
	
			const cleanup = () => {
				this.form.onsubmit = null;
				this.cancelBtn.onclick = null;
				this.dialog.oncancel = null;
			};
	
			this.form.onsubmit = (e) => {
				e.preventDefault();
	
				const value = this.input.value.trim(); // is trim here excesive?

				// ✅ VALIDATION HERE
				if (cfg.validate) {
					try{
						const error = cfg.validate(value);
						if (error) {
							this.mostrarError(error);
							return; // 🚫 DO NOT RESOLVE
						}
					} catch (error) {
						this.mostrarError(error);
						return; // 🚫 DO NOT RESOLVE
					}
				}
	
				cleanup();
				this.dialog.close();
				resolve(value);
			};
	
			this.cancelBtn.onclick = () => {
				cleanup();
				this.dialog.close();
				reject(new Error('Cancelado por usuario'));
			};
	
			this.dialog.oncancel = () => {
				cleanup();
				reject(new Error('Cancelado'));
			};
		});
	}

	/**
	 * Displays an error message to the user in the dialog.
	 * @param {string} errorMessage - The error message to display.
	 */
	mostrarError(errorMessage) {
		this.details.textContent = errorMessage;
		this.details.style.color = 'red';
	}

}


// ================================================================ //

/** Repositorio */
class Repositorio {

	/** @type {string} */ endpoint;
	/** @type {Array<{accionID: string, comandos: Comando[]}>} */ actionCache = [];
	/** @type {number|null} */ cacheTimer = null;
	/** @type {number} */ maxCacheSize = 10;
	/** @type {number} */ sendDelay = 1500; // ms
	/** @property {number} */ intentosFallidos = 0;
	/** @type {number|null} */ lastAttemptTime = null;

	onPending = () => { console.log("Save is pending..."); };
	onLoading = () => { console.log("Sending to server..."); };
	/** @param {string} msg - Mensaje del servidor */
	onSuccess = (msg) => { console.log("Save was successful:", msg); };
	/** @param {string} msg - Mensaje del servidor. */
	onFailure = (msg) => { console.error("Save to server failed:", msg); };

	/** @param {string} endpoint */
	constructor(endpoint = '/arbol.json') {
		this.endpoint = endpoint;
	}

	/**
	 * @returns {Promise<GrafoDTO>}
	 */
	async loadFromServer() {
		const response = await fetch(this.endpoint);

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		const json = await response.json();
		return parseGrafoDTO(json);
	}

	/**
	 * Registra una acción para mandarla al servidor cuando sea apropiado.
	 * @param {Comando[]} comandos
	 */
	registrarAccion(comandos) {
		if (comandos.length === 0) return;
		const accionID = `accion-${Date.now()}-${Math.floor(Math.random() * 10000)+1000}`;
		this.actionCache.push({ accionID, comandos });

		if (this.actionCache.length >= this.maxCacheSize) {
			this.enviarAccionesYa();
		} else {
			this.sendNextTime();
		}
	}

	sendNextTime() {
		if (this.intentosFallidos == 0) {
			this.onPending();
			console.log(`Pending: send ${this.actionCache.length} actions in ${this.sendDelay}ms`);
		} else {
			console.log(`Retry #${this.intentosFallidos}: send ${this.actionCache.length} actions in ${this.sendDelay}ms`);
		}
		if (this.cacheTimer) {
			console.log("Timer reset")
			clearTimeout(this.cacheTimer);
			this.cacheTimer = null;
		}
		this.cacheTimer = setTimeout(() => {
			this.enviarAccionesYa();
		}, this.sendDelay);
	}

	/** @param {string} msg - Mensaje del servidor. */
	onFailureInternal(msg) {
		this.intentosFallidos++;
		console.log(`> Fail #${this.intentosFallidos}: ${msg}`);
		this.onFailure(msg);
		this.sendNextTime();
		if (this.intentosFallidos == 3 || this.intentosFallidos == 30) {
			alert("No se han podido guardar los cambios en el servidor. Se seguirá intentando, pero revise la conexión.");
		}
	}

	/**
	 * @returns {Promise}
	 */
	async enviarAccionesYa() {
		if (this.lastAttemptTime && Date.now() - this.lastAttemptTime < this.sendDelay) {
			console.log(`Last attempt was less than ${this.sendDelay}ms ago, delaying send...`);
			this.sendNextTime();
			return;
		}
		if (this.cacheTimer) {
			clearTimeout(this.cacheTimer);
			this.cacheTimer = null;
		}
		const cacheToSend = [...this.actionCache];
		try {
			this.onLoading();
			this.lastAttemptTime = Date.now();
			console.log(`>> ${new Date().toISOString().split('T')[1]} Sending ${this.actionCache.length} actions (after ${this.intentosFallidos} fails)`);
			const response = await fetch('/arbol', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(cacheToSend),
			});
			const msg = await response.text()
			if (response.ok) {
				this.actionCache.splice(0, cacheToSend.length);
				this.intentosFallidos = 0;
				console.log(`> Saved ${response.statusText}: ${msg}`)
				return this.onSuccess(`${response.statusText}: ${msg}`);

			} else {
				return this.onFailureInternal(`HTTP error ${response.status}: ${msg}`);
			}
		} catch (err) {
			return this.onFailureInternal(`Network error: ${err.message}`);
		}
	}

	logData() {
		console.log(JSON.stringify(this.grafo, null, 2));
	}

	saveToLocalStorage() {
		localStorage.setItem('grafo', JSON.stringify(this.grafo));
	}

	loadFromLocalStorage() {
		const data = localStorage.getItem('graphData');
		if (!data) {
			throw new Error('No data found in local storage.');
		}
		try {
			const parsedData = JSON.parse(data);
			this.grafo = parsedData;
			console.log('Data retrieved from local storage.');
		} catch (error) {
			console.error('Error parsing data from local storage:', error);
		}
	}
}

/**
 * @param {any} data
 * @returns {GrafoDTO}
 */
function parseGrafoDTO(data) {

	// console.log('Parsing GrafoDTO: ', data);

	if (typeof data !== 'object' || data === null) {
		console.error('Invalid GrafoDTO structure: ', data);
		throw new Error('Invalid GrafoDTO structure: ');
	}

	if (!Array.isArray(data.nodos)) {
		console.error('Invalid GrafoDTO nodos (must be an array, empty is valid): ', data.nodos);
		throw new Error('Invalid GrafoDTO nodos');
	}

	if (!Array.isArray(data.relaciones)) {
		console.error('Invalid GrafoDTO relaciones (must be an array, empty is valid): ', data.relaciones);
		throw new Error('Invalid GrafoDTO relaciones');
	}

	/** @param {any} n */
	const parseNodo = (n) => {
		if (
			typeof n.id !== 'string' ||
			typeof n.pos !== 'object' ||
			typeof n.pos.x !== 'number' ||
			typeof n.pos.y !== 'number'
		) {
			throw new Error('Invalid Nodo');
		}
		return new Nodo(n);
	};

	/** @param {any} r */
	const parseRelacion = (r) => {
		if (typeof r.id !== 'string') {
			throw new Error('Invalid Relacion: "id" must be a string but is ' + r.id);
		}
		if (typeof r.desde !== 'string') {
			throw new Error('Invalid Relacion: "desde" must be a string but is ' + r.desde);
		}
		if (typeof r.hasta !== 'string') {
			throw new Error('Invalid Relacion: "hasta" must be a string but is ' + r.hasta);
		}
		// if (typeof r.tipo !== 'number') {
		// 	throw new Error('Invalid Relacion: "tipo" must be a number but is ' + r.tipo);
		// }
		return r;
	};

	return {
		nodos: data.nodos.map(parseNodo),
		relaciones: data.relaciones.map(parseRelacion)
	};
}


const app = new App();
app.setEstado(new EstadoNavegar());