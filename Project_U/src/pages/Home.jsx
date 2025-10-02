import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Carousel from '../contenido/Carousel';
import BuscadorRepuestos from '../components/BikeParts/BuscadorRepuestos';
import MotorcyclePartsFooterBanner from '../components/BikeParts/Banner';
import MotoCategory from './convenios';
import 'leaflet/dist/leaflet.css';
import MapaTiempoReal from '../components/Location/Map';
import { Modal, Button } from 'react-bootstrap';
import './style.css'

const Home = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleShow = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  const featuredProducts = [
    { id: 1, name: 'Engine Oil', price: 25.99, featured: true, image: './Oil_image/Motul.jpg', description: 'High-quality motor oil for enhanced performance.' },
    { id: 2, name: 'Brake Pads', price: 45.0, featured: true, image: './brake/brake_pad.jpg', description: 'Durable brake pads for improved stopping power.' },
    { id: 3, name: 'Air Filter', price: 15.75, featured: true, image: './filter/Air_KN.jpg', description: 'Premium air filter for better airflow and engine health.' },
    { id: 4, name: 'Battery', price: 120.0, featured: true, image: './batery/Bosh.webp', description: 'Reliable battery for long-lasting performance.' },
    { id: 5, name: 'Lights', price: 25.0, featured: true, image: './lights/led_lights.webp', description: 'Bright LED lights for better visibility.' },
    { id: 6, name: 'Tires', price: 35.0, featured: true, image: './tire/tire.webp', description: 'All-season tires for enhanced grip and safety.' },
    { id: 7, name: 'Battery', price: 35.0, featured: true, image: './batery/Varta.jpg', description: 'Economical battery with solid performance.' },
    { id: 8, name: 'Engine Oil', price: 35.0, featured: true, image: './Oil_image/Mobil_Super.webp', description: 'Synthetic motor oil for advanced engine protection.' },
  ];

  return (
    <>
      <Carousel />
      <BuscadorRepuestos />
      <div className="container py-5">
        <h1 className="mb-4">Producto destacados</h1>
        <p className="lead">Featured Products</p>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
          {featuredProducts.map(product => (
            <div key={product.id} className="col">
              <div className="card h-100">
                <img
                  src={product.image}
                  className="card-img-top"
                  alt={product.name}
                  onClick={() => handleShow(product)}
                  style={{ cursor: 'pointer' }}
                />
                <div className="card-body">
                  <h5 className="card-title">{product.name}</h5>
                  <p className="card-text">${product.price.toFixed(2)}</p>
                  <button className="btn btn-sm btn-outline-danger">Add to Cart</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-5">
          <Link to="/products" className="btn btn-danger btn-lg">Shop All Products</Link>
        </div>
      </div>

      <MotoCategory />
      <MapaTiempoReal />
      <MotorcyclePartsFooterBanner />

      {/* Modal */}
      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{selectedProduct?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <img
            src={selectedProduct?.image}
            alt={selectedProduct?.name}
            className="img-fluid mb-3"
          />
          <p><strong>Price:</strong> ${selectedProduct?.price.toFixed(2)}</p>
          <p>{selectedProduct?.description}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Close</Button>
          <Button variant="danger">Add to Cart</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};


