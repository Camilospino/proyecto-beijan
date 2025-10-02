import React, { useState } from 'react';
import { Navbar, Nav, Container, NavDropdown, Form, Button, Offcanvas, Badge, Tab, Tabs } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaTrash, FaExpand, FaCompress, FaUser, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import './C-N-style/Navbar.css';

const CustomNavbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAuthFullscreen, setIsAuthFullscreen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeAuthTab, setActiveAuthTab] = useState('login');
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([
    { id: 1, name: 'Filtro de aceite', price: 25.99, quantity: 1 },
    { id: 2, name: 'Pastillas de freno', price: 45.5, quantity: 2 },
    { id: 3, name: 'Llantas', price: 35.5, quantity: 2 }
  ]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleCloseCart = () => setShowCart(false);
  const handleShowCart = () => setShowCart(true);
  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);
  
  const handleCloseAuth = () => setShowAuth(false);
  const handleShowAuth = () => setShowAuth(true);
  const toggleAuthFullscreen = () => setIsAuthFullscreen(!isAuthFullscreen);

  const removeItem = (itemId) => {
    setCartItems(cartItems.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    setCartItems(cartItems.map(item =>
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    ));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoggedIn(true);
    handleCloseAuth();
    // Aquí añadirías lógica real de login
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setIsLoggedIn(true);
    handleCloseAuth();
    // Aquí añadirías lógica real de registro
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    // Add any additional logout logic here (clear tokens, etc.)
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      <Navbar expand="lg" bg="dark" variant="dark" sticky="top" className="shadow-sm">
        <Container fluid>
          <Navbar.Brand as={Link} to="/">
            <img src="/image/beijian2.0.png" alt="Logo" width="60" height="40" className="me-2" />
            <span className="text-danger fw-bold">Beijian </span>Parts
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="navbarScroll" />
          <Navbar.Collapse id="navbarScroll">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/">Inicio</Nav.Link>
              <Nav.Link as={Link} to="/Products">Productos</Nav.Link>
              <NavDropdown title="Categorías" id="navbarScrollingDropdown">
                <NavDropdown.Item as={Link} to="/category/engine">Motor</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/category/wheels">Ruedas</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/category/batteries">Baterías</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item as={Link} to="/category/others">Otros</NavDropdown.Item>
              </NavDropdown>
              <Nav.Link as={Link} to="/about">About</Nav.Link>
            </Nav>

            <Form className="d-flex me-2" onSubmit={handleSearch}>
              <Form.Control
                type="search"
                placeholder="Buscar productos..."
                className="me-2"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button variant="outline-success" type="submit">Buscar</Button>
            </Form>

            {/* User Account Button */}
            <Button 
              variant="outline-light" 
              onClick={handleShowAuth} 
              className="me-2"
              title={isLoggedIn ? "Mi cuenta" : "Iniciar sesión / Registrarse"}
            >
              <FaUser />
              {isLoggedIn && <span className="ms-2 d-none d-lg-inline">Mi cuenta</span>}
            </Button>

            {/* Shopping Cart Button */}
            <Button variant="outline-light" onClick={handleShowCart} className="position-relative">
              <FaShoppingCart />
              {totalItems > 0 && (
                <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
                  {totalItems}
                </Badge>
              )}
            </Button>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Offcanvas show={showCart} onHide={handleCloseCart} placement="end" backdrop className={isFullscreen ? "w-100 h-100" : ""}>
        <Offcanvas.Header closeButton className="bg-dark text-white">
          <Offcanvas.Title className="w-100 d-flex justify-content-between align-items-center">
            <span><FaShoppingCart className="me-2" /> Carrito de Compras</span>
            <Button variant="outline-light" size="sm" onClick={toggleFullscreen} className="ms-2">
              {isFullscreen ? <FaCompress /> : <FaExpand />}
            </Button>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {cartItems.length === 0 ? (
            <div className="text-center my-5">
              <h5>Tu carrito está vacío</h5>
              <p>Agrega productos para empezar a comprar</p>
            </div>
          ) : (
            <>
              <div className="cart-items mb-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item border-bottom py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6>{item.name}</h6>
                        <div className="text-muted">${item.price.toFixed(2)}</div>
                      </div>
                      <div className="d-flex align-items-center">
                        <Button variant="outline-secondary" size="sm" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</Button>
                        <span className="px-3">{item.quantity}</span>
                        <Button variant="outline-secondary" size="sm" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</Button>
                        <Button variant="link" className="text-danger ms-3" onClick={() => removeItem(item.id)}><FaTrash /></Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary bg-light p-3 rounded">
                <div className="d-flex justify-content-between mb-2"><span>Subtotal:</span><span>${totalPrice.toFixed(2)}</span></div>
                <div className="d-flex justify-content-between mb-3"><span>Envío:</span><span>Calculado en el checkout</span></div>
                <hr />
                <div className="d-flex justify-content-between fw-bold mb-3"><span>Total:</span><span>${totalPrice.toFixed(2)}</span></div>
                <div className="d-grid gap-2">
                  <Button variant="success">Proceder al Checkout</Button>
                  <Button variant="outline-secondary" onClick={handleCloseCart}>Continuar Comprando</Button>
                </div>
              </div>
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      {/* Auth Offcanvas - Login/Register Form */}
      <Offcanvas show={showAuth} onHide={handleCloseAuth} placement="end" backdrop className={isAuthFullscreen ? "w-100 h-100" : ""}>
        <Offcanvas.Header closeButton className="bg-dark text-white">
          <Offcanvas.Title className="w-100 d-flex justify-content-between align-items-center">
            <span>
              {isLoggedIn ? <><FaUser className="me-2" /> Mi cuenta</> : <><FaSignInAlt className="me-2" /> Iniciar Sesión / Registrarse</>}
            </span>
            <Button variant="outline-light" size="sm" onClick={toggleAuthFullscreen} className="ms-2">
              {isAuthFullscreen ? <FaCompress /> : <FaExpand />}
            </Button>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {isLoggedIn ? (
            <div className="user-profile">
              <div className="text-center mb-4">
                <div className="user-avatar mb-3 bg-light rounded-circle d-flex align-items-center justify-content-center mx-auto" style={{ width: '80px', height: '80px' }}>
                  <FaUser size={40} className="text-secondary" />
                </div>
                <h4>Bienvenido, Usuario</h4>
                <p className="text-muted">usuario@ejemplo.com</p>
              </div>
              
              <div className="list-group mb-4">
                <Link to="/profile" className="list-group-item list-group-item-action">Mi Perfil</Link>
                <Link to="/orders" className="list-group-item list-group-item-action">Mis Pedidos</Link>
                <Link to="/wishlist" className="list-group-item list-group-item-action">Lista de Deseos</Link>
                <Link to="/addresses" className="list-group-item list-group-item-action">Direcciones</Link>
              </div>
              
              <div className="d-grid">
                <Button variant="outline-danger" onClick={handleLogout}>Cerrar Sesión</Button>
              </div>
            </div>
          ) : (
            <Tabs
              activeKey={activeAuthTab}
              onSelect={(k) => setActiveAuthTab(k)}
              className="mb-4"
            >
              <Tab eventKey="login" title="Iniciar Sesión">
                <Form onSubmit={handleLogin}>
                  <Form.Group className="mb-3" controlId="loginEmail">
                    <Form.Label>Correo Electrónico</Form.Label>
                    <Form.Control type="email" placeholder="Ingresa tu correo" required />
                  </Form.Group>
                  
                  <Form.Group className="mb-3" controlId="loginPassword">
                    <Form.Label>Contraseña</Form.Label>
                    <Form.Control type="password" placeholder="Ingresa tu contraseña" required />
                  </Form.Group>
                  
                  <Form.Group className="mb-3" controlId="rememberMe">
                    <Form.Check type="checkbox" label="Recordarme" />
                  </Form.Group>
                  
                  <div className="d-grid mb-3">
                    <Button variant="primary" type="submit">
                      Iniciar Sesión
                    </Button>
                  </div>
                  
                  <div className="text-center">
                    <a href="#" className="text-decoration-none">¿Olvidaste tu contraseña?</a>
                  </div>
                </Form>
              </Tab>
              
              <Tab eventKey="register" title="Registrarse">
                <Form onSubmit={handleRegister}>
                  <Form.Group className="mb-3" controlId="registerName">
                    <Form.Label>Nombre Completo</Form.Label>
                    <Form.Control type="text" placeholder="Ingresa tu nombre" required />
                  </Form.Group>
                  
                  <Form.Group className="mb-3" controlId="registerEmail">
                    <Form.Label>Correo Electrónico</Form.Label>
                    <Form.Control type="email" placeholder="Ingresa tu correo" required />
                  </Form.Group>
                  
                  <Form.Group className="mb-3" controlId="registerPassword">
                    <Form.Label>Contraseña</Form.Label>
                    <Form.Control type="password" placeholder="Crea una contraseña" required />
                  </Form.Group>
                  
                  <Form.Group className="mb-3" controlId="registerConfirmPassword">
                    <Form.Label>Confirmar Contraseña</Form.Label>
                    <Form.Control type="password" placeholder="Confirma tu contraseña" required />
                  </Form.Group>
                  
                  <Form.Group className="mb-3" controlId="termsConditions">
                    <Form.Check type="checkbox" label="Acepto los términos y condiciones" required />
                  </Form.Group>
                  
                  <div className="d-grid">
                    <Button variant="success" type="submit">
                      Crear Cuenta
                    </Button>
                  </div>
                </Form>
              </Tab>
            </Tabs>
          )}
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default CustomNavbar;