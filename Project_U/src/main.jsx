import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/tema.css';
import './styles/inicio.css';
import './styles/capas.css';

import { cargarDatos } from './data/cargar';

// Primero los datos del servidor y después la página: así ningún archivo lee
// el catálogo antes de tiempo. El panel (/admin) trae sus propios datos.
const enPanel = /^\/admin(\/|$)/.test(window.location.pathname);

(enPanel ? Promise.resolve() : cargarDatos())
  .then(() => import('./App'))
  .then((modulo) => {
    const App = modulo.default;
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
