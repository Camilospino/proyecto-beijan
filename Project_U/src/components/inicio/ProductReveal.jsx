import { Link } from 'react-router-dom';
import PixelRevealCard from './PixelRevealCard';
import { IDS_REVELADO } from '../../data/inicio';
import { buscarProducto } from '../../data/productos';

const PRODUCTOS = IDS_REVELADO.map(buscarProducto).filter(Boolean);

export default function ProductReveal() {
  return (
    <section id="productos" className="k-wrap k-seccion k-aparece">
      <header className="k-cabecera">
        <h2 className="k-titulo k-titulo--seccion">
          Pasa el mouse
          <span className="k-rojo">y se revela.</span>
        </h2>
        <p className="k-cabecera__texto">
          Cada producto aparece entre píxeles que se disuelven. Funciona también con el teclado.{' '}
          <Link to="/products" className="k-enlace">
            Ver todo el catálogo →
          </Link>
        </p>
      </header>
      <div className="k-rejilla-revelar">
        {PRODUCTOS.map((p, i) => (
          <PixelRevealCard key={p.id} producto={p} numero={i + 1} />
        ))}
      </div>
    </section>
  );
}
