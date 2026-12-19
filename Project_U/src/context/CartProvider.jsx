import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartContext } from './cartContext';
import AddedToast from '../components/AddedToast';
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
    if (producto.disponible === false) return; // agotado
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

  // Resta una unidad; si era la última, saca el producto del carrito.
  const restar = useCallback((id) => {
    setLineas((actual) =>
      actual.flatMap((l) => {
        if (l.id !== id) return [l];
        return l.cantidad > 1 ? [{ ...l, cantidad: l.cantidad - 1 }] : [];
      })
    );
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
      cantidadDe: (id) => lineas.find((l) => l.id === id)?.cantidad ?? 0,
      agregar,
      restar,
      cambiarCantidad,
      quitar,
      vaciar,
    };
  }, [lineas, abierto, agregar, restar, cambiarCantidad, quitar, vaciar]);

  return (
    <CartContext.Provider value={valor}>
      {children}
      {aviso && (
        <AddedToast
          key={aviso.clave}
          producto={aviso.producto}
          total={valor.totalUnidades}
          onCerrar={() => setAviso(null)}
          onVer={() => {
            setAviso(null);
            setAbierto(true);
          }}
        />
      )}
    </CartContext.Provider>
  );
}
