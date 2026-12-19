import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import { nombreCategoria } from '../../data/productos';
import { formatearPrecio } from '../../utils/formato';
import { useDialogo } from '../useDialogo';
import { Etiqueta } from './ProductCard';

export default function QuickView({ producto, onCerrar }) {
  const caja = useRef(null);
  const { cantidadDe, agregar } = useCart();
  useDialogo(true, onCerrar, caja);
  const n = cantidadDe(producto.id);

  const datos = [
    ['Marca', producto.marca],
    ['Para motos', [...new Set(producto.marcaMoto)].join(', ')],
    ['Modelos', producto.modelo.join(', ')],
    ['Cilindraje', producto.cilindraje],
    ['Posición', producto.posicion],
  ].filter(([, v]) => v);

  return (
    <div className="kc-modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={caja} className="kc-modal" role="dialog" aria-modal="true" aria-labelledby="vista-rapida-titulo">
        <button type="button" className="k-capa__cerrar kc-modal__cerrar" onClick={onCerrar} aria-label="Cerrar vista rápida">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>

        <div className="kc-modal__foto">
          <img src={producto.imagen} alt={producto.nombre} />
          <Etiqueta producto={producto} />
        </div>

        <div className="kc-modal__info">
          <p className="k-mono">
            {nombreCategoria(producto.categoria)} · {producto.marca}
          </p>
          <h2 id="vista-rapida-titulo" className="kc-modal__titulo">
            {producto.nombre}
          </h2>
          <p className="kc-modal__texto">{producto.descripcion}</p>
          <dl className="kc-modal__tabla">
            {datos.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="kc-precio-grande kc-modal__precio">
            {producto.precioAntes > producto.precio && <s>{formatearPrecio(producto.precioAntes)}</s>}
            {formatearPrecio(producto.precio)}
          </p>
          <div className="kc-modal__acciones">
            <Link to={`/producto/${producto.id}`} className="kc-btn kc-btn--borde" onClick={onCerrar}>
              Ver ficha
            </Link>
            {producto.disponible === false ? (
              <button type="button" className="kc-btn kc-btn--borde" disabled>
                Agotado
              </button>
            ) : (
              <button type="button" className="kc-btn kc-btn--rojo" onClick={() => agregar(producto)} data-autofocus>
                <i className="bi bi-cart-plus" aria-hidden="true" /> {n > 0 ? `Agregar otro (${n})` : 'Agregar al carrito'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
