import { Link } from 'react-router-dom';
import IconoCategoria from '../inicio/IconoCategoria';
import { CATEGORIAS, PRODUCTOS } from '../../data/productos';
import { formatearPrecio } from '../../utils/formato';
import { cuantosCon, esOferta } from './filtros';

const OFERTA = PRODUCTOS.find((p) => p.etiqueta === 'oferta') ?? PRODUCTOS.find(esOferta);

export default function MegaMenu({ onElegir, onCerrar }) {
  return (
    <div id="kc-megamenu" className="kc-mega">
      <div className="k-wrap kc-mega__fila">
        <ul className="kc-mega__rejilla">
          {CATEGORIAS.map((c) => {
            const n = cuantosCon('categoria', c.id);
            return (
              <li key={c.id}>
                <button type="button" className="kc-mega__cat" onClick={() => onElegir(c.id)}>
                  <span className="kc-mega__icono">
                    <IconoCategoria id={c.id} tamano={24} grosor={4} />
                  </span>
                  <span>
                    <strong>{c.nombre}</strong>
                    <span className="k-mono">
                      {n} {n === 1 ? 'repuesto' : 'repuestos'}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          <li>
            <button type="button" className="kc-mega__cat" onClick={() => onElegir(null)}>
              <span className="kc-mega__icono">
                <i className="bi bi-grid" aria-hidden="true" />
              </span>
              <span>
                <strong>Ver todo</strong>
                <span className="k-mono">{PRODUCTOS.length} repuestos</span>
              </span>
            </button>
          </li>
        </ul>

        {OFERTA && (
          <Link to={`/producto/${OFERTA.id}`} className="kc-mega__oferta" onClick={onCerrar}>
            <span className="k-mono">Oferta de la semana</span>
            <strong>{OFERTA.nombre}</strong>
            <span className="kc-mega__precio">
              {formatearPrecio(OFERTA.precio)}
              {OFERTA.precioAntes && <s>{formatearPrecio(OFERTA.precioAntes)}</s>}
            </span>
            <span className="kc-mega__placa">
              <img src={OFERTA.imagen} alt="" />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
