// Archivo para ir eliminado y extrayendo código del grafo original.

/**
 * Main canvas application class
 */
class CanvasApp {
    constructor(canvasId) {
        // Edit mode
        this.editEnabled = true;
		this.modoLaptop = false;

        this.isDragging = false;
        this.draggingNodes = false;
		this.addingRelation = false;
        this.hasMoved = false;
		
		this.lastMouseDownTime = 0;
        this.lastMouseUpTime = 0;
        this.lastCursorPos = { x: 0, y: 0 };
		this.lastClickedNode = null;
		this.lastTouchDistance = 0;
        this.lastTapTime = 0;
        this.longPressTimer = null;
        this.longPressThreshold = 500; // ms for long press

		this.retrieveModoLaptopFromLocalStorage();
        
        // Edit and create dialogs
        this.nodeDialog = document.getElementById('nodeDialog');
        this.nodeForm = document.getElementById('nodeForm');
        this.nodeCancelBtn = document.getElementById('cancelBtn');
        this.relationDialog = document.getElementById('relationDialog');
        this.relationForm = document.getElementById('relationForm');
        this.relationCancelBtn = document.getElementById('relationCancelBtn');
        this.newNodeRelationDialog = document.getElementById('newNodeRelationDialog');
        this.newNodeRelationForm = document.getElementById('newNodeRelationForm');
        this.newNodeRelationCancelBtn = document.getElementById('newNodeRelationCancelBtn');
        this.pendingNodePosition = null;
        this.editingNode = null;
        this.pendingRelation = null;
	}

    /**
     * Show node edit dialog
     * @param {CircleNode} node - Node to edit
     */
    showNodeEditDialog(node) {
        this.editingNode = node;
        document.getElementById('nodeDialogTitle').textContent = 'Editar Nodo';
        document.getElementById('nodeSubmitBtn').textContent = 'Guardar';
        document.getElementById('nodeText').value = node.text;
        this.nodeDialog.showModal();
        document.getElementById('nodeText').focus();
    }

    /**
     * Remove selected nodes and their relations
     */
    deleteSelectedNodes() {
        if (this.selectedNodes.length === 0) return;

        const selectedIds = this.selectedNodes.map(node => node.id);
        
        // Remove selected nodes
        this.circleNodes = this.circleNodes.filter(node => !selectedIds.includes(node.id));
        
        // Remove relations connected to deleted nodes
        this.relationLines = this.relationLines.filter(relation => 
            !selectedIds.includes(relation.fromCircleNodeID) && 
            !selectedIds.includes(relation.toCircleNodeID)
        );
        
        this.clearSelection();
        this.drawAll();
    }

    /**
     * Toggle edit mode
     */
    toggleEditMode() {
        this.editEnabled = !this.editEnabled;
        if (!this.editEnabled) {
            this.clearSelection();
            this.exitAddingRelationMode();
        }
        console.log("Edit mode:", this.editEnabled ? "enabled" : "disabled");
        this.drawAll();
    }

	/**
     * Prepare to create a relation line between two nodes
     * @param {CircleNode} fromNode - Source node
     */
	enterAddingRelationMode(fromNode) {
		this.addingRelation = true;
		this.sourceNodeForRelation = fromNode;
        this.drawAll();
	}

    /**
     * Exit adding relation mode
     */
    exitAddingRelationMode() {
		this.addingRelation = false;
        this.sourceNodeForRelation = null;
        this.drawAll();
    }

	// ================================================================ //
	// ========== Input handlers ====================================== //

    handleKeyDown(e) {
        if (e.key === 'Escape') {
            if (this.addingRelation) {
				//@ `ESC` durante `ModoAgregarRelacion` para cancelar.
                this.exitAddingRelationMode();
                this.drawAll();
            } else if (this.selectedNodes.length > 0) {
				//@ `ESC` durante `ModoSeleccion` para cancelar.
                this.clearSelection();
                this.drawAll();
            }
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
            if (this.editEnabled) {
				if (this.nodeDialog.open || this.relationDialog.open || this.newNodeRelationDialog.open) {
					return;
				}
				if (this.selectedNodes.length === 0) return;
				e.preventDefault();
				const count = this.selectedNodes.length;
				const confirmed = window.confirm(
					count === 1
					? '¿Eliminar 1 nodo seleccionado?'
					: `¿Eliminar ${count} nodos seleccionados?`
				);
				if (!confirmed) return;
				//@ `Delete` o `Backspace` para eliminar nodos seleccionados.
                this.deleteSelectedNodes();
            }

		} else if (e.key >= '0' && e.key <= '9') {
			const number = parseInt(e.key);
			//@ `Número` para cambiar el color de nodos seleccionados.
			const color = this.colorTool.selectColor(number)
			this.changeSelectedNodesColor(color)

		} else if (e.key == 'a') {
			this.toolbar.showPanToolSelected();
		} else if (e.key == 's') {
			this.toolbar.showSelectToolSelected();
		} else if (e.key == 'd') {
			this.toolbar.showRelationToolSelected();
		}
    }

    handleMouseDown(e) {
        e.preventDefault();
        
		// Para saber si el mouse se movió entre MouseDown y MouseUp.
		// this.leftClickStartPos = { x: e.clientX, y: e.clientY };
		this.lastCursorPos = { x: e.clientX, y: e.clientY };
		this.lastMouseDownTime = Date.now();
		this.hasMoved = false;

		const isLeftClick = e.button === 0;
		const isRightClick = e.button === 2;
		const isAnyClick = (isLeftClick || isRightClick);

		// Modo solo lectura
		if (!this.editEnabled){
			if (isAnyClick) {
				//@ `Click & hold` sobre espacio en blanco para mover cámara.
				console.log("mouseDown: `Click & hold` sobre espacio en blanco para mover cámara.")
				this.isDragging = true;
				this.canvas.classList.add('panning');
			}
			return // No necesita revisar nada más.
		}

		// Modo edición
		const worldPos = this.viewport.screenToWorld(e.clientX, e.clientY);
        const clickedNode = this.findNodeAt(worldPos.x, worldPos.y);
		const isClickedEmptySpace = !clickedNode;
		const isClickedSelectedNode = clickedNode && this.selectedNodes.includes(clickedNode);
		const isClickedUnselectedNode = clickedNode && !this.selectedNodes.includes(clickedNode);
		const clickedNodeEqSourceForRelation = clickedNode && (clickedNode === this.sourceNodeForRelation);
		const clickedNodeNotEqSourceForRelation = clickedNode && (clickedNode !== this.sourceNodeForRelation);

		// Modo agregar relación
		if (isAnyClick && this.addingRelation && clickedNodeEqSourceForRelation) {
			//@ `Click` durante `ModoAgregarRelacion` sobre el mismo nodo origen para cancelar.
			console.log("mouseDown: `Click` durante `ModoAgregarRelacion` sobre el mismo nodo origen para cancelar.")
			this.exitAddingRelationMode();
		} else if (isRightClick && this.addingRelation && clickedNode) {
			//@ `Click derecho` durante `ModoAgregarRelacion` sobre cualquier nodo para cambiar origen.
			console.log("mouseDown: `Click derecho` durante `ModoAgregarRelacion` sobre cualquier nodo para cambiar origen.")
			this.exitAddingRelationMode();
			this.enterAddingRelationMode(clickedNode);
		} else if (isAnyClick && this.addingRelation && clickedNodeNotEqSourceForRelation) {
			//@ `Click` durante `ModoAgregarRelacion` sobre otro nodo para agregar relación.
			console.log("mouseDown: `Click` durante `ModoAgregarRelacion` sobre otro nodo para agregar relación.")
			// this.showRelationDialog(this.sourceNodeForRelation, clickedNode);
			this.addRelationLine(this.sourceNodeForRelation, clickedNode, "");
			
		} else if (isAnyClick && this.addingRelation && isClickedEmptySpace) {
			//@ `Click` durante `ModoAgregarRelacion` sobre espacio en blanco para agregar nodo y relación.
			console.log("mouseDown: `Click` durante `ModoAgregarRelacion` sobre espacio en blanco para agregar nodo y relación.")
			this.showNewNodeRelationDialog(worldPos);
		} else if (isRightClick && !this.addingRelation && clickedNode) {
			//@ `Click derecho` sobre un nodo para entrar al `ModoAgregarRelacion` y marcarlo como origen.
			console.log("mouseDown: `Click derecho` sobre un nodo para entrar al `ModoAgregarRelacion` y marcarlo como origen.")
			this.enterAddingRelationMode(clickedNode);

		// Moviendo elementos
		} else if (isLeftClick && isClickedSelectedNode) {
			//@ `Click & hold` sobre nodos seleccionados para comenzar a moverlos.
			console.log("mouseDown: `Click & hold` sobre nodos seleccionados para comenzar a moverlos.")
			this.isDragging = true;
			this.draggingNodes = true;
			this.canvas.classList.add('dragging-nodes'); // cursor style
		} else if (isLeftClick && clickedNode) {
			//@ `Click & hold` sobre un nodo para comenzar a moverlo (independiente de selección).
			console.log("mouseDown: `Click & hold` sobre un nodo para comenzar a moverlo (independiente de selección).")
			this.singleDraggedNode = clickedNode;
			this.isDragging = true;
			this.draggingNodes = true;
			this.canvas.classList.add('dragging-nodes'); // cursor style

		// Navegando espacio
		} else if (isLeftClick && isClickedEmptySpace) {
			//@ `Click & hold` sobre espacio en blanco para mover cámara.
			console.log("mouseDown: `Click & hold` sobre espacio en blanco para mover cámara.")
			this.isDragging = true;
			this.canvas.classList.add('panning');
		} else if (isRightClick && isClickedEmptySpace) {
			//@ `Click derecho & hold` sobre espacio en blanco para selección rectangular.
			console.log("mouseDown: `Click derecho & hold` sobre espacio en blanco para selección rectangular.")
			this.isDragging = true;
			this.selectRectangleOrigin = worldPos;
		}
		
		// Select/deselect node (will be handled in mouseup if no movement)
	}

    
    handleMouseMove(e) {
        if (!this.isDragging) {
			return
		}
		const deltaX = e.clientX - this.lastCursorPos.x;
		const deltaY = e.clientY - this.lastCursorPos.y;

		// Track if mouse has moved significantly between MouseDown & MouseUp.
		if (!this.hasMoved && (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3)) {
			this.hasMoved = true;
		}
		
		if (this.draggingNodes) {
			const worldPos = this.viewport.screenToWorld(e.clientX, e.clientY);
			const worldLastPos = this.viewport.screenToWorld(this.lastCursorPos.x, this.lastCursorPos.y);
			const worldDeltaX = worldPos.x - worldLastPos.x;
			const worldDeltaY = worldPos.y - worldLastPos.y;
			//@ `Click & hold` sobre un nodo para comenzar a moverlo.
			if (this.singleDraggedNode) {
				log("`mousemove: mover nodo singular")
				this.singleDraggedNode.pos.x += worldDeltaX;
				this.singleDraggedNode.pos.y += worldDeltaY;
			} else {
				log("`mousemove: mover nodos seleccionados")
				//@ `Click & hold` sobre nodos seleccionados para comenzar a moverlos.
				this.selectedNodes.forEach(node => {
					node.pos.x += worldDeltaX;
					node.pos.y += worldDeltaY;
				});
			}
		
		} else if (this.selectRectangleOrigin) {
			//@ `Click derecho & mover` sobre espacio para selección rectangular.
			log("`mousemove: Click derecho & mover` sobre espacio para selección rectangular")
			const worldPos = this.viewport.screenToWorld(e.clientX, e.clientY);
			this.selectNodesInRect(this.selectRectangleOrigin.x, this.selectRectangleOrigin.y, worldPos.x, worldPos.y)

		} else {
			//@ Pan viewport
			log("`mousemove: pan viewport")
			this.viewport.x += deltaX;
			this.viewport.y += deltaY;
		}
		
		this.lastCursorPos = { x: e.clientX, y: e.clientY };
		this.drawAll();
    }

   
    handleMouseUp(e) {
		const isLeftClick = e.button === 0;
		const isRightClick = e.button === 2;

		if (isLeftClick || isRightClick) {
			this.isDragging = false;
			this.draggingNodes = false;
			this.singleDraggedNode = null;
			this.canvas.classList.remove('panning', 'dragging-nodes');
		}
		if (this.selectRectangleOrigin) {
			this.selectRectangleOrigin = null;
			this.selectRectangleEnd = null;
			this.drawAll();
		}
		
		// Only handle clicks if mouse didn't move much
		if (this.hasMoved || !this.editEnabled) {
			return
		}

		// Modo edición (orden importa)
		const worldPos = this.viewport.screenToWorld(e.clientX, e.clientY);
        const clickedNode = this.findNodeAt(worldPos.x, worldPos.y);
		const isClickedEmptySpace = !clickedNode;
		const currentTime = Date.now();
		const isDoubleClick = (currentTime - this.lastMouseUpTime < 300) && (this.lastClickedNode === clickedNode);
		const isClickTooSlow = currentTime - this.lastMouseDownTime > 500;
		this.lastClickedNode = clickedNode;
		this.lastMouseUpTime = currentTime;

		const clickedNodeNotEqSourceForRelation = clickedNode && (clickedNode !== this.sourceNodeForRelation);


		if ((isLeftClick||isRightClick) && this.addingRelation && clickedNodeNotEqSourceForRelation) {
			console.log("mouseUp: `Click` sobre un nodo salir de modo relación.")
			this.exitAddingRelationMode();

		} else if (this.addingRelation && !this.hasMoved) {
			// Already handled in mousedown

		} else if (isLeftClick && e.ctrlKey) {
			//@ `CTRL + Click` to select connected nodes.
			console.log("mouseUp: `CTRL + Click` to select connected nodes.")
			this.selectNode(clickedNode);
			this.selectConnectedNodesOf(clickedNode);

		} else if (isLeftClick && isDoubleClick && isClickedEmptySpace) {
			//@ `Doble click` sobre espacio en blanco para agregar nodo.
			console.log("mouseUp: `Doble click` sobre espacio en blanco para agregar nodo.")
			this.showNewNodeDialog(worldPos.x, worldPos.y);

		} else if (isLeftClick && isDoubleClick && clickedNode) {
			//@ `Doble click` sobre un nodo para editar sus propiedades.
			console.log("mouseUp: `Doble click` sobre un nodo para editar sus propiedades.")
			this.editingNode = clickedNode;
			// this.toggleNodeSelection(clickedNode); // contrarrestar selección de 1er click.
			this.showNodeEditDialog(clickedNode);
			this.drawAll();

		} else if (isLeftClick && clickedNode && !isClickTooSlow) {
			//@ `Click` sobre un nodo para seleccionarlo (o deseleccionarlo).
			console.log("mouseUp: `Click` sobre un nodo para seleccionarlo (o deseleccionarlo).")
			this.toggleNodeSelection(clickedNode);
			this.drawAll();

		} else if (isLeftClick && isClickedEmptySpace && !isClickTooSlow && this.selectedNodes.length>0) {
			//@ `Click` sobre espacio en blanco para quitar selección.
			console.log("mouseUp: `Click` sobre espacio en blanco para quitar selección.")
			this.clearSelection();
			this.drawAll();
		} else {
			console.log("Single click")
		}
	}

	/**
	 * Handles long tap/press gesture
	 * @param {number} x - Touch x coordinate
	 * @param {number} y - Touch y coordinate
	 */
	handleLongTapCallback(touchedNode, x, y) {
		if (this.hasMoved) {
			return
		}
		if (touchedNode && !this.addingRelation) {
			//@ `Long press` sobre un nodo para entrar a `ModoAgregarRelacion`.
			console.log("longTapCallback: `Long press` sobre un nodo para entrar a `ModoAgregarRelacion`.")
			this.enterAddingRelationMode(touchedNode);
			// if (navigator.vibrate) navigator.vibrate(50);
		}
	}

   
    handleTouchStart(e) {
        e.preventDefault();

		this.lastMouseDownTime = Date.now();
		this.hasMoved = false;
		this.isDragging = false;

		// Two fingers
		if (e.touches.length === 2) {
			const touch1 = e.touches[0];
			const touch2 = e.touches[1];
			const centerX = (touch1.clientX + touch2.clientX) / 2;
            const centerY = (touch1.clientY + touch2.clientY) / 2;
			this.isDragging = true;
            this.lastCursorPos = { x: centerX, y: centerY };
			this.lastTouchDistance = Math.hypot(
                touch2.clientX - touch1.clientX,
                touch2.clientY - touch1.clientY
            );
			return
		}
		
		// One finger
		if (e.touches.length === 1) {
			const touch = e.touches[0];
			const worldPos = this.viewport.screenToWorld(touch.clientX, touch.clientY);
			const touchedNode = this.findNodeAt(worldPos.x, worldPos.y);
			const touchedEmptySpace = !touchedNode;
			this.lastCursorPos = { x: touch.clientX, y: touch.clientY };

			// Start long press timer
			log("touchStart: Start long press timer")
			this.longPressTimer = setTimeout(() => {
				this.handleLongTapCallback(touchedNode, touch.clientX, touch.clientY)
			}, this.longPressThreshold);

			if (this.addingRelation && touchedNode && (touchedNode === this.sourceNodeForRelation)) {
				//@ `Tap` durante `ModoAgregarRelacion` sobre el mismo nodo para cancelar.
				log("touchStart: `Tap` durante `ModoAgregarRelacion` sobre el mismo nodo para cancelar.")
				this.exitAddingRelationMode();
				this.drawAll();

			} else if (touchedNode && this.selectedNodes.includes(touchedNode)) {
				//@ `Touch & hold` sobre nodos seleccionados para comenzar a moverlos.
				log("touchStart: `Touch & hold` sobre nodos seleccionados para comenzar a moverlos.")
				this.isDragging = true;
				this.draggingNodes = true;
				this.canvas.classList.add('dragging-nodes');

			} else if (touchedNode) {
				//@ `Touch & hold` sobre un nodo para comenzar a moverlo (independie de selección).
				log("touchStart: `Touch & hold` sobre un nodo para comenzar a moverlo (independie de selección).")
				this.isDragging = true;
				this.draggingNodes = true;
				this.singleDraggedNode = touchedNode;
				this.canvas.classList.add('dragging-nodes');

			} else if (touchedEmptySpace) {
				//@ `Touch & hold` sobre espacio en blanco para mover cámara.
				log("touchStart: `Touch & hold` sobre espacio en blanco para mover cámara.")
				this.isDragging = true;
				
			} else {
				//@ `Touch & hold` sobre cualquier otro lugar para mover cámara.
				log("touchStart: `Touch & hold` sobre cualquier otro lugar para mover cámara.")
				this.isDragging = true;
			}
		}
    }

    
    handleTouchMove(e) {
        e.preventDefault();
        
        // Cancel long press if touch moves
        if (this.longPressTimer && this.hasMoved) {
			log("touchMove: Cancel long press timer")
			clearTimeout(this.longPressTimer);
            this.longPressTimer = null;
        }

		if (!this.isDragging) {
			return
		}
        
		// Two fingers
		if (e.touches.length === 2) {
			//@ `Pinch` con dos dedos para hacer zoom y mover cámara.
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const currentDistance = Math.hypot(
				touch2.clientX - touch1.clientX,
                touch2.clientY - touch1.clientY
            );
			// Handle pinch
            if (this.lastTouchDistance > 0) {
				const scaleFactor = currentDistance / this.lastTouchDistance;
                const newScale = this.viewport.scale * scaleFactor;
                if (this.viewport.setScale(newScale)) {
					const centerX = (touch1.clientX + touch2.clientX) / 2;
                    const centerY = (touch1.clientY + touch2.clientY) / 2;
					log("touchMove: `Pinch` con dos dedos para hacer zoom y mover cámara.")
                    this.viewport.x = centerX - (centerX - this.viewport.x) * scaleFactor;
                    this.viewport.y = centerY - (centerY - this.viewport.y) * scaleFactor;
                }
            }
            // Handle pan
            const centerX = (touch1.clientX + touch2.clientX) / 2;
            const centerY = (touch1.clientY + touch2.clientY) / 2;
            if (this.lastCursorPos.x && this.lastCursorPos.y) {
                const deltaX = centerX - this.lastCursorPos.x;
                const deltaY = centerY - this.lastCursorPos.y;
				log("touchMove: `Pan` con dos dedos para hacer zoom y mover cámara.")
                this.viewport.x += deltaX;
                this.viewport.y += deltaY;
            }
            this.lastCursorPos = { x: centerX, y: centerY };
            this.lastTouchDistance = currentDistance;
            this.drawAll();
			return
        }
		
		// One finger
		if (e.touches.length === 1) {
            // Single finger drag - move selected nodes or pan
            const touch = e.touches[0];
            const deltaX = touch.clientX - this.lastCursorPos.x;
            const deltaY = touch.clientY - this.lastCursorPos.y;
            
            if (!this.hasMoved && (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3)) {
                this.hasMoved = true;
            }
            
            if (this.draggingNodes) {
                const worldPos = this.viewport.screenToWorld(touch.clientX, touch.clientY);
                const lastWorldPos = this.viewport.screenToWorld(this.lastCursorPos.x, this.lastCursorPos.y);
                const worldDeltaX = worldPos.x - lastWorldPos.x;
                const worldDeltaY = worldPos.y - lastWorldPos.y;
				if (this.singleDraggedNode) {
					//@ `Touch & hold` sobre un nodo para comenzar a moverlo.
					log("touchMove: `Touch & hold` sobre un nodo para comenzar a moverlo.")
					this.singleDraggedNode.pos.x += worldDeltaX;
					this.singleDraggedNode.pos.y += worldDeltaY;
				} else {
					//@ `Touch & hold` sobre nodos seleccionados para comenzar a moverlos.
					log("touchMove: `Touch & hold` sobre nodos seleccionados para comenzar a moverlos.")
					this.selectedNodes.forEach(node => {
						node.pos.x += worldDeltaX;
						node.pos.y += worldDeltaY;
					});
				}
            } else {
                //@ `Touch & hold` sobre cualquier otro lugar para mover cámara.
				log("touchMove: `Touch & hold` sobre cualquier otro lugar para mover cámara.")
                this.viewport.x += deltaX;
                this.viewport.y += deltaY;
            }
            
            this.lastCursorPos = { x: touch.clientX, y: touch.clientY };
            this.drawAll();
        }
    }

    
    handleTouchEnd(e) {
        e.preventDefault();
        
		this.isDragging = false;
		this.draggingNodes = false;
		this.singleDraggedNode = null;

		const allTouchesEnded = e.touches.length === 0;
		const conUnDedo = e.changedTouches.length === 1;
		const currentTime = Date.now();

		if (e.touches.length < 2) {
            this.lastTouchDistance = 0;
        }
        if (this.longPressTimer) {
            clearTimeout(this.longPressTimer); // Cancel long press timer
            this.longPressTimer = null;
        }
		if (!this.editEnabled) {
			return
		}
		if (this.hasMoved) {
			return // Handle taps if no movement occurred
		}

		log(`touches: ${e.touches.length}`)

		if (e.touches.length > 0) {
			return // ignorar si aún quedan dedos 
		}

		const touch = e.changedTouches[0];
		const worldPos = this.viewport.screenToWorld(touch.clientX, touch.clientY);
		const touchedNode = this.findNodeAt(worldPos.x, worldPos.y);
		const touchedEmptySpace = !touchedNode;
		const isDoubleTap = (currentTime - this.lastTapTime < 300) && (this.lastClickedNode === touchedNode);
		this.lastTapTime = currentTime;
		this.lastClickedNode = touchedNode;
        
		if (isDoubleTap) { 
			this.lastTapTime = 0; // Reset to prevent triple tap
		}

		if (false) {

		} else if (isDoubleTap && touchedEmptySpace && this.selectedNodes.length > 0) {
			//@ `Doble tap` sobre espacio en blanco para quitar selección.
			log("touchEnd: `Doble tap` sobre espacio en blanco para quitar selección.")
			this.clearSelection();
			this.drawAll();

		} else if (isDoubleTap && touchedEmptySpace) {
			//@ `Doble tap` sobre espacio en blanco para agregar nodo (cuando nada esté seleccionado).
			log("touchEnd: `Doble tap` sobre espacio en blanco para agregar nodo (cuando nada esté seleccionado).")
			this.showNewNodeDialog(worldPos.x, worldPos.y);

		} else if (isDoubleTap && touchedNode) {
			//@ `Doble tap` sobre un nodo para editar sus propiedades.
			log("touchEnd: `Doble tap` sobre un nodo para editar sus propiedades.")
			this.editingNode = touchedNode;
			this.showNodeEditDialog(touchedNode);

		} else if (this.addingRelation && touchedNode && (touchedNode === this.sourceNodeForRelation)) {
			//@ `Tap` durante `ModoAgregarRelacion` sobre el mismo nodo para cancelar.
			log("touchEnd: `Tap` durante `ModoAgregarRelacion`")

		} else if (this.addingRelation && touchedNode && (touchedNode !== this.sourceNodeForRelation)) {
			//@ `Tap` durante `ModoAgregarRelacion` sobre otro nodo para agregar relación.
			log("touchEnd: `Tap` durante `ModoAgregarRelacion` sobre otro nodo para agregar relación.")
			// this.showRelationDialog(this.sourceNodeForRelation, touchedNode);
			this.addRelationLine(this.sourceNodeForRelation, touchedNode, "");
			this.exitAddingRelationMode();

		} else if (this.addingRelation && touchedEmptySpace) {
			//@ `Tap` durante `ModoAgregarRelacion` sobre espacio en blanco para agregar nodo y relación.
			log("touchEnd: `Tap` durante `ModoAgregarRelacion` sobre espacio en blanco para agregar nodo y relación.")
			this.showNewNodeRelationDialog(worldPos);

		} else if (touchedNode) {
			//@ `Tap` sobre un nodo para seleccionarlo (o deseleccionarlo).
			log("touchEnd: `Tap` sobre un nodo para seleccionarlo (o deseleccionarlo).")
			this.toggleNodeSelection(touchedNode);
			this.drawAll();

		} else {
			//@ `Tap` sobre espacio en blanco para quitar selección.
			log("touchEnd: `Tap` sobre espacio no hace nada.")
			// No siempre quita la selección ya que no puede saber si habrá segundo tap a futuro.
			// this.clearSelection();
			// this.drawAll();
		}
    }
    
}

// Initialize the application
const app = new CanvasApp('canvas');


// ================================================================ //
// ========== UTILS =============================================== //

let prevLog = ""
let logToConsole = false
let logToScreen = false
function log(txt) {
	if (logToScreen) {
		const debugDiv = document.getElementById("debugDiv");
		if (prevLog == txt) {
			debugDiv.lastChild.innerText += "."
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


 /**
 * Show error message below input field
 * @param {string} inputId - ID of the input element
 * @param {string} message - Error message to display
 */
function showError(inputId, message) {
	const input = document.getElementById(inputId);
	if (!input) return;
	
	// Remove existing error
	this.clearError(inputId);
	
	// Create error element
	const errorDiv = document.createElement('div');
	errorDiv.id = inputId + '-error';
	errorDiv.className = 'text-red-400 text-sm mt-1';
	errorDiv.textContent = message;
	
	// Insert after input
	input.parentNode.insertBefore(errorDiv, input.nextSibling);
	
	// Add error styling to input
	input.classList.add('border-red-500', 'focus:border-red-500', 'focus:ring-red-500/20');
	input.classList.remove('border-slate-600', 'focus:border-blue-500', 'focus:ring-blue-500/20');

	input.focus();
}

/**
 * Clear error message from input field
 * @param {string} inputId - ID of the input element
 */
function clearError(inputId) {
	const input = document.getElementById(inputId);
	const errorDiv = document.getElementById(inputId + '-error');
	
	if (errorDiv) {
		errorDiv.remove();
	}
	
	if (input) {
		// Restore normal styling
		input.classList.remove('border-red-500', 'focus:border-red-500', 'focus:ring-red-500/20');
		input.classList.add('border-slate-600', 'focus:border-blue-500', 'focus:ring-blue-500/20');
	}
}