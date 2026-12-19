import { useEffect, useRef } from 'react';
import '../styles/capas.css';

const DURACION_MS = 2600;

// Aviso tipo "isla" arriba al centro cuando se agrega algo al carrito.
export default function AddedToast({ producto, total, onCerrar, onVer }) {
  // El tiempo corre una sola vez, aunque el carrito cambie mientras se ve.
  const cerrarRef = useRef(onCerrar);
  useEffect(() => {
    cerrarRef.current = onCerrar;
  });
  useEffect(() => {
    const id = setTimeout(() => cerrarRef.current(), DURACION_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="k-capa k-isla" role="status">
      <span className="k-isla__foto">
        <img src={producto.imagen} alt="" />
      </span>
      <span className="k-isla__texto">
        <strong>{producto.nombre}</strong>
        <span>
          Agregado al carrito · {total} en total
        </span>
      </span>
      <button type="button" className="k-isla__ver" onClick={onVer}>
        Ver
      </button>
    </div>
  );
}
