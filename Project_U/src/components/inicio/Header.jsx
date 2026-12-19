import { Link } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import MiMotoPildora from '../MiMotoPildora';

export default function Header() {
  const { totalUnidades, abrir } = useCart();

  return (
    <header className="k-header">
      <div className="k-wrap k-header__fila">
        <Link to="/" className="k-logo" aria-label="Beijian Parts, inicio">
          <img src="/image/beijian2.0.png" alt="" width="50" height="30" />
          <span>Beijian Parts</span>
        </Link>

        <nav className="k-nav" aria-label="Principal">
          <Link to="/products">Catálogo</Link>
          <a href="#marcas">Marcas</a>
          <a href="#talleres">Talleres</a>
        </nav>

        <div className="k-header__acciones">
          <button
            type="button"
            className="k-icono"
            onClick={abrir}
            aria-label={`Abrir carrito (${totalUnidades} ${totalUnidades === 1 ? 'producto' : 'productos'})`}
          >
            <i className="bi bi-cart3" aria-hidden="true" />
            {totalUnidades > 0 && <span className="k-contador">{totalUnidades}</span>}
          </button>
          <MiMotoPildora
            sinMoto={
              <a href="#buscar" className="k-btn k-btn--azul k-btn--chico">
                Buscar mi moto
              </a>
            }
          />
        </div>
      </div>
    </header>
  );
}
