import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { formatearPrecio } from '../utils/formato';
import { nombreCategoria } from '../data/productos';

const TEXTO_ETIQUETA = { nuevo: 'Nuevo', oferta: 'Oferta' };

export default function ProductCard({ producto }) {
  const { agregar } = useCart();
  const enlace = `/producto/${producto.id}`;

  return (
    <article className="tarjeta-producto h-100">
      <Link to={enlace} className="tarjeta-producto__foto" aria-label={`Ver ${producto.nombre}`}>
        <img src={producto.imagen} alt={producto.nombre} loading="lazy" />
        {producto.etiqueta && (
          <span className={`etiqueta etiqueta--${producto.etiqueta}`}>{TEXTO_ETIQUETA[producto.etiqueta]}</span>
        )}
      </Link>
      <div className="tarjeta-producto__cuerpo">
        <span className="tarjeta-producto__categoria">{nombreCategoria(producto.categoria)}</span>
        <h3 className="tarjeta-producto__nombre">
          <Link to={enlace}>{producto.nombre}</Link>
        </h3>
        <p className="tarjeta-producto__motos">{producto.marcaMoto.join(' · ')}</p>
        <div className="tarjeta-producto__pie">
          <div>
            {producto.precioAntes && <s className="precio-antes">{formatearPrecio(producto.precioAntes)}</s>}
            <span className="precio">{formatearPrecio(producto.precio)}</span>
          </div>
          <button
            type="button"
            className="btn btn-primario btn-sm"
            onClick={() => agregar(producto)}
            disabled={producto.disponible === false}
            aria-label={producto.disponible === false ? `${producto.nombre} está agotado` : `Agregar ${producto.nombre} al carrito`}
          >
            {producto.disponible === false ? (
              'Agotado'
            ) : (
              <>
                <i className="bi bi-cart-plus" aria-hidden="true" /> Agregar
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
