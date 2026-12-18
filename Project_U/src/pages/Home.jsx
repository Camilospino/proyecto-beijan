import { Link } from 'react-router-dom';
import { Col, Container, Row } from 'react-bootstrap';
import Carousel from '../contenido/Carousel';
import BuscadorRepuestos from '../components/BikeParts/BuscadorRepuestos';
import MotoCategory from './convenios';
import MapaTiendas from '../components/Location/Map';
import ProductCard from '../components/ProductCard';
import { CATEGORIAS, PRODUCTOS, PRODUCTOS_DESTACADOS } from '../data/productos';

const BENEFICIOS = [
  { icono: 'bi-truck', titulo: 'Envíos a todo el país', texto: 'Coordinamos el envío al confirmar tu pedido.' },
  { icono: 'bi-shield-check', titulo: 'Repuestos de marca', texto: 'Motul, Bosch, Brembo, Michelin y más.' },
  { icono: 'bi-chat-dots', titulo: 'Asesoría sin costo', texto: 'Te decimos qué pieza le sirve a tu moto.' },
];

const ICONOS_CATEGORIA = {
  motor: 'bi-gear-wide-connected',
  lubricantes: 'bi-droplet-half',
  frenos: 'bi-disc',
  filtros: 'bi-wind',
  electrico: 'bi-battery-charging',
  iluminacion: 'bi-lightbulb',
  llantas: 'bi-record-circle',
};

const Home = () => {
  const cuenta = (id) => PRODUCTOS.filter((p) => p.categoria === id).length;

  return (
    <>
      <Carousel />

      <section className="franja-beneficios">
        <Container>
          <Row className="g-3">
            {BENEFICIOS.map((b) => (
              <Col md={4} key={b.titulo} className="d-flex gap-3 align-items-center">
                <i className={`bi ${b.icono}`} aria-hidden="true" />
                <div>
                  <strong>{b.titulo}</strong>
                  <div className="small">{b.texto}</div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <BuscadorRepuestos />

      <section className="seccion">
        <Container>
          <header className="encabezado-seccion">
            <span className="sobretitulo">Compra por categoría</span>
            <h2>¿Qué necesita tu moto?</h2>
          </header>
          <div className="rejilla-categorias">
            {CATEGORIAS.map((c) => (
              <Link key={c.id} to={`/products?categoria=${c.id}`} className="tarjeta-categoria">
                <i className={`bi ${ICONOS_CATEGORIA[c.id] ?? 'bi-box'}`} aria-hidden="true" />
                <span>{c.nombre}</span>
                <small>
                  {cuenta(c.id)} {cuenta(c.id) === 1 ? 'producto' : 'productos'}
                </small>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="seccion seccion--gris">
        <Container>
          <header className="encabezado-seccion d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <span className="sobretitulo">Lo más pedido</span>
              <h2>Productos destacados</h2>
            </div>
            <Link to="/products" className="enlace-flecha">
              Ver todo el catálogo <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </header>
          <Row xs={1} sm={2} lg={4} className="g-4">
            {PRODUCTOS_DESTACADOS.map((p) => (
              <Col key={p.id}>
                <ProductCard producto={p} />
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <MotoCategory />
      <MapaTiendas />
    </>
  );
};

export default Home;
