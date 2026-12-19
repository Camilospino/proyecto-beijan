import { Link } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import { nombreCategoria } from '../../data/productos';
import { formatearPrecio } from '../../utils/formato';

const COLUMNAS = 12;
const FILAS = 8;
const GRISES = ['#14151A', '#1A1B21', '#202128', '#272830'];

// Número "al azar" pero siempre igual para la misma celda: así el dibujo no
// cambia en cada render.
const hash = (n) => {
  let x = Math.imul(n + 1, 0x27d4eb2d) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

const colorCelda = (n) => {
  const r = hash(n * 3);
  if (r < 0.05) return '#E63329'; // el rojo sale poco
  if (r < 0.14) return '#2E1414';
  return GRISES[Math.floor(hash(n * 3 + 1) * GRISES.length)];
};

const celdasDe = (tarjeta) =>
  Array.from({ length: COLUMNAS * FILAS }, (_, i) => {
    const n = tarjeta * 1000 + i;
    return { color: colorCelda(n), retraso: `${(hash(n * 3 + 2) * 0.5).toFixed(2)}s` };
  });

export default function PixelRevealCard({ producto, numero }) {
  const { agregar } = useCart();
  const celdas = celdasDe(numero);

  return (
    <article className="k-revelar">
      <Link to={`/producto/${producto.id}`} className="k-revelar__imagen">
        <img src={producto.imagen} alt={producto.nombre} loading="lazy" />
        <span className="k-revelar__pixeles" aria-hidden="true">
          {celdas.map((c, i) => (
            <span key={i} style={{ background: c.color, transitionDelay: c.retraso }} />
          ))}
        </span>
      </Link>
      <div className="k-revelar__info">
        <p className="k-mono">
          {String(numero).padStart(2, '0')} / {nombreCategoria(producto.categoria)}
        </p>
        <h3 className="k-revelar__nombre">
          <Link to={`/producto/${producto.id}`}>{producto.nombre}</Link>
        </h3>
        <div className="k-revelar__pie">
          <span className="k-revelar__precio">
            {formatearPrecio(producto.precio)}
            {producto.precioAntes && <s>{formatearPrecio(producto.precioAntes)}</s>}
          </span>
          <button
            type="button"
            className="k-btn k-btn--borde k-btn--chico"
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
