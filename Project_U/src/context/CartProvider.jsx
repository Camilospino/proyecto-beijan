import { useCallback, useEffect, useMemo, useState } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { CartContext } from './cartContext';
import { buscarProducto } from '../data/productos';

const CLAVE = 'beijian-carrito';

// En el navegador solo se guardan id y cantidad. El nombre y el precio se leen
// siempre del catálogo, así un cambio de precio no deja datos viejos guardados.
const leerGuardado = () => {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE)) ?? [];
    return datos.filter((item) => buscarProducto(item.id) && item.cantidad > 0);
  } catch {
    return [];
  }
};

export default function CartProvider({ children }) {
  const [lineas, setLineas] = useState(leerGuardado);
  const [aviso, setAviso] = useState(null);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(lineas));
  }, [lineas]);

  const agregar = useCallback((producto, cantidad = 1) => {
    setLineas((actual) => {
      const existe = actual.find((l) => l.id === producto.id);
      if (existe) {
        return actual.map((l) => (l.id === producto.id ? { ...l, cantidad: l.cantidad + cantidad } : l));
      }
      return [...actual, { id: producto.id, cantidad }];
    });
    setAviso({ producto, cantidad, clave: Date.now() });
  }, []);

  const cambiarCantidad = useCallback((id, cantidad) => {
    if (cantidad < 1) return;
    setLineas((actual) => actual.map((l) => (l.id === id ? { ...l, cantidad } : l)));
  }, []);

  const quitar = useCallback((id) => {
    setLineas((actual) => actual.filter((l) => l.id !== id));
  }, []);

  const vaciar = useCallback(() => setLineas([]), []);

  const valor = useMemo(() => {
    const items = lineas.map((l) => ({ ...buscarProducto(l.id), cantidad: l.cantidad }));
    return {
      items,
      totalUnidades: items.reduce((suma, i) => suma + i.cantidad, 0),
      totalPrecio: items.reduce((suma, i) => suma + i.precio * i.cantidad, 0),
      abierto,
      abrir: () => setAbierto(true),
      cerrar: () => setAbierto(false),
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
    };
  }, [lineas, abierto, agregar, cambiarCantidad, quitar, vaciar]);

  return (
    <CartContext.Provider value={valor}>
      {children}
      <ToastContainer position="bottom-start" className="p-3 position-fixed" style={{ zIndex: 1080 }}>
        {aviso && (
          <Toast key={aviso.clave} onClose={() => setAviso(null)} delay={3000} autohide className="aviso-carrito">
            <Toast.Body className="d-flex align-items-center gap-3">
              <img src={aviso.producto.imagen} alt="" width="44" height="44" />
              <div className="flex-grow-1">
                <div className="fw-semibold">Agregado al carrito</div>
                <div className="small text-body-secondary">
                  {aviso.cantidad} × {aviso.producto.nombre}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-primario"
                onClick={() => {
                  setAviso(null);
                  setAbierto(true);
                }}
              >
                Ver
              </button>
            </Toast.Body>
          </Toast>
        )}
      </ToastContainer>
    </CartContext.Provider>
  );
}
