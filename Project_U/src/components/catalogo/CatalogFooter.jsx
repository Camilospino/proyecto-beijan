import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIAS } from '../../data/productos';
import { TIENDA, enlaceWhatsApp } from '../../config/tienda';

// Bloque rojo "¿No encuentras el repuesto?" y pie del catálogo.
export default function CatalogFooter() {
  const [correo, setCorreo] = useState('');
  const [suscrito, setSuscrito] = useState(false);
  const idCorreo = useId();
  const whatsapp = enlaceWhatsApp('Hola, busco un repuesto para mi moto: marca, modelo y año…');

  return (
    <>
      <section className="k-wrap kc-cierre">
        <div className="kc-cierre__caja">
          <span className="kc-cierre__disco" aria-hidden="true" />
          <h2 className="kc-cierre__titulo">¿No encuentras el repuesto de tu moto?</h2>
          <p>Escríbenos con la marca, el modelo y el año, y te lo buscamos.</p>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="k-btn k-btn--blanco">
              <i className="bi bi-whatsapp" aria-hidden="true" /> Escribir por WhatsApp
            </a>
          ) : (
            <span className="k-btn k-btn--blanco is-apagado" title="Falta el número de WhatsApp en src/config/tienda.js">
              <i className="bi bi-whatsapp" aria-hidden="true" /> WhatsApp (pronto)
            </span>
          )}
        </div>
      </section>

      <footer className="k-pie">
        <div className="k-wrap">
          <div className="k-pie__fila">
            <div className="k-pie__marca">
              <Link to="/" className="k-logo">
                <img src="/image/beijian2.0.png" alt="" width="50" height="30" />
                <span>Beijian Parts</span>
              </Link>
              <p>{TIENDA.eslogan}.</p>
            </div>

            <nav aria-label="Categorías">
              <h3 className="k-mono">Categorías</h3>
              <ul>
                {CATEGORIAS.map((c) => (
                  <li key={c.id}>
                    <Link to={`/products?categoria=${c.id}`}>{c.nombre}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h3 className="k-mono">Contacto</h3>
              <ul>
                <li>{TIENDA.direccion}</li>
                <li>{TIENDA.correo}</li>
                <li>{TIENDA.telefono}</li>
                {TIENDA.horario.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="k-mono">Ofertas al correo</h3>
              {suscrito ? (
                <p className="kc-ok" role="status">
                  <i className="bi bi-check-circle" aria-hidden="true" /> Listo, te avisaremos de las ofertas.
                </p>
              ) : (
                // Todavía no envía correos: solo confirma en pantalla.
                <form
                  className="kc-boletin"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!correo.trim()) return;
                    setSuscrito(true);
                    setCorreo('');
                  }}
                >
                  <label htmlFor={idCorreo} className="kc-oculto">
                    Tu correo
                  </label>
                  <input
                    id={idCorreo}
                    type="email"
                    required
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="Tu correo"
                    autoComplete="email"
                  />
                  <button type="submit" className="kc-btn kc-btn--rojo">
                    Suscribirme
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="k-pie__legal">
            <span>
              © {new Date().getFullYear()} {TIENDA.nombre}. Todos los derechos reservados.
            </span>
            <span>
              <Link to="/terminos">Términos y condiciones</Link> · <Link to="/privacidad">Privacidad</Link> ·{' '}
              <Link to="/envios">Envíos y devoluciones</Link>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
