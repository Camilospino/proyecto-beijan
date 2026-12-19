/* eslint-disable react-refresh/only-export-components -- el proveedor y su hook van juntos a propósito. */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const Contexto = createContext(() => {});

// Aviso abajo al centro: mensaje y, si aplica, botón "Deshacer".
export function ToastProvider({ children }) {
  const [aviso, setAviso] = useState(null);
  const reloj = useRef(null);

  const mostrar = useCallback((mensaje, { deshacer, tipo = 'ok' } = {}) => {
    clearTimeout(reloj.current);
    setAviso({ mensaje, deshacer, tipo, clave: Date.now() });
    reloj.current = setTimeout(() => setAviso(null), 3600);
  }, []);

  useEffect(() => () => clearTimeout(reloj.current), []);

  return (
    <Contexto.Provider value={mostrar}>
      {children}
      <div className="adm-toast-zona" aria-live="polite">
        {aviso && (
          <div key={aviso.clave} className={`adm-toast adm-toast--${aviso.tipo}`} role="status">
            <span className="adm-toast__icono" aria-hidden="true">
              <i className={`bi ${aviso.tipo === 'error' ? 'bi-exclamation-lg' : 'bi-check-lg'}`} />
            </span>
            <span>{aviso.mensaje}</span>
            {aviso.deshacer && (
              <button
                type="button"
                className="adm-toast__deshacer"
                onClick={() => {
                  aviso.deshacer();
                  setAviso(null);
                }}
              >
                Deshacer
              </button>
            )}
          </div>
        )}
      </div>
    </Contexto.Provider>
  );
}

export const useToast = () => useContext(Contexto);
