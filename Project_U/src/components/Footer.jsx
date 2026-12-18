import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import { CATEGORIAS } from '../data/productos';
import { TIENDA, enlaceWhatsApp } from '../config/tienda';

const REDES = [
  { clave: 'facebook', icono: 'bi-facebook', nombre: 'Facebook' },
  { clave: 'instagram', icono: 'bi-instagram', nombre: 'Instagram' },
  { clave: 'youtube', icono: 'bi-youtube', nombre: 'YouTube' },
];

export default function Footer() {
  const [correo, setCorreo] = useState('');
  const [suscrito, setSuscrito] = useState(false);
  const whatsapp = enlaceWhatsApp('Hola, necesito ayuda para encontrar un repuesto.');
  const redes = REDES.filter((r) => TIENDA.redes[r.clave]);

  // El boletín todavía no envía correos: solo confirma en pantalla.
  const suscribir = (e) => {
    e.preventDefault();
    if (!correo.trim()) return;
    setSuscrito(true);
    setCorreo('');
  };

  return (
    <footer className="pie">
      <Container>
        <div className="pie__llamado">
          <div>
            <h2 className="h3 mb-2">¿No encuentras el repuesto de tu moto?</h2>
            <p className="mb-0">Escríbenos con la marca, el modelo y el año, y te lo buscamos.</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/products" className="btn btn-light fw-semibold">
              Ver catálogo
            </Link>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-dark">
                <i className="bi bi-whatsapp me-2" aria-hidden="true" />
                Escribir por WhatsApp
              </a>
            )}
          </div>
        </div>

        <Row className="gy-4 pt-5">
          <Col md={6} lg={3}>
            <Link to="/" className="marca marca--pie">
              <img src="/image/beijian2.0.png" alt="" width="52" height="35" />
              <span>
                <span className="marca__rojo">Beijian</span> Parts
              </span>
            </Link>
            <p className="mt-3">{TIENDA.eslogan}.</p>
            {redes.length > 0 && (
              <div className="d-flex gap-3 fs-5">
                {redes.map((r) => (
                  <a key={r.clave} href={TIENDA.redes[r.clave]} target="_blank" rel="noreferrer" aria-label={r.nombre}>
                    <i className={`bi ${r.icono}`} aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </Col>

          <Col md={6} lg={3}>
            <h3 className="pie__titulo">Categorías</h3>
            <ul className="list-unstyled">
              {CATEGORIAS.map((c) => (
                <li key={c.id} className="mb-2">
                  <Link to={`/products?categoria=${c.id}`}>{c.nombre}</Link>
                </li>
              ))}
            </ul>
          </Col>

          <Col md={6} lg={3}>
            <h3 className="pie__titulo">Contacto</h3>
            <ul className="list-unstyled pie__contacto">
              <li>
                <i className="bi bi-geo-alt" aria-hidden="true" />
                {TIENDA.direccion}
              </li>
              <li>
                <i className="bi bi-envelope" aria-hidden="true" />
                {TIENDA.correo}
              </li>
              <li>
                <i className="bi bi-telephone" aria-hidden="true" />
                {TIENDA.telefono}
              </li>
              <li>
                <i className="bi bi-clock" aria-hidden="true" />
                <span>
                  {TIENDA.horario.map((h) => (
                    <span key={h} className="d-block">
                      {h}
                    </span>
                  ))}
                </span>
              </li>
            </ul>
          </Col>

          <Col md={6} lg={3}>
            <h3 className="pie__titulo">Ofertas al correo</h3>
            <p>Suscríbete para recibir descuentos y novedades.</p>
            {suscrito ? (
              <p className="pie__ok" role="status">
                <i className="bi bi-check-circle me-2" aria-hidden="true" />
                ¡Listo! Te avisaremos de las ofertas.
              </p>
            ) : (
              <Form onSubmit={suscribir}>
                <InputGroup>
                  <Form.Control
                    type="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="Tu correo"
                    aria-label="Tu correo"
                    required
                  />
                  <Button type="submit" className="btn-primario" aria-label="Suscribirme">
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Button>
                </InputGroup>
              </Form>
            )}
          </Col>
        </Row>

        <div className="pie__legal">
          <span>
            © {new Date().getFullYear()} {TIENDA.nombre}. Todos los derechos reservados.
          </span>
          <span className="d-flex gap-3">
            <Link to="/terminos">Términos y condiciones</Link>
            <Link to="/privacidad">Privacidad</Link>
            <Link to="/envios">Envíos</Link>
          </span>
        </div>
      </Container>
    </footer>
  );
}
