import { useId } from 'react';
import { formatearPrecio } from '../../utils/formato';
import { FILTROS, ORDENES } from './filtros';

// Cantidad de resultados, filtros activos como chips, orden y vista.
export default function ResultsBar({ total, estado, quitarFiltro, ponerValor, limpiar, onFiltrosMovil, cuantosActivos }) {
  const { texto, activos, max, soloOfertas, orden, vista } = estado;
  const idOrden = useId();

  const chips = [
    texto.trim() && { clave: 'q', texto: `“${texto.trim()}”`, quitar: () => ponerValor('q', null) },
    ...FILTROS.flatMap(({ campo, etiqueta }) =>
      activos[campo].map((v) => ({
        clave: `${campo}-${v}`,
        texto: etiqueta ? etiqueta(v) : v,
        quitar: () => quitarFiltro(campo, v),
      }))
    ),
    max && { clave: 'max', texto: `Hasta ${formatearPrecio(max)}`, quitar: () => ponerValor('max', null) },
    soloOfertas && { clave: 'oferta', texto: 'Solo ofertas', quitar: () => ponerValor('oferta', null) },
  ].filter(Boolean);

  return (
    <div className="kc-barra">
      <div className="kc-barra__izq">
        <p className="k-mono kc-barra__total" role="status">
          {total} {total === 1 ? 'repuesto' : 'repuestos'}
        </p>
        <button type="button" className="kc-btn kc-btn--borde kc-solo-movil" onClick={onFiltrosMovil}>
          <i className="bi bi-sliders" aria-hidden="true" /> Filtros ({cuantosActivos})
        </button>
        {chips.map((c) => (
          <button key={c.clave} type="button" className="kc-chip-activo" onClick={c.quitar} aria-label={`Quitar filtro ${c.texto}`}>
            {c.texto} <span aria-hidden="true">×</span>
          </button>
        ))}
        {chips.length > 0 && (
          <button type="button" className="kc-limpiar" onClick={limpiar}>
            Limpiar todo
          </button>
        )}
      </div>

      <div className="kc-barra__der">
        <label htmlFor={idOrden} className="kc-oculto">
          Ordenar
        </label>
        <select id={idOrden} className="kc-select kc-select--chico" value={orden} onChange={(e) => ponerValor('orden', e.target.value === 'relevancia' ? null : e.target.value)}>
          {Object.entries(ORDENES).map(([clave, o]) => (
            <option key={clave} value={clave}>
              {o.texto}
            </option>
          ))}
        </select>
        <div className="kc-vista" role="group" aria-label="Vista">
          <button
            type="button"
            className={vista === 'cuadricula' ? 'is-activa' : ''}
            aria-pressed={vista === 'cuadricula'}
            aria-label="Ver en cuadrícula"
            onClick={() => ponerValor('vista', null)}
          >
            <i className="bi bi-grid-3x3-gap" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={vista === 'lista' ? 'is-activa' : ''}
            aria-pressed={vista === 'lista'}
            aria-label="Ver en lista"
            onClick={() => ponerValor('vista', 'lista')}
          >
            <i className="bi bi-list-ul" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
