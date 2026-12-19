import { useState } from 'react';
import { TIENDA } from '../config/tienda';
import '../styles/aviso.css';

const CLAVE = 'beijian-aviso-cerrado';

// Franja de arriba con el aviso que se escribe en el panel (Datos de la tienda).
// Si el cliente la cierra, no vuelve a salir en esta visita, salvo que el
// texto cambie.
export default function AvisoTienda() {
  const aviso = TIENDA.aviso;
  const [cerrado, setCerrado] = useState(() => sessionStorage.getItem(CLAVE) === aviso?.texto);

  if (!aviso?.visible || !aviso.texto || cerrado) return null;

  return (
    <div className="aviso-tienda" role="region" aria-label="Aviso de la tienda">
      <p>
        <i className="bi bi-megaphone" aria-hidden="true" /> {aviso.texto}
      </p>
      <button
        type="button"
        onClick={() => {
          sessionStorage.setItem(CLAVE, aviso.texto);
          setCerrado(true);
        }}
        aria-label="Cerrar aviso"
      >
        <i className="bi bi-x-lg" aria-hidden="true" />
      </button>
    </div>
  );
}
