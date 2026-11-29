# ProyectaliaClon - Base Frontend

Prototipo de la base frontend para la plataforma **Proyectalia**, desarrollado como entrega de la materia **Programación 3** (Licenciatura en Creatividad Digital).

Este proyecto reimplementa la capa de presentación de Proyectalia en **React**, separándola del monolito en Go existente (`E:\proyectalia`), para facilitar su desarrollo posterior por el equipo de implementación.

## Integrante

- Rodrigo Alejandro Loza Navarro — Gestión del Proyecto / Desarrollo Frontend (UX) / Contenido Visual

## Tecnologías

- React 18
- TypeScript
- Vite

## Requisitos

- Node.js (versión LTS recomendada)
- npm

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (localhost:5173)
npm run dev

# Build de producción
npm run build

# Previsualizar build de producción
npm run preview
```

## Estructura del proyecto

```
src/
  main.tsx            # Punto de entrada de la aplicación
  App.tsx             # Componente raíz y enrutado base
  styles.css          # Estilos globales
  proyectalia.css     # Estilos específicos de Proyectalia
  components/
    RichTextEditor.tsx   # Editor de texto enriquecido
    MissingViews.tsx     # Vistas pendientes de implementar
```

## Alcance del entregable

**Incluido:**
- Base frontend en React (componentes, enrutamiento y estilos base).
- Prototipo de interfaces principales de Proyectalia.
- Separación del frontend respecto al monolito Go existente.

**Excluido:**
- Backend y lógica de negocio en Go.
- Base de datos.
- Carrito de compra y pasarelas de pago.
- Administración de inventarios o usuarios backend.
- Separación definitiva del monolito (tarea de implementación posterior).

## Acta de Constitución

Los detalles formales del proyecto (objetivo, alcance, roles, compromisos y fechas) se encuentran en:

`Acta de Constitución de Proyecto - ProyectaliaClon.docx`

## Licencia

Uso académico — Materia de Programación 3, Licenciatura en Creatividad Digital.
