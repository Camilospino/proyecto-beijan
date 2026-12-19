/* eslint-disable react-refresh/only-export-components -- el proveedor y su hook van juntos a propósito. */
// Datos del panel: se cargan una vez al entrar (GET /api/admin/datos) y cada
// página los cambia aquí y en el servidor a la vez.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { useToast } from './toast';

const Contexto = createContext(null);

export function DatosAdminProvider({ children }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(0);
  const avisar = useToast();

  const recargar = useCallback(async () => {
    try {
      setDatos(await api('GET', '/admin/datos'));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  // Corre una petición marcando "Guardando…" en la barra lateral.
  const conGuardado = useCallback(async (trabajo) => {
    setGuardando((n) => n + 1);
    try {
      return await trabajo();
    } finally {
      setGuardando((n) => n - 1);
    }
  }, []);

  const cambiar = useCallback((clave, fn) => setDatos((d) => ({ ...d, [clave]: fn(d[clave]) })), []);

  const ponerProducto = useCallback(
    (p) => cambiar('productos', (lista) => (lista.some((x) => x.id === p.id) ? lista.map((x) => (x.id === p.id ? p : x)) : [...lista, p])),
    [cambiar],
  );

  // Cambio optimista: se ve al momento y se revierte si el servidor falla.
  const actualizarProducto = useCallback(
    async (id, cambios) => {
      let anterior;
      cambiar('productos', (lista) =>
        lista.map((p) => {
          if (p.id !== id) return p;
          anterior = p;
          return { ...p, ...cambios };
        }),
      );
      try {
        const { producto } = await conGuardado(() => api('PATCH', `/admin/productos/${id}`, cambios));
        ponerProducto(producto);
        return producto;
      } catch (e) {
        if (anterior) ponerProducto(anterior);
        avisar(e.message, { tipo: 'error' });
        throw e;
      }
    },
    [cambiar, conGuardado, ponerProducto, avisar],
  );

  const actualizarLote = useCallback(
    async (ids, cambios) => {
      const antes = new Map();
      cambiar('productos', (lista) =>
        lista.map((p) => {
          if (!ids.includes(p.id)) return p;
          antes.set(p.id, p);
          return { ...p, ...cambios };
        }),
      );
      try {
        const { productos } = await conGuardado(() => api('PATCH', '/admin/productos', { ids, cambios }));
        productos.forEach(ponerProducto);
      } catch (e) {
        antes.forEach(ponerProducto);
        avisar(e.message, { tipo: 'error' });
        throw e;
      }
    },
    [cambiar, conGuardado, ponerProducto, avisar],
  );

  const valor = useMemo(
    () => ({
      ...(datos ?? {}),
      cargado: Boolean(datos),
      error,
      guardando: guardando > 0,
      recargar,
      conGuardado,
      cambiar,
      ponerProducto,
      quitarProducto: (id) => cambiar('productos', (l) => l.filter((p) => p.id !== id)),
      actualizarProducto,
      actualizarLote,
    }),
    [datos, error, guardando, recargar, conGuardado, cambiar, ponerProducto, actualizarProducto, actualizarLote],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useAdmin = () => useContext(Contexto);
