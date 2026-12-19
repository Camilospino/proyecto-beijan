import { Link } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import { nombreCategoria } from '../../data/productos';
import { formatearPrecio } from '../../utils/formato';
import { descuento } from './filtros';
import LeSirve from '../LeSirve';

export function Etiqueta({ producto }) {
  if (producto.disponible === false) return <span className="kc-etiqueta kc-etiqueta--agotado">Agotado</span>;
  if (producto.etiqueta === 'oferta' || descuento(producto) > 0) {
    const d = descuento(producto);
    return <span className="kc-etiqueta kc-etiqueta--oferta">{d > 0 ? `−${d}% oferta` : 'Oferta'}</span>;
  }
  if (producto.etiqueta === 'nuevo') return <span className="kc-etiqueta">Nuevo</span>;
  return null;
}

// Botón "+ Agregar" que pasa a ser un contador "− N +" cuando ya está en el carrito.
export function BotonCarrito({ producto }) {
  const { cantidadDe, agregar, restar, cambiarCantidad } = useCart();
  const n = cantidadDe(producto.id);

  if (producto.disponible === false) {
    return (
      <button type="button" className="kc-btn kc-btn--borde" disabled>
        Agotado
      </button>
    );
  }
  if (n === 0) {
    return (
      <button type="button" className="kc-btn kc-btn--rojo" onClick={() => agregar(producto)} aria-label={`Agregar ${producto.nombre} al carrito`}>
        + Agregar
      </button>
    );
  }
  return (
    <div className="k-contador-cant">
      <button type="button" onClick={() => restar(producto.id)} aria-label={`Quitar una unidad de ${producto.nombre}`}>
        −
      </button>
      <span aria-live="polite" aria-label={`${n} en el carrito`}>
        {n}
      </span>
      <button type="button" onClick={() => cambiarCantidad(producto.id, n + 1)} aria-label={`Agregar una unidad de ${producto.nombre}`}>
        +
      </button>
    </div>
  );
}

export default function ProductCard({ producto, indice, onVistaRapida }) {
  const motos = [...new Set(producto.marcaMoto)].join(' · ');

  return (
    <article className="kc-tarjeta" style={{ '--i': indice }}>
      <div className="kc-tarjeta__foto">
        <button
          type="button"
          className="kc-tarjeta__placa"
          onClick={() => onVistaRapida(producto)}
          aria-label={`Vista rápida de ${producto.nombre}`}
        >
          <img src={producto.imagen} alt="" loading="lazy" />
        </button>
        <Etiqueta producto={producto} />
        <button type="button" className="kc-tarjeta__rapida" onClick={() => onVistaRapida(producto)} tabIndex={-1} aria-hidden="true">
          <i className="bi bi-eye" aria-hidden="true" /> Vista rápida
        </button>
      </div>

      <div className="kc-tarjeta__cuerpo">
        <p className="k-mono">
          {nombreCategoria(producto.categoria)} · {producto.marca}
        </p>
        <h3 className="kc-tarjeta__nombre">
          <Link to={`/producto/${producto.id}`}>{producto.nombre}</Link>
        </h3>
        <LeSirve
          producto={producto}
          className="kc-tarjeta__motos"
          sinMoto={
            motos && (
              <p className="kc-tarjeta__motos">
                <i className="bi bi-check-circle-fill" aria-hidden="true" /> Para {motos}
              </p>
            )
          }
        />
        <div className="kc-tarjeta__pie">
          <p className="kc-precio-grande">
            {producto.precioAntes > producto.precio && <s>{formatearPrecio(producto.precioAntes)}</s>}
            {formatearPrecio(producto.precio)}
          </p>
          <BotonCarrito producto={producto} />
        </div>
      </div>
    </article>
  );
}
