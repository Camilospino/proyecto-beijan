import { compatibilidad, nombreMoto, useMiMoto } from '../data/miMoto';
import '../styles/mi-moto.css';

const TEXTOS = {
  si: (moto) => `Le sirve a tu ${nombreMoto(moto)}`,
  marca: (moto) => `Es para ${moto.marca}. Pregúntanos por tu ${moto.modelo}`,
  otro: (moto) => `Es para otros modelos de ${moto.marca}`,
  no: (moto) => `No aparece para tu ${moto.marca}`,
};
const ICONOS = { si: 'bi-check-circle-fill', marca: 'bi-question-circle-fill', otro: 'bi-dash-circle', no: 'bi-dash-circle' };

// Una línea que dice si el repuesto le sirve a la moto guardada. Sin moto
// guardada muestra `sinMoto` (lo de antes: "Para Yamaha · Honda").
export default function LeSirve({ producto, className, sinMoto = null }) {
  const moto = useMiMoto();
  const estado = compatibilidad(producto, moto);
  if (!estado) return sinMoto;
  return (
    <p className={`le-sirve le-sirve--${estado} ${className ?? ''}`}>
      <i className={`bi ${ICONOS[estado]}`} aria-hidden="true" /> {TEXTOS[estado](moto)}
    </p>
  );
}
