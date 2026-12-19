import { useState } from 'react';
import { Navbar, Nav, Container, NavDropdown, Form, Button, Badge } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { CATEGORIAS } from '../data/productos';

const CustomNavbar = () => {
  const [consulta, setConsulta] = useState('');
  const { totalUnidades, abrir } = useCart();
  const navigate = useNavigate();

  const buscar = (e) => {
    e.preventDefault();
    if (consulta.trim()) navigate(`/search?q=${encodeURIComponent(consulta.trim())}`);
  };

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

    </>
  );
};

export default CustomNavbar;
