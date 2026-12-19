// Ficha de producto con el diseño K: mismo encabezado y pie que el catálogo.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../styles/catalogo.css';
import { useCart } from '../context/useCart';
import { PRODUCTOS, buscarProducto, nombreCategoria } from '../data/productos';
import { formatearPrecio } from '../utils/formato';
import { enlaceWhatsApp } from '../config/tienda';
import CatalogHeader from '../components/catalogo/CatalogHeader';
import CatalogFooter from '../components/catalogo/CatalogFooter';
import ProductCard, { Etiqueta } from '../components/catalogo/ProductCard';
import LeSirve from '../components/LeSirve';
import QuickView from '../components/catalogo/QuickView';
import { descuento } from '../components/catalogo/filtros';
import NoEncontrada from './NoEncontrada';

// Primero los de la misma categoría; si son pocos, completa con los que
// sirven para alguna de las mismas motos.
function relacionadosDe(producto) {
  const otros = PRODUCTOS.filter((p) => p.id !== producto.id);
  const misma = otros.filter((p) => p.categoria === producto.categoria);
  const motos = otros.filter(
    (p) => p.categoria !== producto.categoria && p.marcaMoto.some((m) => producto.marcaMoto.includes(m)),
  );
  return [...misma, ...motos].slice(0, 3);
}

// key: al pasar de un producto a otro (relacionados, vista rápida) la ficha se
// vuelve a montar, así se reinician la cantidad, la vista rápida y la animación.
export default function ProductDetail() {
  const { id } = useParams();
  return <Ficha key={id} id={id} />;
}

function Ficha({ id }) {
  const producto = buscarProducto(id);
  const { agregar, cantidadDe } = useCart();
  const [cantidad, setCantidad] = useState(1);
  const [vistaRapida, setVistaRapida] = useState(null);

  // La ruta /producto/:id solo entra al diseño K si el producto existe
  // (ver App.jsx), así que aquí NoEncontrada sale con la barra de siempre.
  if (!producto) return <NoEncontrada />;

  const enCarrito = cantidadDe(producto.id);
  const d = descuento(producto);
  const motos = [...new Set(producto.marcaMoto)];
  const relacionados = relacionadosDe(producto);
  const consulta = enlaceWhatsApp(`Hola, ¿le sirve el ${producto.nombre} a mi moto? Tengo una `);
  const ficha = [
    ['Marca', producto.marca],
    ['Para motos', motos.join(', ')],
    ['Modelos', producto.modelo.join(', ')],
    ['Cilindraje', producto.cilindraje],
    ['Posición', producto.posicion],
    ['Categoría', nombreCategoria(producto.categoria)],
  ].filter(([, v]) => v);

  return (
    <div className="k kc">
      <CatalogHeader />

      <main className="k-wrap kc-pagina">
        <nav aria-label="Ruta" className="k-mono kc-ruta">
          <Link to="/">Inicio</Link> / <Link to="/products">Catálogo</Link> /{' '}
          <Link to={`/products?categoria=${producto.categoria}`}>{nombreCategoria(producto.categoria)}</Link> /{' '}
          <span className="k-rojo" aria-current="page">
            {producto.nombre}
          </span>
        </nav>

        <div className="kd">
          <div className="kd__foto">
            <img src={producto.imagen} alt={producto.nombre} />
            <Etiqueta producto={producto} />
            <span className="kd__codigo k-mono" aria-hidden="true">
              REF · {String(producto.id).padStart(4, '0')}
            </span>
          </div>

          <div className="kd__info">
            <p className="k-mono">
              {nombreCategoria(producto.categoria)} · {producto.marca}
            </p>
            <h1 className="kd__titulo">{producto.nombre}</h1>

            {motos.length > 0 && (
              <p className="kd__motos">
                <i className="bi bi-check-circle-fill" aria-hidden="true" /> Le sirve a {motos.join(' · ')}
                {producto.cilindraje && <span className="k-mono"> · {producto.cilindraje}</span>}
              </p>
            )}
            <LeSirve producto={producto} className="kd__mi-moto" />

            <p className="kd__texto">{producto.descripcion}</p>

            <div className="kd__compra">
              <p className="kc-precio-grande kd__precio">
                {producto.precioAntes > producto.precio && (
                  <s>
                    {formatearPrecio(producto.precioAntes)}
                    {d > 0 && <span className="kd__ahorro"> Ahorras {d}%</span>}
                  </s>
                )}
                {formatearPrecio(producto.precio)}
              </p>

              {producto.disponible === false ? (
                <p className="kd__agotado">
                  <i className="bi bi-x-circle" aria-hidden="true" /> Agotado por ahora. Escríbenos y te avisamos cuando llegue.
                </p>
              ) : (
                <div className="kd__acciones">
                  <div className="k-contador-cant kd__cantidad">
                    <button type="button" onClick={() => setCantidad(Math.max(1, cantidad - 1))} aria-label="Una unidad menos">
                      −
                    </button>
                    <span aria-live="polite" aria-label={`${cantidad} unidades`}>
                      {cantidad}
                    </span>
                    <button type="button" onClick={() => setCantidad(cantidad + 1)} aria-label="Una unidad más">
                      +
                    </button>
                  </div>
                  <button type="button" className="kc-btn kc-btn--rojo kd__agregar" onClick={() => agregar(producto, cantidad)}>
                    <i className="bi bi-cart-plus" aria-hidden="true" /> Agregar · {formatearPrecio(producto.precio * cantidad)}
                  </button>
                </div>
              )}

              {enCarrito > 0 && (
                <p className="kd__en-carrito">
                  <i className="bi bi-bag-check" aria-hidden="true" /> Ya tienes {enCarrito} en el carrito
                </p>
              )}
            </div>

            {consulta && (
              <a href={consulta} target="_blank" rel="noreferrer" className="kd__whatsapp">
                <i className="bi bi-whatsapp" aria-hidden="true" />
                <span>
                  <strong>¿No sabes si le sirve a tu moto?</strong>
                  Escríbenos la marca, el modelo y el año
                </span>
                <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </a>
            )}

            <h2 className="k-mono kd__subtitulo">Ficha técnica</h2>
            <dl className="kc-modal__tabla">
              {ficha.map(([clave, valor]) => (
                <div key={clave}>
                  <dt>{clave}</dt>
                  <dd>{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {relacionados.length > 0 && (
          <section className="kd__relacionados" aria-labelledby="kd-relacionados">
            <div className="kd__relacionados-cabeza">
              <h2 id="kd-relacionados" className="kd__h2">
                También <span className="k-rojo">te sirve</span>
              </h2>
              <Link to={`/products?categoria=${producto.categoria}`} className="k-enlace">
                Ver todo {nombreCategoria(producto.categoria).toLowerCase()} →
              </Link>
            </div>
            <div className="kc-grilla">
              {relacionados.map((p, i) => (
                <ProductCard key={p.id} producto={p} indice={i} onVistaRapida={setVistaRapida} />
              ))}
            </div>
          </section>
        )}
      </main>

      <CatalogFooter />

      {vistaRapida && <QuickView producto={vistaRapida} onCerrar={() => setVistaRapida(null)} />}
    </div>
  );
}
