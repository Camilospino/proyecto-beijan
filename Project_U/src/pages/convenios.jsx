import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { PUNTOS } from '../config/tienda';

const MARCAS = [
  { nombre: 'Yamaha', logo: '/imageConvenio/Yamaha_Logo.jpg' },
  { nombre: 'Suzuki', logo: '/imageConvenio/suzuki.jpg.png' },
  { nombre: 'Bajaj', logo: '/imageConvenio/Bajaj-logo.jpg' },
  { nombre: 'AKT', logo: '/imageConvenio/AKT.jpg' },
  { nombre: 'Hero', logo: '/imageConvenio/HERO.webp' },
];

const MotoCategory = () => {
  const talleres = PUNTOS.filter((p) => p.tipo === 'taller');

  return (
    <section className="seccion">
      <Container>
        <header className="encabezado-seccion text-center">
          <span className="sobretitulo">Marcas</span>
          <h2>Repuestos para las motos que más ruedan en Colombia</h2>
        </header>
        <ul className="fila-marcas">
          {MARCAS.map((m) => (
            <li key={m.nombre}>
              <Link to={`/products?marcaMoto=${encodeURIComponent(m.nombre)}`} title={`Repuestos para ${m.nombre}`}>
                <img src={m.logo} alt={m.nombre} loading="lazy" />
              </Link>
            </li>
          ))}
        </ul>

        <header className="encabezado-seccion text-center mt-5">
          <span className="sobretitulo">Talleres aliados</span>
          <h2>¿Necesitas quién te lo instale?</h2>
        </header>
        {talleres.length > 0 ? (
          <div className="rejilla-talleres">
            {talleres.map((t) => (
              <div key={t.nombre} className="tarjeta-taller">
                <i className="bi bi-wrench-adjustable" aria-hidden="true" />
                <strong>{t.nombre}</strong>
                <span>{t.ciudad}</span>
                <small>{t.direccion}</small>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-body-secondary">
            Pronto vas a ver aquí los talleres aliados. Mientras tanto, escríbenos y te recomendamos uno cerca de ti.
          </p>
        )}
      </Container>
    </section>
  );
};

export default MotoCategory;
