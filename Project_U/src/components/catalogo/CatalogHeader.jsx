import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import MegaMenu from './MegaMenu';

// Encabezado K del catálogo: menú, buscador con atajo "/", cuenta y carrito.
// En /products filtra en vivo (texto + onBuscar + onCategoria). En otras páginas
// (la ficha de producto) se usa sin esas props: buscar o elegir una categoría
// lleva al catálogo.
export default function CatalogHeader({ texto, onBuscar, onCategoria }) {
  const { totalUnidades, abrir } = useCart();
  const navegar = useNavigate();
  const [textoLocal, setTextoLocal] = useState('');
  const enVivo = typeof onBuscar === 'function';
  const valor = enVivo ? texto : textoLocal;
  const elegirCategoria = onCategoria ?? ((id) => navegar(`/products?categoria=${id}`));
  const [menu, setMenu] = useState(false);
  const [buscarMovil, setBuscarMovil] = useState(false);
  const campo = useRef(null);
  const zonaMenu = useRef(null);

  // "/" pone el foco en el buscador, salvo que ya se esté escribiendo en algo.
  useEffect(() => {
    const tecla = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      e.preventDefault();
      setBuscarMovil(true);
      campo.current?.focus();
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, []);

  // El menú de categorías se cierra con Escape o con un clic afuera.
  useEffect(() => {
    if (!menu) return undefined;
    const tecla = (e) => e.key === 'Escape' && setMenu(false);
    const clic = (e) => !zonaMenu.current?.contains(e.target) && setMenu(false);
    document.addEventListener('keydown', tecla);
    document.addEventListener('mousedown', clic);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.removeEventListener('mousedown', clic);
    };
  }, [menu]);

  return (
    <header className="kc-header" ref={zonaMenu}>
      <div className="k-wrap kc-header__fila">
        <Link to="/" className="k-logo" aria-label="Beijian Parts, inicio">
          <img src="/image/beijian2.0.png" alt="" width="50" height="30" />
          <span>Beijian Parts</span>
        </Link>

        <nav className="kc-nav" aria-label="Principal">
          <Link to="/">Inicio</Link>
          <Link to="/products" aria-current="page" className="is-activo">
            Catálogo
          </Link>
          <button
            type="button"
            className={`kc-nav__menu ${menu ? 'is-abierto' : ''}`}
            aria-expanded={menu}
            aria-controls="kc-megamenu"
            onClick={() => setMenu((m) => !m)}
          >
            Categorías <i className="bi bi-chevron-down" aria-hidden="true" />
          </button>
          <Link to="/nosotros">Nosotros</Link>
        </nav>

        <form
          className={`kc-buscador ${buscarMovil ? 'is-visible' : ''}`}
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            campo.current?.blur();
            if (!enVivo && textoLocal.trim()) navegar(`/products?q=${encodeURIComponent(textoLocal.trim())}`);
          }}
        >
          <i className="bi bi-search" aria-hidden="true" />
          <input
            ref={campo}
            type="search"
            value={valor}
            onChange={(e) => (enVivo ? onBuscar(e.target.value) : setTextoLocal(e.target.value))}
            placeholder="Buscar repuesto, marca o moto…"
            aria-label="Buscar en el catálogo"
            aria-keyshortcuts="/"
          />
          <kbd aria-hidden="true">/</kbd>
        </form>

        <div className="kc-header__acciones">
          <button
            type="button"
            className="k-icono kc-solo-movil"
            onClick={() => {
              setBuscarMovil((v) => !v);
              setTimeout(() => campo.current?.focus(), 0);
            }}
            aria-label="Buscar"
            aria-expanded={buscarMovil}
          >
            <i className="bi bi-search" aria-hidden="true" />
          </button>
          <Link to="/perfil" className="k-icono kc-sin-movil" aria-label="Mi cuenta">
            <i className="bi bi-person" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="kc-carrito"
            onClick={abrir}
            aria-label={`Abrir carrito (${totalUnidades} ${totalUnidades === 1 ? 'producto' : 'productos'})`}
          >
            <i className="bi bi-cart3" aria-hidden="true" />
            <span className="kc-sin-movil">Carrito</span>
            {/* key: cada cambio vuelve a montar la burbuja y repite el "bump". */}
            <span key={totalUnidades} className="kc-carrito__burbuja">
              {totalUnidades}
            </span>
          </button>
        </div>
      </div>

      {menu && (
        <MegaMenu
          onElegir={(id) => {
            elegirCategoria(id);
            setMenu(false);
          }}
          onCerrar={() => setMenu(false)}
        />
      )}
    </header>
  );
}
