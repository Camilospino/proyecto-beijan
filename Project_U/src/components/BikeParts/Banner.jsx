import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, InputGroup } from 'react-bootstrap';
// Asegúrate de importar Bootstrap CSS en tu archivo principal
// import 'bootstrap/dist/css/bootstrap.min.css';

export default function MotorcyclePartsFooterBanner() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-dark text-white pt-4 pb-3 mt-5">
      {/* Banner principal con CTA */}
      <Container className="mb-4">
        <Card className="bg-danger text-white border-0">
          <Card.Body>
            <Row className="align-items-center">
              <Col md={8} className="mb-3 mb-md-0">
                <h3 className="fs-4 fw-bold mb-2">¿Buscas el repuesto perfecto para tu moto?</h3>
                <p className="mb-3">Tenemos miles de piezas disponibles de las mejores marcas. ¡Encuentra exactamente lo que necesitas!</p>
                <div className="d-flex flex-wrap gap-2">
                  <Button variant="light" className="text-danger fw-bold">
                    Ver Catálogo Completo
                  </Button>
                  <Button variant="dark" className="d-flex align-items-center">
                    <svg className="me-2" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                    </svg>
                    Contactar Soporte
                  </Button>
                </div>
              </Col>
              <Col md={4} className="text-center">
                <img
                  src="./image/beijian2.0.png"
                  alt="Repuestos de motocicletas"
                  className="img-fluid"
                  style={{ maxHeight: '160px' }}
                />
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </Container>

      {/* Sección informativa */}
      <Container>
        <Row className="gy-4">
          {/* Columna 1: Información de la empresa */}
          <Col md={6} lg={3}>
            <h4 className="fs-5 fw-bold mb-3">MotoRepuestos</h4>
            <p className="text-secondary mb-3">Tu tienda especializada en repuestos de calidad para todo tipo de motocicletas.</p>
            <div className="d-flex gap-3">
              <a href="#" className="text-secondary hover-text-white">
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"></path>
                </svg>
              </a>
              <a href="#" className="text-secondary hover-text-white">
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd"></path>
                </svg>
              </a>
              <a href="#" className="text-secondary hover-text-white">
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z" clipRule="evenodd"></path>
                </svg>
              </a>
            </div>
          </Col>

          {/* Columna 2: Enlaces rápidos */}
          <Col md={6} lg={3}>
            <h4 className="fs-5 fw-bold mb-3">Enlaces Rápidos</h4>
            <ul className="list-unstyled">
              <li className="mb-2"><a href="#" className="text-secondary text-decoration-none">Catálogo</a></li>
              <li className="mb-2"><a href="#" className="text-secondary text-decoration-none">Marcas</a></li>
              <li className="mb-2"><a href="#" className="text-secondary text-decoration-none">Ofertas</a></li>
              <li className="mb-2"><a href="#" className="text-secondary text-decoration-none">Guías de compra</a></li>
              <li className="mb-2"><a href="#" className="text-secondary text-decoration-none">Blog</a></li>
            </ul>
          </Col>

          {/* Columna 3: Información de contacto */}
          <Col md={6} lg={3}>
            <h4 className="fs-5 fw-bold mb-3">Contacto</h4>
            <ul className="list-unstyled">
              <li className="d-flex mb-2">
                <svg className="me-2 mt-1" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
                <span className="text-secondary">Av. Motociclistas 123, Ciudad</span>
              </li>
              <li className="d-flex mb-2">
                <svg className="me-2 mt-1" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
                <span className="text-secondary">info@motorepuestos.com</span>
              </li>
              <li className="d-flex mb-2">
                <svg className="me-2 mt-1" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                </svg>
                <span className="text-secondary">+1 (555) 123-4567</span>
              </li>
              <li className="d-flex mb-2">
                <svg className="me-2 mt-1" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <span className="text-secondary">Lun-Vie: 9am-6pm<br />Sáb: 10am-3pm</span>
              </li>
            </ul>
          </Col>

          {/* Columna 4: Newsletter */}
          <Col md={6} lg={3}>
            <h4 className="fs-5 fw-bold mb-3">Newsletter</h4>
            <p className="text-secondary mb-3">Suscríbete para recibir noticias y ofertas especiales.</p>

            {subscribed ? (
              <div className="alert alert-success p-2 mb-3" role="alert">
                ¡Gracias por suscribirte!
              </div>
            ) : (
              <Form onSubmit={handleSubmit} className="mb-3">
                <InputGroup>
                  <Form.Control
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Tu email"
                    className="bg-dark border-secondary text-white"
                    required
                  />
                  <Button variant="danger" type="submit">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                    </svg>
                  </Button>
                </InputGroup>
              </Form>
            )}

            <div className="d-flex align-items-center mb-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="me-2 text-secondary">
                <path d="M18 3H6C3.79 3 2 4.79 2 7V17C2 19.21 3.79 21 6 21H18C20.21 21 22 19.21 22 17V7C22 4.79 20.21 3 18 3ZM19 17C19 17.55 18.55 18 18 18H6C5.45 18 5 17.55 5 17V7C5 6.45 5.45 6 6 6H18C18.55 6 19 6.45 19 7V17Z" />
                <path d="M15 10.5C15 12.43 13.43 14 11.5 14C9.57 14 8 12.43 8 10.5C8 8.57 9.57 7 11.5 7C13.43 7 15 8.57 15 10.5Z" />
                <path d="M6 18H18V17C18 15.34 14.67 14.5 12 14.5C9.33 14.5 6 15.34 6 17V18Z" />
              </svg>
              <span className="text-secondary small">Crea una cuenta para beneficios exclusivos</span>
            </div>

            <div className="d-flex align-items-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="me-2 text-secondary">
                <path d="M16 6V4C16 2.89 15.11 2 14 2H10C8.89 2 8 2.89 8 4V6H4C2.89 6 2 6.89 2 8V19C2 20.11 2.89 21 4 21H20C21.11 21 22 20.11 22 19V8C22 6.89 21.11 6 20 6H16ZM10 4H14V6H10V4ZM20 19H4V8H20V19Z" />
                <path d="M13 10H11V12H9V14H11V16H13V14H15V12H13V10Z" />
              </svg>
              <span className="text-secondary small">Descuentos para talleres mecánicos</span>
            </div>
          </Col>
        </Row>

        {/* Barra inferior con copyright */}
        <Row className="mt-4 pt-3 border-top border-secondary">
          <Col md={6} className="text-center text-md-start mb-2 mb-md-0">
            <p className="text-secondary small">© 2025 Moto Beijian. Todos los derechos reservados.</p>
          </Col>
          <Col md={6} className="text-center text-md-end">
            <a href="#" className="text-secondary text-decoration-none small me-3">Términos y Condiciones</a>
            <a href="#" className="text-secondary text-decoration-none small me-3">Privacidad</a>
            <a href="#" className="text-secondary text-decoration-none small">Envíos</a>
          </Col>
        </Row>
      </Container>
    </footer>
  );
}