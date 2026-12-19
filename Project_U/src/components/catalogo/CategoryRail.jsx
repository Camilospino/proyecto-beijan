import IconoCategoria from '../inicio/IconoCategoria';
import { CATEGORIAS, PRODUCTOS } from '../../data/productos';
import { cuantosCon } from './filtros';

export default function CategoryRail({ activas, onElegir }) {
  const todos = activas.length === 0;

  return (
    <nav className="kc-rail" aria-label="Categorías">
      <ul>
        <li>
          <button type="button" className={`kc-pildora ${todos ? 'is-activa' : ''}`} aria-pressed={todos} onClick={() => onElegir(null)}>
            <i className="bi bi-grid" aria-hidden="true" /> Todos
            <span className="kc-pildora__n">{PRODUCTOS.length}</span>
          </button>
        </li>
        {CATEGORIAS.map((c) => {
          const activa = activas.includes(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                className={`kc-pildora ${activa ? 'is-activa' : ''}`}
                aria-pressed={activa}
                onClick={() => onElegir(c.id)}
              >
                <IconoCategoria id={c.id} tamano={20} grosor={4.5} /> {c.nombre}
                <span className="kc-pildora__n">{cuantosCon('categoria', c.id)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
