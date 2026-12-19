import { enlaceWhatsApp } from '../config/tienda';

export default function WhatsAppButton({ k = false }) {
  const enlace = enlaceWhatsApp('Hola, quiero preguntar por un repuesto.');

  // Sin número configurado el botón no se publica. En desarrollo se muestra
  // apagado para recordar que falta el número en src/config/tienda.js.
  if (!enlace && !import.meta.env.DEV) return null;

  return (
    <a
      className={`boton-whatsapp ${k && enlace ? 'boton-whatsapp--k' : ''} ${enlace ? '' : 'boton-whatsapp--pendiente'}`}
      href={enlace ?? undefined}
      target="_blank"
      rel="noreferrer"
      aria-label="Escríbenos por WhatsApp"
      title={enlace ? 'Escríbenos por WhatsApp' : 'Falta el número de WhatsApp en src/config/tienda.js'}
    >
      <i className="bi bi-whatsapp" aria-hidden="true" />
    </a>
  );
}
