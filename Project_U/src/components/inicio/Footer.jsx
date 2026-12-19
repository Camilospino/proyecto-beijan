import { Link } from 'react-router-dom';
import { CIUDAD, TIENDA, enlaceWhatsApp } from '../../config/tienda';

export default function Footer() {
  const whatsapp = enlaceWhatsApp('Hola, quiero preguntar por un repuesto.');

  return (
    <footer className="k-pie">
      <div className="k-wrap">
        <div className="k-pie__fila">
          <div className="k-pie__marca">
            <p className="k-titulo k-pie__nombre">
              Beijian <span className="k-rojo">Parts</span>
            </p>
            <p>Repuestos para motos, buscados por modelo exacto. {CIUDAD}, Colombia.</p>
          </div>

          <nav aria-label="Tienda">
            <h3 className="k-mono">Tienda</h3>
            <ul>
              <li><Link to="/products">Catálogo</Link></li>
              <li><a href="#categorias">Categorías</a></li>
              <li><a href="#productos">Destacados</a></li>
              <li><Link to="/nosotros">Nosotros</Link></li>
            </ul>
          </nav>

          <nav aria-label="Ayuda">
            <h3 className="k-mono">Ayuda</h3>
            <ul>
              <li><Link to="/envios">Envíos y devoluciones</Link></li>
              <li><Link to="/terminos">Garantías y términos</Link></li>
              <li><Link to="/privacidad">Privacidad</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className="k-mono">Contacto</h3>
            <ul>
              {whatsapp && (
                <li><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></li>
              )}
              <li>{TIENDA.telefono}</li>
              <li>{TIENDA.correo}</li>
              <li><a href="#talleres">Talleres aliados</a></li>
            </ul>
          </div>
        </div>

        <div className="k-pie__legal">
          <span>© {new Date().getFullYear()} {TIENDA.nombre}</span>
          <span>
            <Link to="/terminos">Términos</Link> · <Link to="/privacidad">Privacidad</Link> ·{' '}
            <Link to="/envios">Envíos</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
