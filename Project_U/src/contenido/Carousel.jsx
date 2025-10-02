import React from 'react';
import Carousel from 'react-bootstrap/Carousel';
import 'bootstrap/dist/css/bootstrap.min.css';

const HeroCarousel = () => {
  return (
    <Carousel>
      <Carousel.Item>
        <img
          className="d-block w-100"
          src="https://images.pexels.com/photos/3806255/pexels-photo-3806255.jpeg"
          alt="Repuestos de auto y moto"
          style={{ height: '500px', objectFit: 'cover' }}
        />
        <Carousel.Caption>
          <h3>Bienvenido a Auto Parts</h3>
          <p>Calidad y rendimiento para tu vehículo</p>
        </Carousel.Caption>
      </Carousel.Item>

      <Carousel.Item>
        <img
          className="d-block w-100"
          src="https://images.pexels.com/photos/29996025/pexels-photo-29996025.jpeg"
          alt="Motocicleta clásica en taller"
          style={{ height: '500px', objectFit: 'cover' }}
        />
        <Carousel.Caption>
          <h3>Motocicleta Clásica en Taller</h3>
          <p>Ambiente retro con herramientas y suministros</p>
        </Carousel.Caption>
      </Carousel.Item>

      <Carousel.Item>
        <img
          className="d-block w-100"
          src="https://images.pexels.com/photos/18330106/pexels-photo-18330106.jpeg"
          alt="Motocicletas en garaje vintage"
          style={{ height: '500px', objectFit: 'cover' }}
        />
        <Carousel.Caption>
          <h3>Motocicletas en Garaje Vintage</h3>
          <p>Entorno lleno de piezas y equipos mecánicos</p>
        </Carousel.Caption>
      </Carousel.Item>
    </Carousel>
  );
};

export default HeroCarousel;
