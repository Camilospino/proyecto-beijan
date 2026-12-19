// Secciones cortas de la portada: marcas, cómo funciona, WhatsApp y el cierre.
import { MARCAS_MOTO } from '../../data/motos';
import { PASOS } from '../../data/inicio';
import { enlaceWhatsApp } from '../../config/tienda';

function FilaMarcas({ oculta = false }) {
  return (
    <ul className="k-marcas__fila" aria-hidden={oculta || undefined}>
      {MARCAS_MOTO.map((m) => (
        <li key={m}>
          {m}
          <span className="k-marcas__punto" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}

export function BrandMarquee() {
  return (
    <section id="marcas" className="k-marcas" aria-labelledby="marcas-titulo">
      <p id="marcas-titulo" className="k-mono k-wrap">
        Marcas con repuestos disponibles
      </p>
      <div className="k-marcas__franja">
        <div className="k-marcas__pista">
          <FilaMarcas />
          <FilaMarcas oculta />
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="k-wrap k-seccion k-aparece">
      <h2 className="k-titulo k-titulo--seccion">
        Tres pasos y
        <span className="k-rojo">tu moto sigue rodando.</span>
      </h2>
      <ol className="k-pasos">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="k-paso">
            <span className="k-paso__numero" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function WhatsAppCta() {
  const enlace = enlaceWhatsApp('Hola, no encuentro una pieza. Les mando la foto o la referencia.');

  return (
    <section className="k-wrap k-seccion k-aparece">
      <div className="k-cta">
        <h2 className="k-titulo k-titulo--seccion">
          ¿No encuentras
          <span>la pieza?</span>
        </h2>
        <p>Mándanos una foto de la pieza o la referencia y te decimos si la tenemos.</p>
        {enlace ? (
          <a href={enlace} target="_blank" rel="noreferrer" className="k-btn k-btn--blanco">
            <i className="bi bi-whatsapp" aria-hidden="true" /> Escribir por WhatsApp
          </a>
        ) : (
          <span
            className="k-btn k-btn--blanco is-apagado"
            title="Falta el número de WhatsApp en src/config/tienda.js"
          >
            <i className="bi bi-whatsapp" aria-hidden="true" /> WhatsApp (pronto)
          </span>
        )}
      </div>
    </section>
  );
}

export function BigBrake() {
  return (
    <section className="k-cierre" aria-hidden="true">
      <p className="k-mono">Baja un poco</p>
      <p className="k-cierre__texto">Frena mejor</p>
    </section>
  );
}
