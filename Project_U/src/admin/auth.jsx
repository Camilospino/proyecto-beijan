/* eslint-disable react-refresh/only-export-components -- el proveedor y su hook van juntos a propósito. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from './api';

const Contexto = createContext(null);

export function AuthProvider({ children }) {
  // undefined = todavía se está revisando; null = sin sesión.
  const [admin, setAdmin] = useState(undefined);
  const [errorConexion, setErrorConexion] = useState('');

  useEffect(() => {
    api('GET', '/admin/yo')
      .then((d) => setAdmin(d.admin))
      .catch((e) => {
        setAdmin(null);
        if (e.estado === 0 || e.estado >= 500) setErrorConexion(e.message);
      });
  }, []);

  const entrar = useCallback(async (correo, clave) => {
    const d = await api('POST', '/admin/entrar', { correo, clave });
    setErrorConexion('');
    setAdmin(d.admin);
  }, []);

  const salir = useCallback(async () => {
    await api('POST', '/admin/salir').catch(() => {});
    setAdmin(null);
  }, []);

  const valor = useMemo(() => ({ admin, entrar, salir, errorConexion }), [admin, entrar, salir, errorConexion]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useAuth = () => useContext(Contexto);

// Sin sesión, manda a /admin/entrar y recuerda a dónde se quería ir.
export function RutaAdmin({ children }) {
  const { admin } = useAuth();
  const ubicacion = useLocation();
  if (admin === undefined) return <div className="adm-cargando" aria-label="Cargando" />;
  if (!admin) return <Navigate to="/admin/entrar" replace state={{ desde: ubicacion.pathname + ubicacion.search }} />;
  return children;
}
