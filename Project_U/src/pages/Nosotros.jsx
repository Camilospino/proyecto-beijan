import { Col, Container, Row } from 'react-bootstrap';
import { TIENDA } from '../config/tienda';

const VENTAJAS = [
  { icono: 'bi-patch-check', titulo: 'Repuestos de marca', texto: 'Trabajamos con marcas reconocidas como Motul, Bosch, Brembo y Michelin.' },
  { icono: 'bi-gear-wide-connected', titulo: 'Para tu moto exacta', texto: 'Te ayudamos a encontrar la pieza que le sirve a tu marca, modelo y cilindraje.' },
  { icono: 'bi-wrench-adjustable', titulo: 'Talleres aliados', texto: 'Si necesitas instalación, te recomendamos un taller de confianza.' },
];

export default function Nosotros() {
  return (
    <Container className="py-5">
      <header className="encabezado-seccion mb-5">
        <span className="sobretitulo">Nosotros</span>
        <h1>{TIENDA.nombre}</h1>
        <p className="lead col-lg-8">{TIENDA.eslogan}. Somos una tienda de repuestos para moto en Colombia.</p>
      </header>
      <Row className="g-4">
        {VENTAJAS.map((v) => (
          <Col md={4} key={v.titulo}>
            <div className="ventaja h-100">
              <i className={`bi ${v.icono}`} aria-hidden="true" />
              <h2 className="h5">{v.titulo}</h2>
              <p className="mb-0">{v.texto}</p>
            </div>
          </Col>
        ))}
      </Row>
    </Container>
  );
}
