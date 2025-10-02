import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Modal, Button, Form, Accordion, Container, Row, Col, Card, Badge, InputGroup } from 'react-bootstrap';

const Products = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  //const [filters, setFilters] = useState({
  
  const [activeFilters, setActiveFilters] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Datos de productos
  const allProducts = [
    {
      id: 1,
      name: 'Engine Oil Motul',
      price: 25.99,
      image: './Oil_image/Motul.jpg',
      description: 'High-quality motor oil for enhanced performance.',
      marcaMoto: ['Yamaha', 'Honda'],
      productos: 'Lubricantes',
      modelo: ['FZ', 'CBR'],
      cilindraje: '150cc',
      transmision: 'Manual',
      marcaParte: 'Motul',
      marca: 'Motul',
      posicion: 'Motor',
      lado: 'N/A'
    },
    {
      id: 2,
      name: 'Brake Pads',
      price: 45.0,
      image: './brake/brake_pad.jpg',
      description: 'Durable brake pads for improved stopping power.',
      marcaMoto: ['Yamaha', 'Suzuki'],
      productos: 'Frenos',
      modelo: ['R15', 'Gixxer'],
      cilindraje: '150cc',
      transmision: 'Manual',
      marcaParte: 'Brembo',
      marca: 'Brembo',
      posicion: 'Delantero',
      lado: 'Ambos'
    },
    {
      id: 3,
      name: 'Air Filter K&N',
      price: 15.75,
      image: './filter/Air_KN.jpg',
      description: 'Premium air filter for better airflow and engine health.',
      marcaMoto: ['Bajaj', 'Kawasaki'],
      productos: 'Filtros',
      modelo: ['Pulsar', 'Ninja'],
      cilindraje: '200cc',
      transmision: 'Manual',
      marcaParte: 'K&N',
      marca: 'K&N',
      posicion: 'Admisión',
      lado: 'N/A'
    },
    {
      id: 4,
      name: 'Battery Bosch',
      price: 120.0,
      image: './batery/Bosh.webp',
      description: 'Reliable battery for long-lasting performance.',
      marcaMoto: ['BMW', 'Benelli'],
      productos: 'Eléctrico',
      modelo: ['G310R', 'TNT'],
      cilindraje: '300cc',
      transmision: 'Manual',
      marcaParte: 'Bosch',
      marca: 'Bosch',
      posicion: 'Motor',
      lado: 'N/A'
    },
    {
      id: 5,
      name: 'LED Lights',
      price: 25.0,
      image: './lights/led_lights.webp',
      description: 'Bright LED lights for better visibility.',
      marcaMoto: ['TVS', 'Hero'],
      productos: 'Iluminación',
      modelo: ['Apache', 'Xpulse'],
      cilindraje: '160cc',
      transmision: 'Manual',
      marcaParte: 'Philips',
      marca: 'Philips',
      posicion: 'Delantero',
      lado: 'Ambos'
    },
    {
      id: 6,
      name: 'All-Season Tires',
      price: 35.0,
      image: './tire/tire.webp',
      description: 'All-season tires for enhanced grip and safety.',
      marcaMoto: ['Yamaha', 'Honda', 'Suzuki'],
      productos: 'Neumáticos',
      modelo: ['FZ', 'CBR', 'Gixxer'],
      cilindraje: '150cc',
      transmision: 'Manual',
      marcaParte: 'Michelin',
      marca: 'Michelin',
      posicion: 'Todos',
      lado: 'Todos'
    },
    {
      id: 7,
      name: 'Battery Varta',
      price: 35.0,
      image: './batery/Varta.jpg',
      description: 'Economical battery with solid performance.',
      marcaMoto: ['AKT', 'Victory'],
      productos: 'Eléctrico',
      modelo: ['TT', 'Cali'],
      cilindraje: '125cc',
      transmision: 'Manual',
      marcaParte: 'Varta',
      marca: 'Varta',
      posicion: 'Motor',
      lado: 'N/A'
    },
    {
      id: 8,
      name: 'Engine Oil Mobil',
      price: 35.0,
      image: './Oil_image/Mobil_Super.webp',
      description: 'Synthetic motor oil for advanced engine protection.',
      marcaMoto: ['Kawasaki', 'BMW'],
      productos: 'Lubricantes',
      modelo: ['Ninja', 'F850GS'],
      cilindraje: '650cc',
      transmision: 'Manual',
      marcaParte: 'Mobil',
      marca: 'Mobil',
      posicion: 'Motor',
      lado: 'N/A'
    },
    {
      id: 9,
      name: 'Carburetor',
      price: 45.0,
      image: './carburador/Pulsar200.webp',
      description: '.',
      marcaMoto: ['Bajaj Puslar'],
      productos: 'Carburador',
      modelo: ['Pulsar 200'],
      cilindraje: '200cc',
      transmision: 'Manual',
      marcaParte: 'Artudatech',
      marca: 'Artudatech',
      posicion: 'Motor',
      lado: 'N/A'
    },
    {
      id: 10,
      name: 'Bujía ',
      price: 25.0,
      image: './Bujias/Bujia.webp',
      description: 'Bosch R6 brand central spark plug.',
      marcaMoto: ['Bajaj Puslar'],
      productos: 'Carburador',
      modelo: ['PulsarNS 200','RS 200'],
      cilindraje: '200cc',
      transmision: 'Manual',
      marcaParte: 'Bosch',
      marca: 'Bosch',
      posicion: 'Motor',
      lado: 'N/A'
    },
    {
      id: 11,
      name: 'Balineras cigueñal ',
      price: 25.0,
      image: './Balineras/balineras.webp',
      description: 'Kit balineras',
      marcaMoto: ['Akt'],
      productos: 'Carburador',
      modelo: ['TTr 200'],
      cilindraje: '200cc',
      transmision: 'Manual',
      marcaParte: 'Akt',
      marca: 'Akt',
      posicion: 'Motor',
      lado: 'N/A'
    },
  ];

  // Opciones de filtro disponibles según los productos
  const filterOptions = {
    marcaMoto: [...new Set(allProducts.flatMap(product => product.marcaMoto || []))].sort(),
    productos: [...new Set(allProducts.map(product => product.productos))].sort(),
    modelo: [...new Set(allProducts.flatMap(product => product.modelo || []))].sort(),
    cilindraje: [...new Set(allProducts.map(product => product.cilindraje))].sort(),
    transmision: [...new Set(allProducts.map(product => product.transmision))].sort(),
    marcaParte: [...new Set(allProducts.map(product => product.marcaParte))].sort(),
    marca: [...new Set(allProducts.map(product => product.marca))].sort(),
    posicion: [...new Set(allProducts.map(product => product.posicion))].sort(),
    lado: [...new Set(allProducts.map(product => product.lado))].sort(),
  };

  // Filtrar productos cuando cambian los filtros activos o el término de búsqueda
  useEffect(() => {
    let result = [...allProducts];
    
    // Aplicar filtros
    Object.entries(activeFilters).forEach(([category, values]) => {
      if (values.length > 0) {
        result = result.filter(product => {
          // Manejar arrays (como marcaMoto, modelo)
          if (Array.isArray(product[category])) {
            return product[category].some(value => values.includes(value));
          }
          // Manejar valores simples
          return values.includes(product[category]);
        });
      }
    });
    
    // Aplicar búsqueda por texto
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(product => 
        product.name.toLowerCase().includes(searchLower) || 
        product.description.toLowerCase().includes(searchLower) ||
        product.marca.toLowerCase().includes(searchLower)
      );
    }
    
    setFilteredProducts(result);
  }, [activeFilters, searchTerm]);

  // Inicializar productos filtrados
  useEffect(() => {
    setFilteredProducts(allProducts);
  }, []);

  const handleShow = (product) => {
    setSelectedProduct(product);
    setQuantity(1); // Resetear la cantidad cuando se abre un nuevo producto
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  const handleFilterChange = (category, value) => {
    setActiveFilters(prev => {
      const current = { ...prev };
      if (!current[category]) {
        current[category] = [];
      }
      
      if (current[category].includes(value)) {
        // Remover filtro si ya está seleccionado
        current[category] = current[category].filter(v => v !== value);
        if (current[category].length === 0) {
          delete current[category];
        }
      } else {
        // Agregar filtro
        current[category] = [...current[category], value];
      }
      
      return current;
    });
  };

  const clearFilters = () => {
    setActiveFilters({});
    setSearchTerm('');
  };

  // Funciones para manejar la cantidad del producto
  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const increaseQuantity = () => {
    setQuantity(quantity + 1);
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    }
  };

  const handleAddToCart = () => {
    // Aquí puedes implementar la lógica para agregar al carrito
    alert(`Agregado al carrito: ${quantity} unidad(es) de ${selectedProduct.name}`);
    handleClose();
  };

  // Traducción del nombre del filtro para visualización
  const filterNames = {
    marcaMoto: 'Marca de Moto',
    productos: 'Productos',
    modelo: 'Modelo',
    cilindraje: 'Cilindraje',
    transmision: 'Transmisión',
    marcaParte: 'Marca de la Parte',
    marca: 'Marca',
    posicion: 'Posición',
    lado: 'Lado',
  };

  return (
    <Container fluid className="py-4">
      {/* Encabezado y búsqueda */}
      <Row className="mb-4">
        <Col>
          <h1 className="mb-4">Productos para Motos</h1>
          <InputGroup className="mb-3">
            <Form.Control
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Buscar productos"
            />
            <Button variant="outline-secondary">
              <i className="bi bi-search"></i>
            </Button>
          </InputGroup>
        </Col>
      </Row>

      {/* Filtros aplicados */}
      {Object.keys(activeFilters).length > 0 && (
        <Row className="mb-3">
          <Col>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="fw-bold">Filtros activos:</span>
              {Object.entries(activeFilters).map(([category, values]) => (
                values.map(value => (
                  <Badge 
                    key={`${category}-${value}`} 
                    bg="primary" 
                    className="me-1 px-2 py-1"
                  >
                    {filterNames[category]}: {value}
                    <Button
                      variant="none"
                      className="btn-close btn-close-white ms-1 p-0"
                      style={{ fontSize: '0.5rem' }}
                      onClick={() => handleFilterChange(category, value)}
                      aria-label={`Remover filtro ${value}`}
                    />
                  </Badge>
                ))
              ))}
              <Button variant="outline-secondary" size="sm" onClick={clearFilters}>
                Limpiar todos
              </Button>
            </div>
          </Col>
        </Row>
      )}

      <Row>
        {/* Botón para mostrar/ocultar filtros en móvil */}
        <Col xs={12} className="d-md-none mb-3">
          <Button 
            variant="outline-primary" 
            className="w-100"
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Ocultar filtros' : 'Mostrar filtros'} 
            <i className={`bi bi-funnel ms-2 ${showFilters ? 'bi-funnel-fill' : ''}`}></i>
          </Button>
        </Col>

        {/* Filtros - Columna izquierda (con responsive toggle) */}
        <Col md={3} className={`mb-4 ${showFilters ? 'd-block' : 'd-none d-md-block'}`}>
          <Card className="shadow-sm">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Filtrar por</h5>
            </Card.Header>
            <Card.Body className="p-0">
              <Accordion defaultActiveKey="0" flush>
                {Object.entries(filterOptions).map(([category, options], idx) => (
                  <Accordion.Item eventKey={String(idx)} key={category}>
                    <Accordion.Header>{filterNames[category]}</Accordion.Header>
                    <Accordion.Body className="py-2">
                      <Form>
                        {options.map((option) => (
                          <Form.Check
                            key={`${category}-${option}`}
                            type="checkbox"
                            id={`${category}-${option}`}
                            label={option}
                            checked={activeFilters[category]?.includes(option) || false}
                            onChange={() => handleFilterChange(category, option)}
                            className="mb-1"
                          />
                        ))}
                      </Form>
                    </Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Card.Body>
          </Card>
        </Col>

        {/* Productos - Columna derecha */}
        <Col md={9}>
          {filteredProducts.length === 0 ? (
            <div className="alert alert-info">
              No se encontraron productos que coincidan con los criterios de búsqueda.
            </div>
          ) : (
            <Row xs={1} sm={2} lg={3} className="g-4">
              {filteredProducts.map((product) => (
                <Col key={product.id}>
                  <Card className="h-100 shadow-sm product-card">
                    <div className="position-relative">
                      <Card.Img
                        variant="top"
                        src={product.image}
                        alt={product.name}
                        onClick={() => handleShow(product)}
                        style={{ height: '240px', objectFit: 'contain', cursor: 'pointer', padding: '15px 10px 0' }}
                      />
                      {product.familia && (
                        <Badge 
                          bg="primary" 
                          className="position-absolute top-0 end-0 m-2"
                        >
                          {product.familia}
                        </Badge>
                      )}
                    </div>
                    <Card.Body className="d-flex flex-column">
                      <Card.Title as="h5" className="mb-3">{product.name}</Card.Title>
                      <Card.Text className="text-muted small mb-1">
                        {Array.isArray(product.marcaMoto) 
                          ? product.marcaMoto.join(', ') 
                          : product.marcaMoto}
                      </Card.Text>
                      <Card.Text className="small mb-3">
                        {product.description.substring(0, 60)}...
                      </Card.Text>
                      <div className="d-flex justify-content-between align-items-center mt-auto">
                        <span className="fs-5 fw-bold text-danger">
                          ${product.price.toFixed(2)}
                        </span>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleShow(product)}
                        >
                          <i className="bi bi-cart-plus me-1"></i> Agregar
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Col>
      </Row>

      {/* Modal de Detalles */}
      <Modal 
        show={showModal} 
        onHide={handleClose} 
        size="lg"
        centered
        fullscreen="sm-down"
      >
        <Modal.Header closeButton>
          <Modal.Title>{selectedProduct?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col sm={12} md={6} className="mb-3 mb-md-0">
              <img
                src={selectedProduct?.image}
                alt={selectedProduct?.name}
                className="img-fluid rounded"
                style={{ width: '100%', objectFit: 'contain', maxHeight: '400px', padding: '10px' }}
              />
            </Col>
            <Col sm={12} md={6}>
              <h5 className="fw-bold">Descripción</h5>
              <p>{selectedProduct?.description}</p>
              
              <h5 className="fw-bold mt-3">Detalles</h5>
              <div className="table-responsive">
                <table className="table table-sm">
                  <tbody>
                    {selectedProduct && (
                      <>
                        <tr>
                          <td className="fw-semibold">Motos:</td>
                          <td>{Array.isArray(selectedProduct.marcaMoto) 
                            ? selectedProduct.marcaMoto.join(', ') 
                            : selectedProduct.marcaMoto}</td>
                        </tr>
                        <tr>
                          <td className="fw-semibold">Modelos:</td>
                          <td>{Array.isArray(selectedProduct.modelo) 
                            ? selectedProduct.modelo.join(', ') 
                            : selectedProduct.modelo}</td>
                        </tr>
                        <tr>
                          <td className="fw-semibold">Cilindraje:</td>
                          <td>{selectedProduct.cilindraje}</td>
                        </tr>
                        <tr>
                          <td className="fw-semibold">Marca:</td>
                          <td>{selectedProduct.marca}</td>
                        </tr>
                        <tr>
                          <td className="fw-semibold">Categoría:</td>
                          <td>{selectedProduct.productos}</td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-4">
                <div className="d-flex align-items-center">
                  <h4 className="text-danger fw-bold mb-0">
                    ${selectedProduct?.price.toFixed(2)}
                  </h4>
                  <div className="ms-auto">
                    <InputGroup style={{ width: '140px' }}>
                      <Button 
                        variant="outline-secondary" 
                        onClick={decreaseQuantity}
                        aria-label="Disminuir cantidad"
                      >
                        -
                      </Button>
                      <Form.Control 
                        type="number" 
                        className="text-center" 
                        value={quantity}
                        onChange={handleQuantityChange}
                        min="1"
                        aria-label="Cantidad"
                      />
                      <Button 
                        variant="outline-secondary" 
                        onClick={increaseQuantity}
                        aria-label="Aumentar cantidad"
                      >
                        +
                      </Button>
                    </InputGroup>
                  </div>
                </div>
                <div className="mt-2 text-end">
                  <span className="text-muted">
                    Total: <strong>${(selectedProduct?.price * quantity).toFixed(2)}</strong>
                  </span>
                </div>
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cerrar
          </Button>
          <Button variant="danger" onClick={handleAddToCart} className="d-flex align-items-center">
            <i className="bi bi-cart-plus me-1"></i> 
            Agregar al carrito 
            <Badge bg="light" text="dark" className="ms-2">{quantity}</Badge>
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Estilos CSS personalizados */}
      <style jsx>{`
        .product-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          min-height: 420px;
        }
        
        .product-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
        }
        
        .product-card .card-title {
          height: 48px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .product-card .card-img-top {
          background-color: #f8f9fa;
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }
        
        @media (max-width: 767.98px) {
          .product-card {
            margin-bottom: 1rem;
          }
        }
      `}</style>
    </Container>
  );
};

export default Products;