
// Todo: ver si estos colores son útiles para ponerlos en toolbar o sino eliminarlos.
const colorList = [
	"#8e44ad", // Violeta
	"#ff6b6b", // Rojo
	"#2c3e50", // Turquesa
	"#2980b9", // Azul
	"#27ae60", // Verde
	"#f39c12", // Amarillo
	"#e91e63", // Rosa
	"#8e44ad", // Púrpura
	"#c0392b", // Magenta
	"#d35400", // Naranja
];


class ColorTool {
	constructor() {
		this.colorBtnSelectedClasses = ["ring-2", "ring-white"];

		this.container = document.getElementById("colorTool");
		if (!this.container) {
			throw new Error('ColorTool: missing required div#colorTool in DOM.');
		}

		this.buttons = [];
		this.colorList = [];
		this.selectedIndex = -1;
		this.selectedColor = null;

		for (let i = 0; i < 10; i++) {
			const btnId = `colorBtn${i}`;
			const btn = document.getElementById(btnId);
			if (!btn) {
				throw new Error(`ColorTool: missing required button#${btnId} in DOM.`);
			}
			if (!this.container.contains(btn)) {
				throw new Error(`ColorTool: button#${btnId} must be inside div#colorTool.`);
			}
			const color = (btn.style.backgroundColor || btn.style.background || "").trim();
			if (!color) {
				throw new Error(`ColorTool: button#${btnId} must define an inline background color.`);
			}
			// TODO: click en botón debería cambiar color de nodos seleccionados en app (resolver dependencia cíclica).
			btn.addEventListener("click", () => this.selectColor(i) );
			this.buttons.push(btn);
			this.colorList.push(color);
		}

		this.selectColor(1);
	}

	selectColor(idx) {
		if (!Number.isInteger(idx) || idx < 0 || idx > 9) {
			throw new Error("ColorTool.selectColor: idx must be an integer between 0 and 9.");
		}
		// Indicar color seleccionado en barra
		if (this.selectedIndex >= 0) {
			this.buttons[this.selectedIndex].classList.remove(...this.colorBtnSelectedClasses);
		}
		this.buttons[idx].classList.add(...this.colorBtnSelectedClasses);
		this.buttons[idx].focus();
		// Guardar color seleccionado en el estado
		this.selectedIndex = idx;
		this.selectedColor = this.colorList[idx];
		return this.selectedColor;
	}
}


class Toolbar {
	constructor() {
		this.btnSelectedClasses = ["ring-2", "ring-white"];

		this.toolPanBtn = document.getElementById("toolPanBtn");
		if (!this.toolPanBtn) {
			throw new Error('Toolbar: missing required #toolPanBtn in DOM.');
		}
		this.toolSelectBtn = document.getElementById("toolSelectBtn");
		if (!this.toolSelectBtn) {
			throw new Error('Toolbar: missing required #toolSelectBtn in DOM.');
		}
		this.toolRelationBtn = document.getElementById("toolRelationBtn");
		if (!this.toolRelationBtn) {
			throw new Error('Toolbar: missing required #toolRelationBtn in DOM.');
		}
		this.saveBtn = document.getElementById("saveBtn");
		if (!this.saveBtn) {
			throw new Error('Toolbar: missing required #saveBtn in DOM.');
		}

		this.toolPanBtn.addEventListener('click', () => {
			this.activarPanTool();
		});
		this.toolSelectBtn.addEventListener('click', () => {
			this.activarSelectTool();
		});
		this.toolRelationBtn.addEventListener('click', () => {
			this.activarRelationTool();
		});
		this.saveBtn.addEventListener('click', () => {
			app.saveDataToServer();
		});

		this.activarSelectTool();
	}

	activarPanTool() {
		this.toolPanBtn.classList.add(...this.btnSelectedClasses)
		this.toolSelectBtn.classList.remove(...this.btnSelectedClasses)
		this.toolRelationBtn.classList.remove(...this.btnSelectedClasses)
	}

	activarSelectTool() {
		this.toolPanBtn.classList.remove(...this.btnSelectedClasses)
		this.toolSelectBtn.classList.add(...this.btnSelectedClasses)
		this.toolRelationBtn.classList.remove(...this.btnSelectedClasses)
	}

	activarRelationTool() {
		this.toolPanBtn.classList.remove(...this.btnSelectedClasses)
		this.toolSelectBtn.classList.remove(...this.btnSelectedClasses)
		this.toolRelationBtn.classList.add(...this.btnSelectedClasses)
	}
}

// ================================================================ //
// ========== Nodos y Relaciones ================================== //

/**
 * Representa un nodo del grafo que se dibuja en el canvas.
 */
class CircleNode {
	/**
	 * @param {string} id - Node identifier
	 * @param {number} x - X position
	 * @param {number} y - Y position
	 * @param {string} type - Node type
	 * @param {string} text - Text to display on the node
	 * @param {Object} style - Style properties for the node
	 */
	constructor(id, x, y, type, text, style = {}) {
		this.id = id;
		this.pos = { x, y };
		this.type = type;
		this.text = text;

		// Define default style
		const defaultStyle = {
			"node-color": "#ff6b6b",
			"radius": 30,
			"font-size": 14,
			"font-weight": "normal",
			"text-color": "#ffffff",
			"text-position": "inside"
		};

		// Merge default style with provided style
		this.style = { ...defaultStyle, ...style };
	}

	/**
	 * Draw the node on the canvas
	 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
	 * @param {boolean} isSelected - Whether the node is selected
	 * @param {boolean} isSourceForRelation - Whether this node is the source for adding a relation
	 */
	draw(ctx, isSelected = false, isSourceForRelation = false) {
		// Draw selection border if selected
		if (isSelected) {
			ctx.beginPath();
			ctx.arc(this.pos.x, this.pos.y, this.style['radius'] + 4, 0, 2 * Math.PI);
			ctx.strokeStyle = '#00ff00';
			ctx.lineWidth = 3;
			ctx.stroke();
		}

		// Draw relation source indicator
		if (isSourceForRelation) {
			ctx.beginPath();
			ctx.arc(this.pos.x, this.pos.y, this.style['radius'] + 8, 0, 2 * Math.PI);
			ctx.strokeStyle = '#ffaa00';
			ctx.lineWidth = 2;
			ctx.setLineDash([5, 5]);
			ctx.stroke();
			ctx.setLineDash([]);
		}

		ctx.beginPath();
		ctx.arc(this.pos.x, this.pos.y, this.style['radius'], 0, 2 * Math.PI);
		ctx.fillStyle = this.style['node-color'];
		ctx.fill();

		// Draw text if provided
		if (this.text) {
			ctx.fillStyle = this.style['text-color'];
			ctx.font = `${this.style['font-size']}px Arial`;
			ctx.textAlign = 'center';
			ctx.textBaseline = this.style['text-position'] === 'inside' ? 'middle' : 'top';
			ctx.fillText(this.text, this.pos.x, this.pos.y);
		}
	}

	/**
	 * Check if a point is inside this node
	 * @param {number} x - X coordinate
	 * @param {number} y - Y coordinate
	 * @returns {boolean} True if point is inside the node
	 */
	contains(x, y) {
		const dx = x - this.pos.x;
		const dy = y - this.pos.y;
		return Math.sqrt(dx * dx + dy * dy) <= this.style['radius'];
	}
}


/**
 * Represents a relation line between two nodes
 */
class RelationLine {
	/**
	 * @param {string} id - Relation identifier
	 * @param {string} fromCircleNodeID - ID of the source node
	 * @param {string} toCircleNodeID - ID of the target node
	 * @param {string} text - Text to display along the line
	 */
	constructor(id, fromCircleNodeID, toCircleNodeID, text) {
		this.id = id;
		this.fromCircleNodeID = fromCircleNodeID;
		this.toCircleNodeID = toCircleNodeID;
		this.text = text;
	}

	/**
	 * Draw the relation line with arrow and text
	 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
	 * @param {CircleNode} fromNode - Source node
	 * @param {CircleNode} toNode - Target node
	 */
	draw(ctx, fromNode, toNode) {
		if (!fromNode || !toNode) return;

		// Calculate line endpoints (from edge of circles)
		const dx = toNode.pos.x - fromNode.pos.x;
		const dy = toNode.pos.y - fromNode.pos.y;
		const distance = Math.sqrt(dx * dx + dy * dy);
		
		if (distance === 0) return;

		const unitX = dx / distance;
		const unitY = dy / distance;

		const startX = fromNode.pos.x + unitX * fromNode.style.radius;
		const startY = fromNode.pos.y + unitY * fromNode.style.radius;
		const endX = toNode.pos.x - unitX * toNode.style.radius;
		const endY = toNode.pos.y - unitY * toNode.style.radius;

		// Draw line
		ctx.beginPath();
		ctx.moveTo(startX, startY);
		ctx.lineTo(endX, endY);
		ctx.strokeStyle = '#666';
		ctx.lineWidth = 2;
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

		// Draw text along the line if provided
		if (this.text) {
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
}


// ================================================================ //
// ========== Editor gráfico ====================================== //

/**
 * Manages viewport transformation and navigation state for infinite canvas
 */
class Viewport {
    /**
     * @param {number} x - Initial X offset
     * @param {number} y - Initial Y offset
     * @param {number} scale - Initial scale factor
     * @param {number} minScale - Minimum allowed scale
     * @param {number} maxScale - Maximum allowed scale
     */
    constructor(x = 0, y = 0, scale = 1, minScale = 0.1, maxScale = 10) {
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
            x: (screenX - this.x) / this.scale,
            y: (screenY - this.y) / this.scale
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
			x: worldX * this.scale + this.x,
			y: worldY * this.scale + this.y
		};
	}

    /**
     * Updates viewport scale with bounds checking
     * @param {number} newScale - New scale value
     * @returns {boolean} True if scale was updated
     */
    setScale(newScale) {
        if (newScale >= this.minScale && newScale <= this.maxScale) {
            this.scale = newScale;
            return true;
        }
        return false;
    }
}

/**
 * Main canvas application class
 */
class CanvasApp {
	/**
	 * Creates an instance of the application.
	 * @param {string} canvasId - The ID of the canvas element to be used for rendering.
	 */
    constructor(canvasId) {
		this.canvas = document.getElementById(canvasId);
		if (!this.canvas) {
			alert('Error: No se puede iniciar aplicación: Canvas element not found.');
			return;
		}
		
		/** @type {CanvasRenderingContext2D} */
		this.ctx = this.canvas.getContext('2d');
		/** @type {Viewport} */
		this.viewport = new Viewport();
        
		/** Nodos que se van a dibujar como círculos en el canvas.
		 * @type {CircleNode[]} */
        this.circleNodes = [];
        /** Líneas de relación entre nodos que se van a dibujar.
		 * @type {RelationLine[]} */
        this.relationLines = [];
        
        // Edit mode
        this.editEnabled = true;

        /** @type {CircleNode[]} */
        this.selectedNodes = [];
        /** @type {CircleNode|null} */
        this.singleDraggedNode = null;

		this.selectRectangleOrigin = null;
		this.selectRectangleEnd = null;

		/** @type {CircleNode|null} */
        this.sourceNodeForRelation = null;
		this.addingRelation = false;
        
        // Navigation state
        this.isDragging = false;
        this.draggingNodes = false;
		this.lastMouseDownTime = 0;
        this.lastMouseUpTime = 0;
        this.lastCursorPos = { x: 0, y: 0 };
		this.lastClickedNode = null;
		this.lastTouchDistance = 0;
        this.lastTapTime = 0;
        // this.leftClickStartPos = { x: 0, y: 0 };
        this.hasMoved = false;
        this.longPressTimer = null;
        this.longPressThreshold = 500; // ms for long press
		this.modoLaptop = false;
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
        
		this.colorTool = new ColorTool();
		this.toolbar = new Toolbar();

        this.setupEventListeners();
        this.setupDialogListeners();
        this.resize();

		this.retrieveDataFromServer();
	}

	/**
	 * Save modoLaptop state to local storage
	 */
	saveModoLaptopToLocalStorage() {
		localStorage.setItem('modoLaptop', JSON.stringify(this.modoLaptop));
	}

	/**
	 * Retrieve modoLaptop state from local storage
	 */
	retrieveModoLaptopFromLocalStorage() {
		const storedModoLaptop = localStorage.getItem('modoLaptop');
		if (storedModoLaptop !== null) {
			this.modoLaptop = JSON.parse(storedModoLaptop);
		}
	}

	/**
	 * Toggle modoLaptop state and save to local storage
	 */
	toggleModoLaptop() {
		this.modoLaptop = !this.modoLaptop;
		this.saveModoLaptopToLocalStorage();
		console.log("Modo Laptop:", this.modoLaptop ? "enabled" : "disabled");
	}

	/**
	 * Export nodes and relations to JSON string and print to console
	 */
	exportData() {
		const data = {
			nodes: this.circleNodes.map(node => ({
				id: node.id,
				x: node.pos.x,
				y: node.pos.y,
				type: node.type,
				text: node.text,
				style: node.style
			})),
			relations: this.relationLines.map(relation => ({
				id: relation.id,
				fromCircleNodeID: relation.fromCircleNodeID,
				toCircleNodeID: relation.toCircleNodeID,
				text: relation.text
			}))
		};
		console.log(JSON.stringify(data, null, 2));
	}

	/**
	 * Import nodes and relations from a JSON object
	 * @param {Object} data - The JSON data containing nodes and relations
	 */
	importData(data) {
		if (data.nodes && Array.isArray(data.nodes)) {
			this.circleNodes = data.nodes.map(nodeData => {
				return new CircleNode(nodeData.id, nodeData.x, nodeData.y, nodeData.type, nodeData.text, nodeData.style);
			});
		}
		if (data.relations && Array.isArray(data.relations)) {
			this.relationLines = data.relations.map(relationData => {
				return new RelationLine(relationData.id, relationData.fromCircleNodeID, relationData.toCircleNodeID, relationData.text);
			});
		}
		this.drawAll();

		// this.autoPlaceNodeCircles();
		this.moveMassToCenter();
		// this.makeAntiGravity();
	}

	/**
	 * Save nodes and relations to local storage
	 */
	saveDataToLocalStorage() {
		const data = {
			nodes: this.circleNodes.map(node => ({
				id: node.id,
				x: node.pos.x,
				y: node.pos.y,
				type: node.type,
				text: node.text,
				style: node.style
			})),
			relations: this.relationLines.map(relation => ({
				id: relation.id,
				fromCircleNodeID: relation.fromCircleNodeID,
				toCircleNodeID: relation.toCircleNodeID,
				text: relation.text
			}))
		};
		localStorage.setItem('graphData', JSON.stringify(data));
		console.log('Data saved to local storage.');
	}

	/**
	 * Save nodes and relations to server.
	 */
	saveDataToServer() {
		const data = {
			nodes: this.circleNodes.map(node => ({
				id: node.id,
				x: node.pos.x,
				y: node.pos.y,
				type: node.type,
				text: node.text,
				style: node.style
			})),
			relations: this.relationLines.map(relation => ({
				id: relation.id,
				fromCircleNodeID: relation.fromCircleNodeID,
				toCircleNodeID: relation.toCircleNodeID,
				text: relation.text
			}))
		};
		fetch('/grafo', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(data)
		})
		.then(response => {
			if (!response.ok) {
				throw new Error('Failed to save data to server');
			}
			console.log('Data successfully saved to server.');
		})
		.catch(error => {
			console.error('Error saving data to server:', error);
		});
	}

	/**
	 * Retrieve nodes and relations from local storage
	 */
	retrieveDataFromLocalStorage() {
		const data = localStorage.getItem('graphData');
		if (data) {
			try {
				const parsedData = JSON.parse(data);
				this.importData(parsedData);
				console.log('Data retrieved from local storage.');
			} catch (error) {
				console.error('Error parsing data from local storage:', error);
			}
		} else {
			console.log('No data found in local storage. Connecting to server.');
			this.retrieveDataFromLocalStorage();
		}
	}

	retrieveDataFromServer() {
		fetch('/grafo.json')
			.then(response => response.json())
			.then(data => this.importData(data))
			.catch(error => console.error('Error importing data from server:', error));
	}


	/**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        
		// Prevenir que click derecho abra el menú contextual nativo.
		this.canvas.addEventListener('contextmenu', function(event) { event.preventDefault(); });

        // Touch events
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        
        // Wheel zoom
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));
        
        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        // Window resize
        window.addEventListener('resize', () => this.resize());
    }

    /**
     * Setup dialog event listeners
     */
    setupDialogListeners() {
        // Node dialog (create/edit)
        this.nodeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(this.nodeForm);
            const nodeText = formData.get('text');
			const color = this.colorTool.selectedColor || "red";

			clearError('nodeText');
			if (!nodeText.trim()) {
				showError('nodeText', 'El texto del nodo no puede estar vacío.');
				return;
			}

            if (this.editingNode) {
                // Edit existing node
                this.editingNode.text = nodeText;
                this.editingNode.style['node-color'] = color;
                this.editingNode = null;
            } else if (this.pendingNodePosition) {
                // Create new node
                this.addCircleNode(this.pendingNodePosition.x, this.pendingNodePosition.y, nodeText, color);
                this.pendingNodePosition = null;
            }
            
            this.nodeDialog.close();
            this.nodeForm.reset();
            this.drawAll();
        });
        
        this.nodeCancelBtn.addEventListener('click', () => {
        	clearError('nodeText');
            this.nodeDialog.close();
            this.nodeForm.reset();
            this.pendingNodePosition = null;
            this.editingNode = null;
        });
        
        this.nodeDialog.addEventListener('close', () => {
        	clearError('nodeText');
            this.pendingNodePosition = null;
            this.editingNode = null;
        });

        // Relation dialog
        this.relationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(this.relationForm);
            const relationText = formData.get('relationText');

			clearError('relationText');
			if (!relationText.trim()) {
				showError('relationText', 'El texto de la relación no puede estar vacío.');
				return;
			}

			if (this.pendingRelation) {
                this.addRelationLine(this.pendingRelation.fromNode, this.pendingRelation.toNode, relationText);
                this.pendingRelation = null;
            }
            
            this.exitAddingRelationMode();
            this.relationDialog.close();
            this.relationForm.reset();
        });
        
        this.relationCancelBtn.addEventListener('click', () => {
        	clearError('relationText');
            this.relationDialog.close();
            this.relationForm.reset();
            this.pendingRelation = null;
            this.exitAddingRelationMode();
        });

        // New node and relation dialog
        this.newNodeRelationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(this.newNodeRelationForm);
            const nodeText = formData.get('nodeText');
            const nodeColor = this.colorTool.selectedColor || "red";
            const relationText = formData.get('relationText');

			clearError('newNodeText');
        	clearError('newRelationText');
			if (!nodeText.trim()) {
				showError('newNodeText', 'El texto del nodo no puede estar vacío.');
				return;
			}
			if (!relationText.trim()) {
				showError('newRelationText', 'El texto de la relación no puede estar vacío.');
				return;
			}
            if (this.pendingRelation && this.pendingRelation.position) {
                // Create new node
                const newNode = this.addCircleNode(
                    this.pendingRelation.position.x, 
                    this.pendingRelation.position.y, 
                    nodeText, 
                    nodeColor
                );
                
                // Create relation
                this.addRelationLine(this.pendingRelation.fromNode, newNode, relationText);
                this.pendingRelation = null;
            }
            
            this.exitAddingRelationMode();
            this.newNodeRelationDialog.close();
            this.newNodeRelationForm.reset();
        });
        
        this.newNodeRelationCancelBtn.addEventListener('click', () => {
        	clearError('newNodeText');
        	clearError('newRelationText');
            this.newNodeRelationDialog.close();
            this.newNodeRelationForm.reset();
            this.pendingRelation = null;
            this.exitAddingRelationMode();
        });
    }

    /**
     * Resize canvas to fit window
     */
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.drawAll();
    }

    /**
     * Set canvas transformation based on viewport (scale and translate)
     */
	setTransform() {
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
    }

    /**
     * Reset canvas transformation to identity (scale=1 and translate=0)
     */
    resetTransform() {
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    /**
     * Main draw function
     */
    drawAll() {
		// Reset to identity matrix for screen-space operations
		this.resetTransform();
	
		// Clear entire visible area in screen coordinates
		this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

		// Apply viewport transformation for world-space drawing
		this.setTransform();

		// Draw world-space content
		// this.drawTestPattern();
		this.drawObjects();

		this.drawSelectionRectangle();
    }

    /**
     * Draw test pattern background
     */
    drawTestPattern() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw a circle in the middle
        // const centerX = this.canvas.width / 2;
        // const centerY = this.canvas.height / 2;
        // const radius = Math.min(this.canvas.width, this.canvas.height) * 0.1;
        // this.ctx.beginPath();
        // this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        // this.ctx.fillStyle = '#ffffff';
        // this.ctx.fill();
        // this.ctx.strokeStyle = '#cccccc';
        // this.ctx.lineWidth = 2;
        // this.ctx.stroke();

        // Draw a rectangle 10px from the edge
        const margin = 10;
        this.ctx.strokeStyle = '#ffcc00';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(margin, margin, this.canvas.width - margin * 2, this.canvas.height - margin * 2);
    }

    /**
     * Draw all graphics objects
     */
    drawObjects() {
        // Draw relation lines first (behind nodes)
        this.relationLines.forEach(relationLine => {
            const fromNode = this.circleNodes.find(node => node.id === relationLine.fromCircleNodeID);
            const toNode = this.circleNodes.find(node => node.id === relationLine.toCircleNodeID);
            relationLine.draw(this.ctx, fromNode, toNode);
        });
        
        // Draw nodes with selection state
        this.circleNodes.forEach(node => {
            const isSelected = this.selectedNodes.includes(node);
            const isSourceForRelation = this.addingRelation && this.sourceNodeForRelation === node;
            node.draw(this.ctx, isSelected, isSourceForRelation);
        });
    }

	autoPlaceNodeCircles() {
		const centerX = 30; // Center of the graph
		const centerY = 30;
		const radiusStep = 450; // Distance between layers of nodes
		const angleStep = (2 * Math.PI) / Math.max(this.circleNodes.length, 1); // Angle between nodes in a layer

		// Create a map of relations for quick lookup
		const relationMap = new Map();
		this.circleNodes.forEach(node => relationMap.set(node.id, []));
		this.relationLines.forEach(relation => {
			relationMap.get(relation.fromCircleNodeID).push(relation.toCircleNodeID);
			relationMap.get(relation.toCircleNodeID).push(relation.fromCircleNodeID);
		});

		// Place nodes in layers based on their relations
		const visited = new Set();
		const queue = [{ node: this.circleNodes[0], layer: 0, angle: 0 }];
		while (queue.length > 0) {
			const { node, layer, angle } = queue.shift();
			if (visited.has(node.id)) continue;

			visited.add(node.id);
			node.pos.x = centerX + Math.cos(angle) * radiusStep * layer;
			node.pos.y = centerY + Math.sin(angle) * radiusStep * layer;

			const neighbors = relationMap.get(node.id);
			neighbors.forEach((neighborId, index) => {
				if (!visited.has(neighborId)) {
					const neighborNode = this.circleNodes.find(n => n.id === neighborId);
					queue.push({
						node: neighborNode,
						layer: layer + 1,
						angle: angle + index * angleStep
					});
				}
			});
		}

		this.drawAll();
	}

	makeAntiGravity() {
		const applyRepulsion = () => {
			const repulsionForce = 10; // Adjust this value to control the strength of repulsion
			let hasOverlap = true;

			while (hasOverlap) {
				hasOverlap = false;

				for (let i = 0; i < this.circleNodes.length; i++) {
					const nodeA = this.circleNodes[i];

					for (let j = i + 1; j < this.circleNodes.length; j++) {
						const nodeB = this.circleNodes[j];

						const dx = nodeB.pos.x - nodeA.pos.x;
						const dy = nodeB.pos.y - nodeA.pos.y;
						const distance = Math.sqrt(dx * dx + dy * dy);
						const minDistance = nodeA.style.radius + nodeB.style.radius;

						if (distance < minDistance) {
							hasOverlap = true;

							// Calculate repulsion vector
							const overlap = minDistance - distance;
							const forceX = (dx / distance) * overlap * repulsionForce;
							const forceY = (dy / distance) * overlap * repulsionForce;

							// Apply repulsion
							nodeA.pos.x -= forceX / 2;
							nodeA.pos.y -= forceY / 2;
							nodeB.pos.x += forceX / 2;
							nodeB.pos.y += forceY / 2;
						}
					}
				}
			}
		};

		applyRepulsion();
		this.drawAll();
	}


	moveMassToCenter() {
		// Nothing to center
		if (!this.circleNodes || this.circleNodes.length === 0) return;

		// Current center of mass (equal mass per node)
		const sum = this.circleNodes.reduce(
			(acc, nodo) => {
				acc.x += nodo.pos.x;
				acc.y += nodo.pos.y;
				return acc;
			},
			{ x: 0, y: 0 }
		);

		const centerOfMass = {
			x: sum.x / this.circleNodes.length,
			y: sum.y / this.circleNodes.length
		};

		// Target: center of viewport (converted to world coordinates)
		const viewportCenterWorld = this.viewport.screenToWorld(
			this.canvas.width / 2,
			this.canvas.height / 2
		);

		// Translation needed to align COM with viewport center
		const dx = viewportCenterWorld.x - centerOfMass.x;
		const dy = viewportCenterWorld.y - centerOfMass.y;

		// Move all nodes by the same offset
		this.circleNodes.forEach(node => {
			node.pos.x += dx;
			node.pos.y += dy;
		});

		this.drawAll();
	}


    /**
     * Muestra formulario para agregar nodo en tales coordenadas.
     * @param {number} worldX - World X coordinate
     * @param {number} worldY - World Y coordinate
     */
    showNewNodeDialog(worldX, worldY) {
        this.pendingNodePosition = { x: worldX, y: worldY };
        document.getElementById('nodeDialogTitle').textContent = 'Crear Nodo';
        document.getElementById('nodeSubmitBtn').textContent = 'Agregar';
        document.getElementById('nodeText').value = '';
        this.nodeDialog.showModal();
        document.getElementById('nodeText').focus();
    }

    /**
     * Adds a circle node and redraws the world
     * @param {number} worldX - World X coordinate
     * @param {number} worldY - World Y coordinate
     * @param {string} text - Circle text
     * @param {string} color - Circle color
     * @returns {CircleNode} The created node
     */
    addCircleNode(worldX, worldY, text, color) {
		const nodoID = Math.floor(Math.random() * 0xFFFFFFFF);
		const circle = new CircleNode(nodoID, worldX, worldY, "PERSON", text, {"node-color": color});
        this.circleNodes.push(circle);
        this.drawAll();
        return circle;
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
     * Show relation dialog
     * @param {CircleNode} fromNode - Source node
     * @param {CircleNode} toNode - Target node
     */
    showRelationDialog(fromNode, toNode) {
        this.pendingRelation = { fromNode, toNode };
        this.relationDialog.showModal();
        document.getElementById('relationText').focus();
    }

    /**
     * Show new node and relation dialog
     * @param {{x: number, y: number}} position - Position for new node
     */
    showNewNodeRelationDialog(position) {
        this.pendingRelation = { fromNode: this.sourceNodeForRelation, position };
        this.newNodeRelationDialog.showModal();
        document.getElementById('newNodeText').focus();
    }

    /**
     * Find node at world coordinates
     * @param {number} worldX - World X coordinate
     * @param {number} worldY - World Y coordinate
     * @returns {CircleNode|null} Found node or null
     */
    findNodeAt(worldX, worldY) {
        // Check nodes in reverse order (top to bottom)
        for (let i = this.circleNodes.length - 1; i >= 0; i--) {
            if (this.circleNodes[i].contains(worldX, worldY)) {
                return this.circleNodes[i];
            }
        }
        return null;
    }

    /**
     * Toggle node selection
     * @param {CircleNode} node - Node to toggle
     */
    toggleNodeSelection(node) {
        const index = this.selectedNodes.indexOf(node);
        if (index === -1) {
            this.selectedNodes.push(node);
        } else {
            this.selectedNodes.splice(index, 1);
        }
    }

	/**
     * Selects node if unselected
     * @param {CircleNode} node - Node to select
     */
	selectNode(node) {
        const index = this.selectedNodes.indexOf(node);
        if (index === -1) {
            this.selectedNodes.push(node);
        }
	}

	/**
	 * Draw a selection rectangle on the canvas
	 */
	drawSelectionRectangle() {
		if (!this.selectRectangleOrigin) return;

		// Reset to identity matrix for screen-space operations
		// this.resetTransform();

		// Get the starting point of the rectangle
		const { x: x1, y: y1 } = this.selectRectangleOrigin;
		const { x: x2, y: y2 } = this.selectRectangleEnd;
		
		// Draw the rectangle
		this.ctx.beginPath();
		this.ctx.rect(x1, y1, x2 - x1, y2 - y1);
		this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)';
		this.ctx.lineWidth = 1;
		this.ctx.setLineDash([5, 5]);
		this.ctx.stroke();
		this.ctx.setLineDash([]);
	}
	
	/**
	 * Select nodes within a rectangular area
	 * @param {number} x1 - Top-left world X coordinate of the rectangle
	 * @param {number} y1 - Top-left Yworld  coordinate of the rectangle
	 * @param {number} x2 - Bottom-right world X coordinate of the rectangle
	 * @param {number} y2 - Bottom-right world Y coordinate of the rectangle
	 */
	selectNodesInRect(x1, y1, x2, y2, clearPrevSelection) {
	
		this.selectRectangleEnd = {x: x2, y: y2};

		// Normalize rectangle coordinates
		const rectLeft = Math.min(x1, x2);
		const rectRight = Math.max(x1, x2);
		const rectTop = Math.min(y1, y2);
		const rectBottom = Math.max(y1, y2);

		// Select nodes within the rectangle
		this.circleNodes.forEach(node => {
			const { x, y } = node.pos;
			if (x >= rectLeft && x <= rectRight && y >= rectTop && y <= rectBottom) {
				this.selectNode(node);
			}
		});

		this.drawAll();
	}

	/**
	 * Selects the full connected component of a node (including itself).
	 * @param {CircleNode} node - Starting node
	 */
	selectConnectedNodesOf(node) {
		if (!node) return;
		
		this.relationLines.forEach(relation => {
			if (relation.fromCircleNodeID === node.id) {
				const connectedNode = this.circleNodes.find(n => n.id === relation.toCircleNodeID);
				if (connectedNode) this.selectNode(connectedNode);
			}
			if (relation.toCircleNodeID === node.id) {
				const connectedNode = this.circleNodes.find(n => n.id === relation.fromCircleNodeID);
				if (connectedNode) this.selectNode(connectedNode);
			}
		});
		
		this.drawAll();
	}

    /**
     * Clear all selections
     */
    clearSelection() {
        this.selectedNodes = [];
    }

    /**
     * Create a relation line between two nodes and redraw world.
     * @param {CircleNode} fromNode - Source node
     * @param {CircleNode} toNode - Target node
     * @param {string} text - Relation text
     */
    addRelationLine(fromNode, toNode, text) {
        const relationId = Math.floor(Math.random() * 0xFFFFFFFF);
        const relation = new RelationLine(relationId, fromNode.id, toNode.id, text);
        this.relationLines.push(relation);
        this.drawAll();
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

	changeSelectedNodesColor(color) {
		if (!color || this.selectedNodes.length === 0) return;

		this.selectedNodes.forEach(node => {
			node.style['node-color'] = color;
		});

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

    /**
     * Handle keyboard events
     * @param {KeyboardEvent} e - Keyboard event
     */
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
			this.toolbar.activarPanTool();
		} else if (e.key == 's') {
			this.toolbar.activarSelectTool();
		} else if (e.key == 'd') {
			this.toolbar.activarRelationTool();
		}
    }

    /**
     * Handle mouse down events
     * @param {MouseEvent} e - Mouse event
     */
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

    /**
     * Handle mouse move events
     * @param {MouseEvent} e - Mouse event
     */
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

    /**
     * Handle mouse up events
     * @param {MouseEvent} e - Mouse event
     */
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

    /**
     * Handle touch start events
     * @param {TouchEvent} e - Touch event
     */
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

    /**
     * Handle touch move events
     * @param {TouchEvent} e - Touch event
     */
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

    /**
     * Handle touch end events
     * @param {TouchEvent} e - Touch event
     */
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

    /**
     * Handle wheel events for zooming (and panning on laptop trackpads)
     * @param {WheelEvent} e - Wheel event
     */
    handleWheel(e) {
        e.preventDefault();
        
		if (this.modoLaptop) {
			if (e.ctrlKey) {
				//@ `CTRL + 2-finger scroll` for zooming.
				const scaleFactor = e.deltaY > 0 ? 0.97 : 1.03; // Adjusted for slower zoom rate
				const newScale = this.viewport.scale * scaleFactor;
				if (this.viewport.setScale(newScale)) {
					const mouseX = e.clientX;
					const mouseY = e.clientY;
					this.viewport.x = mouseX - (mouseX - this.viewport.x) * scaleFactor;
					this.viewport.y = mouseY - (mouseY - this.viewport.y) * scaleFactor;
				}		this.drawAll();
				return;		}
			//@ `2-finger scroll` for panning.
			this.viewport.x -= e.deltaX;
			this.viewport.y -= e.deltaY;
			this.drawAll();
			return
		}

		// Handle panning with two-finger scroll gesture (trackpad)
		if (e.ctrlKey) {
			//@ `CTRL + 2-finger scroll` for panning.
			this.viewport.x -= e.deltaX;
			this.viewport.y -= e.deltaY;
			this.drawAll();
			return
		}

		if (e.shiftKey) {
			//@ `SHIFT + mouse wheel` for horizontal panning.
			this.viewport.x -= e.deltaY;
			this.drawAll();
			return
		}

		const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
		const newScale = this.viewport.scale * scaleFactor;
		if (this.viewport.setScale(newScale)) {
			//@ `Mouse wheel` para hacer zoom.
            const mouseX = e.clientX;
            const mouseY = e.clientY;
            this.viewport.x = mouseX - (mouseX - this.viewport.x) * scaleFactor;
            this.viewport.y = mouseY - (mouseY - this.viewport.y) * scaleFactor;
            this.drawAll();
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