import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Col, Container, Row } from 'react-bootstrap';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/useCart';
import { PRODUCTOS, buscarProducto, nombreCategoria } from '../data/productos';
import { formatearPrecio } from '../utils/formato';
import { enlaceWhatsApp } from '../config/tienda';
import NoEncontrada from './NoEncontrada';

export default function ProductDetail() {
  const { id } = useParams();
  const producto = buscarProducto(id);
  const { agregar } = useCart();
  const [cantidad, setCantidad] = useState(1);

  if (!producto) return <NoEncontrada />;

  const relacionados = PRODUCTOS.filter((p) => p.categoria === producto.categoria && p.id !== producto.id).slice(0, 3);
  const consulta = enlaceWhatsApp(`Hola, ¿le sirve el ${producto.nombre} a mi moto? Tengo una `);
  const ficha = [
    ['Motos', producto.marcaMoto.join(', ')],
    ['Modelos', producto.modelo.join(', ')],
    ['Cilindraje', producto.cilindraje],
    ['Marca', producto.marca],
    ['Posición', producto.posicion],
    ['Categoría', nombreCategoria(producto.categoria)],
  ];

  return (
    <Container className="py-5">
      <nav aria-label="Ruta" className="mb-4">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <Link to="/">Inicio</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to={`/products?categoria=${producto.categoria}`}>{nombreCategoria(producto.categoria)}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {producto.nombre}
          </li>
        </ol>
      </nav>

      <Row className="g-5">
        <Col md={6}>
          <div className="detalle-foto">
            <img src={producto.imagen} alt={producto.nombre} />
          </div>
        </Col>
        <Col md={6}>
          <span className="sobretitulo">{producto.marca}</span>
          <h1 className="mb-3">{producto.nombre}</h1>
          <div className="mb-3">
            {producto.precioAntes && <s className="precio-antes me-2">{formatearPrecio(producto.precioAntes)}</s>}
            <span className="precio precio--grande">{formatearPrecio(producto.precio)}</span>
          </div>
          <p className="lead">{producto.descripcion}</p>

          <div className="d-flex flex-wrap gap-3 align-items-center my-4">
            <div className="selector-cantidad selector-cantidad--grande">
              <button type="button" onClick={() => setCantidad(Math.max(1, cantidad - 1))} aria-label="Menos">
                −
              </button>
              <span aria-live="polite">{cantidad}</span>
              <button type="button" onClick={() => setCantidad(cantidad + 1)} aria-label="Más">
                +
              </button>
            </div>
            <button type="button" className="btn btn-primario btn-lg flex-grow-1" onClick={() => agregar(producto, cantidad)}>
              <i className="bi bi-cart-plus me-2" aria-hidden="true" />
              Agregar al carrito · {formatearPrecio(producto.precio * cantidad)}
            </button>
          </div>
          {consulta && (
            <a href={consulta} target="_blank" rel="noreferrer" className="enlace-whatsapp">
              <i className="bi bi-whatsapp me-1" aria-hidden="true" /> ¿No sabes si le sirve a tu moto? Pregúntanos
            </a>
          )}

          <h2 className="h6 text-uppercase mt-5 mb-3">Ficha técnica</h2>
          <dl className="ficha">
            {ficha.map(([clave, valor]) => (
              <div key={clave}>
                <dt>{clave}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </Col>
      </Row>

      {relacionados.length > 0 && (
        <section className="mt-5 pt-4">
          <h2 className="h4 mb-4">De la misma categoría</h2>
          <Row xs={1} sm={2} lg={3} className="g-4">
            {relacionados.map((p) => (
              <Col key={p.id}>
                <ProductCard producto={p} />
              </Col>
            ))}
          </Row>
        </section>
      )}
    </Container>
  );
}
