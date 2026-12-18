import { Link } from 'react-router-dom';
import Carousel from 'react-bootstrap/Carousel';

const DIAPOSITIVAS = [
  {
    imagen: 'https://images.pexels.com/photos/3806255/pexels-photo-3806255.jpeg?auto=compress&w=1600',
    alt: 'Moto estacionada en la calle',
    titulo: 'Repuestos para tu moto, sin vueltas',
    texto: 'Busca por la marca y el modelo de tu moto, y pide por WhatsApp.',
    boton: { texto: 'Ver productos', a: '/products' },
  },
  {
    imagen: 'https://images.pexels.com/photos/29996025/pexels-photo-29996025.jpeg?auto=compress&w=1600',
    alt: 'Motocicleta clásica en un taller',
    titulo: 'Frenos que responden',
    texto: 'Pastillas Brembo para frenar seguro en la ciudad y en carretera.',
    boton: { texto: 'Ver frenos', a: '/products?categoria=frenos' },
  },
  {
    imagen: 'https://images.pexels.com/photos/18330106/pexels-photo-18330106.jpeg?auto=compress&w=1600',
    alt: 'Motocicletas en un garaje',
    titulo: 'Cambio de aceite a tiempo',
    texto: 'Motul y Mobil para cuidar el motor en el uso diario.',
    boton: { texto: 'Ver lubricantes', a: '/products?categoria=lubricantes' },
  },
];

const HeroCarousel = () => (
  <Carousel className="portada" fade interval={6000}>
    {DIAPOSITIVAS.map((d, i) => (
      <Carousel.Item key={d.titulo}>
        <img className="portada__foto" src={d.imagen} alt={d.alt} fetchpriority={i === 0 ? 'high' : 'auto'} />
        <div className="portada__texto">
          <div className="container">
            <span className="sobretitulo sobretitulo--claro">Beijian Parts</span>
            {i === 0 ? <h1>{d.titulo}</h1> : <h2 className="h1">{d.titulo}</h2>}
            <p>{d.texto}</p>
            <Link to={d.boton.a} className="btn btn-primario btn-lg">
              {d.boton.texto}
            </Link>
          </div>
        </div>
      </Carousel.Item>
    ))}
  </Carousel>
);

export default HeroCarousel;
