import { enlaceWhatsApp } from '../../config/tienda';

const SUGERENCIAS = ['aceite', 'pastillas', 'batería'];

export default function EmptyState({ onProbar, onLimpiar }) {
  const whatsapp = enlaceWhatsApp('Hola, no encuentro un repuesto en el catálogo. ¿Me ayudan?');

  return (
    <div className="kc-vacio">
      <div className="kc-vacio__disco" aria-hidden="true">
        <span className="kc-vacio__rueda" />
        <i className="bi bi-search" />
      </div>
      <h2 className="kc-vacio__titulo">Nada por aquí</h2>
      <p>No hay repuestos con esos filtros. Quita alguno, prueba otra palabra o escríbenos y te lo conseguimos.</p>
      <p className="kc-vacio__sugerencias">
        <span className="k-mono">Prueba con:</span>
        {SUGERENCIAS.map((s) => (
          <button key={s} type="button" className="kc-chip" onClick={() => onProbar(s)}>
            {s}
          </button>
        ))}
      </p>
      <div className="kc-vacio__acciones">
        <button type="button" className="kc-btn kc-btn--rojo" onClick={onLimpiar}>
          Ver todo el catálogo
        </button>
        {whatsapp ? (
          <a href={whatsapp} target="_blank" rel="noreferrer" className="kc-btn kc-btn--borde">
            <i className="bi bi-whatsapp" aria-hidden="true" /> Pedir por WhatsApp
          </a>
        ) : (
          <button type="button" className="kc-btn kc-btn--borde" disabled title="Falta el número de WhatsApp en src/config/tienda.js">
            <i className="bi bi-whatsapp" aria-hidden="true" /> Pedir por WhatsApp
          </button>
        )}
      </div>
    </div>
  );
}
