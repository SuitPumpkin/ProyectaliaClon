
// ================================================================ //

window.onload = () => {
	htmx.on("htmx:responseError", function(event) {
		alert(`Error ${event.detail.xhr.response}`)
	});
	htmx.on("htmx:sendError", function(event) {
		alert(`Error de red: no se puede conectar con el servidor.`)
	});
	htmx.on("htmx:timeout", function(event) {
		alert(`Error: se agotó el tiempo de espera para la respuesta del servidor.`)
	});
};

// ================================================================ //

// Buscar personas

function handleUsuarioEscribeParaBuscarPersona(textInput) {
	// resultSelectedID.value = "";
	const inputQueryPersona = textInput.nextElementSibling;
	if (!inputQueryPersona) {
		console.warn("no inputQueryPersona")
		return
	}
	inputQueryPersona.value = textInput.value;
	inputQueryPersona.dispatchEvent(new Event('textoEscrito'));
	console.log("ok inputQueryPersona")
}

function seleccionarResultado(listItem, personaID, nombre) {
	const container = listItem.closest('.buscarPersonaContainer');

	const resultSelectedID = document.getElementById(container.dataset.inputToPutResultId);
	resultSelectedID.value = resultSelectedID.value 
		? resultSelectedID.value + ',' + personaID 
		: personaID;
	resultSelectedID.dispatchEvent(new Event('personaSeleccionada'));

	
	const searchInput = container.querySelector(".inputBuscarPersona")
	searchInput.value = '';
	searchInput.focus();

	container.querySelector(".inputEnviarBusquedaPersona").value = '';

	listItem.closest('.match-results').innerHTML = '';
}



// ================================================================ //

function setupSortables() {
	// Clear existing sortables
	document.querySelectorAll(".sortable").forEach(item => {
		if (item.sortable) {
			console.debug("Destruyendo sortable de ", item)
			item.sortable.destroy();
		}
	});

	// Setup parent and siblings drop zones
	document.querySelectorAll('.tema-drop-zone').forEach(dropZone => {
		if (dropZone.sortable) {
			console.debug("Destruyendo sortable de zona ", dropZone)
			dropZone.sortable.destroy();
		}
		console.debug(`New Sortable for drop-zone nodo:${dropZone.dataset.nodeId} padre:${dropZone.dataset.parentId} on `, dropZone);
		dropZone.sortable = new Sortable(dropZone, {
			group: "arbol_temas",
			draggable: ".tema-draggable",
			onAdd: function(evt) {
				const draggedItem = evt.item
				const nodeId = draggedItem.dataset.nodeId;
				const oldParentId = draggedItem.dataset.parentId;
				const oldPosition = evt.oldIndex + 1;
				const newParentId = dropZone.dataset.nodeId;
				const newPosition = 1; // move to the start when changing parent
				moveItem(nodeId, newParentId, newPosition, oldParentId, oldPosition);
			}
		});
	});

	// Setup sibilings sortable list
	{
		const lista = document.querySelector("#lista-subtemas")
		console.debug(`New Sortable for list nodo:${lista.dataset.nodeId} padre:${lista.dataset.parentId} on `, lista);
		lista.sortable = new Sortable(lista, {
			group: "arbol_temas",
			animation: 150,
			fallbackOnBody: true,
			swapThreshold: 0.65,
			handle: '.sortable-handle',
			draggable: ".tema-draggable",

			// ghostClass: 'sortable-ghost',
			
			onStart: (evt) => {
				// Show drop zones when dragging starts
				const draggedItem = evt.item
				console.debug(`Dragging node ${draggedItem.dataset.nodeId} `, draggedItem)
				document.querySelectorAll('.tema-drop-zone').forEach(dropZone => {
					if (dropZone.dataset.nodeId === draggedItem.dataset.nodeId) {
						return // don't show self's drop-zone
					} else if (dropZone) {
						console.debug(`Showing drop-zone ${dropZone.dataset.nodeId} when dragging ${draggedItem.dataset.nodeId}`, dropZone)
						dropZone.classList.remove('hidden');
					}
				});
			},

			onEnd: () => {
				// Hide all drop zones when dragging ends
				document.querySelectorAll('.tema-drop-zone').forEach(dropZone => {
					dropZone.classList.add('hidden');
				});
			},

			onUpdate: (evt) => {
				// Mover entre hermanos
				const draggedItem = evt.item
				const nodeId = draggedItem.dataset.nodeId;
				const oldParentId = draggedItem.dataset.parentId;
				const oldPosition = evt.oldIndex + 1;
				const newParentId = draggedItem.dataset.parentId;
				const newPosition = evt.newIndex + 1;
				moveItem(nodeId, newParentId, newPosition, oldParentId, oldPosition);
			},
		});
	}

	console.debug(" » Sortables ready")
}

function moveItem(nodeId, newParentId, newPosition, oldParentId, oldPosition) {
	console.log(`Moving node ${oldParentId}.${nodeId} at position ${oldPosition} to ${newParentId}.${nodeId} at position ${newPosition}`);

	// Send to server
	const formData = new FormData();
	formData.append("tema_id", nodeId);
	formData.append("nuevo_padre_id", newParentId);
	formData.append("nueva_posicion", newPosition);
	
	fetch("/temas/mover", {
		method: "POST",
		body: formData
	})
	.then(response => {
		if (!response.ok) {
			throw new Error('Error al mover el tema');
		}
		location.reload();
	})
	.catch(error => {
		console.error('Error:', error);
		location.reload();
	});
}


if (document.querySelector("#lista-subtemas")) {

	// Initialize on page load
	document.addEventListener('DOMContentLoaded', setupSortables);

	// Reinitialize after HTMX requests
	document.body.addEventListener('htmx:afterSwap', function(evt) {
		if (evt.detail.target.id === 'tab-subtemas') {
			setupSortables();
		}
	});

}



// ================================================================ //
// ========== TABLAS ============================================== //

/**
 * 
 * @param {string} str string para quitar acentos, espacios, trim, diacríticos.
 * @returns string
 */
// normalizar quita acentos, espacios adicionales y mayúsculas.
function normalizar(str) {
	return str.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ')
}

// filtrarTabla selecciona la primera tabla del DOM y la filtra
// por el valor dado sin tener en cuenta acentos ni mayúsculas.
//
// Alternativa sin tailwind:
//  row.style.display = rowText.includes(qryText) ? '' : 'none';
//
// Uso:
// <input type="search" class="" oninput="filtrarTabla(this.value)" placeholder="Filtrar tabla..">
//
function filtrarTabla(qryText) {
	let tablasEnDOM = document.getElementsByTagName("table")
	if (tablasEnDOM.length < 1) {
		console.log("no hay tabla para filtrar")
		return
	}
	qryText = normalizar(qryText)
	for (let row of tablasEnDOM[0].tBodies[0].rows) {
		if ( qryText.length < 2 ) {
			row.classList.remove("hidden")
			continue
		}
		let rowText = normalizar(row.textContent)
		if ( rowText.includes(qryText) ) {
			row.classList.remove("hidden")
		} else {
			row.classList.add("hidden")
		}
	}
}

// Uso:
// <input type="search" class="" oninput="filtrarTablaColor(this.value)" placeholder="Filtrar tabla..">
//
function filtrarTablaColor(qryText) {
	let tablasEnDOM = document.getElementsByTagName("table")
	if (tablasEnDOM.length < 1) {
		console.log("no hay tabla para filtrar")
		return
	}
	qryText = normalizar(qryText)
	for (let row of tablasEnDOM[0].tBodies[0].rows) {
		if ( qryText.length < 2 ) {
			row.classList.add("even:bg-slate-800/50")
			row.classList.remove("bg-teal-700")
			continue
		}
		let rowText = normalizar(row.textContent)
		if ( rowText.includes(qryText) ) {
			row.classList.add("bg-teal-700")
			row.classList.remove("even:bg-slate-800/50")
		} else {
			row.classList.add("even:bg-slate-800/50")
			row.classList.remove("bg-teal-700")
		}
	}
}

// Uso:
// <input type="search" class="" oninput="filtrarTablaByID('mytable', this.value)" placeholder="Filtrar tabla..">
//
function filtrarTablaByID(tableID, qryText) {
	if (tableID == "") {
		console.log("no se especificó qué tabla filtrar")
		return
	}
	qryText = normalizar(qryText)
	for (let row of document.getElementById(tableID).tBodies[0].rows) {
		let rowText = normalizar(row.textContent)
		row.style.display = rowText.includes(qryText) ? '' : 'none';
	}
}

// Que todas las tablas se puedan ordenar por las columnas que tengan el
// atributo "sortable" en sus <th>.
document.querySelectorAll('table').forEach(tbl => {
	if (tbl.id == "") {
		return
	}
	console.log("sortable table ", tbl)
	for(let col of tbl.querySelectorAll("th[sortable]").entries()) {
		col[1].addEventListener("click", () => sortTableByIdAndColumn(tbl.id, col[0]) )
	}
});


/**
 * Ordena una tabla alfabéticamente por una columna.
 * Fuente: https://youtu.be/8SL_hM1a0yo
 * 
 * @param {string} tblID El id de la tabla que se va a ordenar
 * @param {number} colIdx El index de la columna por la que ordenar
 */
function sortTableByIdAndColumn(tblID, colIdx) {
	console.debug("ordenando tbl",tblID, colIdx)
	const table = document.getElementById(tblID)
	if (table === null) {
		console.warn("sortable: la tabla ", tblID, " no existe")
		return
	}
	const tbody = table.tBodies[0]
	const rows = Array.from(tbody.querySelectorAll("tr"))

	let ordenASC = true
	if (table.querySelector(`th:nth-child(${ colIdx + 1 })`).classList.contains("th-sort-asc")) {
		ordenASC = false
	}
	
	const sortedRows = rows.sort((a, b) => {
		aColText = normalizar(a.querySelector(`td:nth-child(${ colIdx + 1 })`).textContent)
		bColText = normalizar(b.querySelector(`td:nth-child(${ colIdx + 1 })`).textContent)
		
		// Put empty cells at the end
		if (aColText === "" && bColText === "") return 0
		if (aColText === "") return 1
		if (bColText === "") return -1
		
		// Opción B: usando localCompare para ordenar números correctamente.
		if (ordenASC) {
			return aColText.localeCompare(bColText, undefined, { numeric: true, sensitivity: 'base' });
		} else {
			return bColText.localeCompare(aColText, undefined, { numeric: true, sensitivity: 'base' });
		}
	})

	while (tbody.firstChild) {
		tbody.removeChild(tbody.firstChild)
	}
	tbody.append(...sortedRows)

	// Agregar clase en la celda del encabezado
	table.querySelectorAll("th").forEach(th => th.classList.remove("th-sort-asc", "th-sort-desc"))
	table.querySelector(`th:nth-child(${ colIdx + 1 })`).classList.toggle("th-sort-asc", ordenASC)
	table.querySelector(`th:nth-child(${ colIdx + 1 })`).classList.toggle("th-sort-desc", !ordenASC)
}

// ================================================================ //
// ================================================================ //


/**
 * Elemento con el contenido dentro de layout.html
 * Guarda scrollPosition.
 */
let contenido = document.getElementById('contenido');

// ================================================================ //
// ========== SCROLL POSITION ===================================== //

/**
 * Guardar scroll position antes de navegar a otra página con o sin HTMX.
 * 
 * body - htmx:beforeSwap | window - beforeunload
 */
function guardarScrollPosition() {
    if (!contenido) {
		return
	}
	let scrollTop = contenido.scrollTop;
	// console.log("saving scroll ", scrollTop)
	contenido.dataset.scrollPosition = scrollTop; // para htmx:beforeSwap
	let scrollData = JSON.parse(localStorage.getItem('scrollData')) || []; // Para navegador nativo
	let currentURL = window.location.href;
	scrollData = scrollData.filter(item => item.url !== currentURL); // Quitar si ya existe en el arreglo
	scrollData.unshift({ url: currentURL, scrollTop: scrollTop }); // Agregar al inicio del arreglo
	if (scrollData.length > 5) {
		scrollData.pop(); // Recordar hasta 5 páginas
	}
	localStorage.setItem('scrollData', JSON.stringify(scrollData));
}

/**
 * Restaurar scroll position al navegar con o sin HTMX.
 * Invocar después de textareaAutosize.
 */
function restoreScrollPosition() {
    // No restablecer si no es una página de aplicación normal.
	if (!contenido) {
		return
	}
	// Si el atributo scrollPosition existe significa que se navegó con HTMX.
	if (contenido.dataset.scrollPosition) {
		// console.log("restoring scroll ", contenido.dataset.scrollPosition)
		if (contenido.dataset.scrollPosition == contenido.scrollTop){
			return
		}
		contenido.scrollTop = contenido.dataset.scrollPosition;
		return
	}
	// De lo contrario se navegó a otra página y se busca en localStorage.
	let currentURL = window.location.href;
	let scrollData = JSON.parse(localStorage.getItem('scrollData')) || [];
	let savedPos = scrollData.find(item => item.url === currentURL);
	if (savedPos) {
		contenido.scrollTop = savedPos.scrollTop;
		// console.log("restoring saved scroll ", savedPos.scrollTop)
	}
}


// ================================================================ //
// ========== SCROLL TO TOP BUTTON =============================== //

function setupScrollToTopButton() {
	if (!contenido) {
		return;
	}

	// Create button if it doesn't exist
	let scrollBtn = document.getElementById('scroll-to-top-btn');
	if (!scrollBtn) {
		scrollBtn = document.createElement('button');
		scrollBtn.id = 'scroll-to-top-btn';
		scrollBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
		scrollBtn.className = 'fixed bottom-6 right-6 w-12 h-12 bg-gray-800 text-white rounded-full shadow-lg opacity-50 hover:opacity-80 transition-opacity duration-200 z-50 hidden';
		scrollBtn.addEventListener('click', () => {
			contenido.scrollTo({ top: 0, behavior: 'smooth' });
		});
		document.body.appendChild(scrollBtn);
	}

	// Show/hide button based on scroll position
	function toggleScrollButton() {
		if (contenido.scrollTop > 300) {
			scrollBtn.classList.remove('hidden');
		} else {
			scrollBtn.classList.add('hidden');
		}
	}

	// Add scroll listener
	contenido.removeEventListener('scroll', toggleScrollButton);
	contenido.addEventListener('scroll', toggleScrollButton);
}

// Initialize scroll to top button
setupScrollToTopButton();

// Reinitialize after HTMX swaps
document.body.addEventListener('htmx:afterSwap', setupScrollToTopButton);



// ================================================================ //
// ========== INICIALIZAR PÁGINA ================================== //

/**
 * Para que HTMX no repita el setup de los elementos en la primera
 * carga de la página, sino que lo haga cuando se hace un swap.
 */
let primeraCarga = true

// Cuando htmx termina de cargar contenido (event.detail.elt)
document.body.addEventListener('htmx:load', (event) => {
	if (primeraCarga) {
		return // No inicializar doble
	}
	restoreScrollPosition()
});

window.addEventListener('beforeunload', guardarScrollPosition);
document.body.addEventListener('htmx:beforeSwap', guardarScrollPosition);

restoreScrollPosition()
primeraCarga = false

// El navegador puede ignorar "Cache-Control: no-store" y activar
// el BFCache al navegar adelante o atrás. Forzar la recarga lo evita.
window.addEventListener('pageshow', (event) => {
	if (event.persisted) {
		//? console.log("show page persisted in BFCache aborted")
		location.reload();
	}
});


// ================================================================ //
// ========== EVIDENCIAS ========================================== //

function switchEvidenciaTab(button, tabName) {
	const wrapper = button.closest('[data-evidencia-tabs]');
	if (!wrapper) return;

	wrapper.querySelectorAll('[data-tab-panel]').forEach(panel => {
		panel.classList.toggle('hidden', panel.dataset.tabPanel !== tabName);
	});

	wrapper.querySelectorAll('[data-tab-button]').forEach(btn => {
		const isActive = btn.dataset.tab === tabName;
		btn.classList.toggle('bg-blue-600', isActive);
		btn.classList.toggle('text-white', isActive);
		btn.classList.toggle('bg-gray-700', !isActive);
		btn.classList.toggle('text-gray-200', !isActive);
	});
}
