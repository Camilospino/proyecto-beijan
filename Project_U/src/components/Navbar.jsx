import { useState } from 'react';
import { Navbar, Nav, Container, NavDropdown, Form, Button, Offcanvas, Badge, Tab, Tabs } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { CATEGORIAS } from '../data/productos';
import { TIENDA } from '../config/tienda';
import CartPanel from './CartPanel';

// El inicio de sesión todavía es de demostración: no hay servidor de usuarios.
const CustomNavbar = () => {
  const [consulta, setConsulta] = useState('');
  const [mostrarCuenta, setMostrarCuenta] = useState(false);
  const [sesionIniciada, setSesionIniciada] = useState(false);
  const [pestana, setPestana] = useState('login');
  const { totalUnidades, abrir } = useCart();
  const navigate = useNavigate();

  const buscar = (e) => {
    e.preventDefault();
    if (consulta.trim()) navigate(`/search?q=${encodeURIComponent(consulta.trim())}`);
  };

  const entrar = (e) => {
    e.preventDefault();
    setSesionIniciada(true);
    setMostrarCuenta(false);
  };

  const cerrarCuenta = () => setMostrarCuenta(false);

  return (
    <>
      <Navbar expand="lg" variant="dark" sticky="top" className="barra-principal">
        <Container>
          <Navbar.Brand as={Link} to="/" className="marca">
            <img src="/image/beijian2.0.png" alt="" width="52" height="35" />
            <span>
              <span className="marca__rojo">Beijian</span> Parts
            </span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="menu-principal" />
          <Navbar.Collapse id="menu-principal">
            <Nav className="me-auto">
              <Nav.Link as={NavLink} to="/" end>
                Inicio
              </Nav.Link>
              <Nav.Link as={NavLink} to="/products" end>
                Productos
              </Nav.Link>
              <NavDropdown title="Categorías" id="menu-categorias">
                {CATEGORIAS.map((c) => (
                  <NavDropdown.Item key={c.id} as={Link} to={`/products?categoria=${c.id}`}>
                    {c.nombre}
                  </NavDropdown.Item>
                ))}
                <NavDropdown.Divider />
                <NavDropdown.Item as={Link} to="/products">
                  Ver todo
                </NavDropdown.Item>
              </NavDropdown>
              <Nav.Link as={NavLink} to="/nosotros">
                Nosotros
              </Nav.Link>
            </Nav>

            <Form className="buscador-barra my-2 my-lg-0 me-lg-3" onSubmit={buscar} role="search">
              <i className="bi bi-search" aria-hidden="true" />
              <Form.Control
                type="search"
                placeholder="Buscar repuesto, marca o moto…"
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                aria-label="Buscar productos"
              />
            </Form>

            <div className="d-flex gap-2">
              <Button
                variant="outline-light"
                onClick={() => setMostrarCuenta(true)}
                aria-label={sesionIniciada ? 'Mi cuenta' : 'Iniciar sesión o registrarse'}
              >
                <i className="bi bi-person" aria-hidden="true" />
              </Button>
              <Button variant="outline-light" onClick={abrir} className="position-relative" aria-label="Abrir carrito">
                <i className="bi bi-cart3" aria-hidden="true" />
                {totalUnidades > 0 && (
                  <Badge pill className="contador-carrito position-absolute top-0 start-100 translate-middle">
                    {totalUnidades}
                  </Badge>
                )}
              </Button>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <CartPanel />

      <Offcanvas show={mostrarCuenta} onHide={cerrarCuenta} placement="end">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>{sesionIniciada ? 'Mi cuenta' : `Entra a ${TIENDA.nombre}`}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {sesionIniciada ? (
            <>
              <div className="list-group mb-4">
                <Link to="/perfil" className="list-group-item list-group-item-action" onClick={cerrarCuenta}>
                  Mi perfil
                </Link>
                <Link to="/pedidos" className="list-group-item list-group-item-action" onClick={cerrarCuenta}>
                  Mis pedidos
                </Link>
                <Link to="/favoritos" className="list-group-item list-group-item-action" onClick={cerrarCuenta}>
                  Lista de deseos
                </Link>
                <Link to="/direcciones" className="list-group-item list-group-item-action" onClick={cerrarCuenta}>
                  Direcciones
                </Link>
              </div>
              <Button variant="outline-danger" className="w-100" onClick={() => setSesionIniciada(false)}>
                Cerrar sesión
              </Button>
            </>
          ) : (
            <Tabs activeKey={pestana} onSelect={(k) => setPestana(k)} className="mb-4">
              <Tab eventKey="login" title="Iniciar sesión">
                <Form onSubmit={entrar}>
                  <Form.Group className="mb-3" controlId="loginCorreo">
                    <Form.Label>Correo electrónico</Form.Label>
                    <Form.Control type="email" autoComplete="email" required />
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="loginClave">
                    <Form.Label>Contraseña</Form.Label>
                    <Form.Control type="password" autoComplete="current-password" required />
                  </Form.Group>
                  <Button type="submit" className="btn-primario w-100">
                    Iniciar sesión
                  </Button>
                </Form>
              </Tab>
              <Tab eventKey="register" title="Registrarse">
                <Form onSubmit={entrar}>
                  <Form.Group className="mb-3" controlId="registroNombre">
                    <Form.Label>Nombre completo</Form.Label>
                    <Form.Control type="text" autoComplete="name" required />
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="registroCorreo">
                    <Form.Label>Correo electrónico</Form.Label>
                    <Form.Control type="email" autoComplete="email" required />
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="registroClave">
                    <Form.Label>Contraseña</Form.Label>
                    <Form.Control type="password" autoComplete="new-password" required />
                  </Form.Group>
                  <Form.Check
                    className="mb-3"
                    id="registroTerminos"
                    label="Acepto los términos y condiciones"
                    required
                  />
                  <Button type="submit" className="btn-primario w-100">
                    Crear cuenta
                  </Button>
                </Form>
              </Tab>
            </Tabs>
          )}
          <p className="small text-body-secondary mt-4 mb-0">
            Las cuentas todavía son de demostración: no se guardan datos.
          </p>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default CustomNavbar;
