import { Link } from 'react-router-dom';
import { modeloCoincide, nombreMoto, useMiMoto } from '../data/miMoto';
import { MODELOS_POR_MARCA } from './catalogo/filtros';
import '../styles/mi-moto.css';

// Dirección del catálogo filtrado por la moto guardada. El modelo se pasa con
// el nombre corto que usa el catálogo ("FZ 3.0" → "FZ"), si hay uno.
const enlaceMiMoto = (moto) => {
  const p = new URLSearchParams({ marcaMoto: moto.marca });
  const modelo = moto.modelo && (MODELOS_POR_MARCA[moto.marca] ?? []).find((m) => modeloCoincide(m, moto.modelo));
  if (modelo) p.set('modelo', modelo);
  return `/products?${p}`;
};

// Pastilla del encabezado con la moto guardada. Sin moto no muestra nada, o
// `sinMoto` si se pasa.
export default function MiMotoPildora({ className = '', sinMoto = null }) {
  const moto = useMiMoto();
  if (!moto) return sinMoto;
  return (
    <Link to={enlaceMiMoto(moto)} className={`mi-moto-pildora ${className}`} title={`Ver repuestos para tu ${nombreMoto(moto)}`}>
      <i className="bi bi-check-circle-fill" aria-hidden="true" />
      <span>
        <span className="kc-oculto">Repuestos para tu </span>
        {nombreMoto(moto)}
      </span>
    </Link>
  );
}
