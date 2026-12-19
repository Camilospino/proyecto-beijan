/* eslint-disable react-refresh/only-export-components -- el proveedor y su hook van juntos a propósito. */
// Controles del panel. Los estilos están en src/styles/admin.css (.adm-*).
import { createContext, useContext, useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDialogo } from '../components/useDialogo';

// -------------------------------------------------------------- Interruptor
export function Switch({ activo, onCambiar, etiqueta, rojo = false, disabled = false, id }) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      disabled={disabled}
      className={`adm-switch ${rojo ? 'adm-switch--rojo' : ''}`}
      onClick={() => onCambiar(!activo)}
    >
      <span className="adm-switch__bola" />
    </button>
  );
}

// Fila con título, explicación e interruptor a la derecha.
export function FilaSwitch({ titulo, nota, ...props }) {
  const id = useId();
  return (
    <div className="adm-fila-switch">
      <label htmlFor={id}>
        <strong>{titulo}</strong>
        {nota && <span>{nota}</span>}
      </label>
      <Switch id={id} etiqueta={titulo} {...props} />
    </div>
  );
}

// -------------------------------------------------------------------- Chips
export function Chip({ activo, suave, onClick, children, quitar, ...props }) {
  return (
    <button
      type="button"
      className={`adm-chip ${suave ? 'adm-chip--suave' : ''} ${activo ? 'is-activo' : ''}`}
      aria-pressed={quitar ? undefined : activo}
      onClick={onClick}
      {...props}
    >
      {children}
      {quitar && <i className="bi bi-x" aria-hidden="true" />}
    </button>
  );
}

// ------------------------------------------------------------- Segmentado
export function Segmentado({ opciones, valor, onCambiar, etiqueta }) {
  return (
    <div className="adm-seg" role="group" aria-label={etiqueta}>
      {opciones.map((o) => {
        const [v, texto, n] = Array.isArray(o) ? o : [o, o];
        return (
          <button key={v} type="button" aria-pressed={valor === v} className={valor === v ? 'is-activo' : ''} onClick={() => onCambiar(v)}>
            {texto}
            {n !== undefined && <span className="adm-seg__n">{n}</span>}
          </button>
        );
      })}
    </div>
  );
}

// --------------------------------------------------------------- Pastillas
export function Pastilla({ color = 'gris', children }) {
  return <span className={`adm-pill adm-pill--${color}`}>{children}</span>;
}

// ------------------------------------------------------------------ Campos
// Envuelve un input: etiqueta, pastilla PENDIENTE, ayuda y error asociados.
export function Campo({ etiqueta, error, ayuda, pendiente, extra, children, ancho, id: idDado }) {
  const idAuto = useId();
  const id = idDado ?? idAuto;
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;
  const describe = [error && idError, ayuda && idAyuda].filter(Boolean).join(' ') || undefined;
  const control = typeof children === 'function' ? children({ id, describe, invalido: Boolean(error) }) : children;
  return (
    <div className={`adm-campo ${ancho ? 'adm-campo--ancho' : ''} ${error ? 'is-error' : ''}`}>
      <div className="adm-campo__cabeza">
        <label htmlFor={id}>{etiqueta}</label>
        {pendiente && <Pastilla color="ambar">Pendiente</Pastilla>}
        {extra && <span className="adm-campo__extra">{extra}</span>}
      </div>
      {control}
      {error ? (
        <p id={idError} className="adm-campo__error" role="alert">
          {error}
        </p>
      ) : (
        ayuda && (
          <p id={idAyuda} className="adm-campo__ayuda">
            {ayuda}
          </p>
        )
      )}
    </div>
  );
}

// Input con prefijo ("$", "+57").
export function ConPrefijo({ prefijo, children }) {
  return (
    <div className="adm-prefijo">
      <span aria-hidden="true">{prefijo}</span>
      {children}
    </div>
  );
}

export const Cargando = ({ texto }) => (
  <span className="adm-spinner" role="status" aria-label={texto ?? 'Cargando'} />
);

// ------------------------------------------------------- Barra superior
export function Topbar({ ruta, titulo, children }) {
  return (
    <header className="adm-topbar">
      <div className="adm-topbar__texto">
        <p className="adm-mono">PANEL / {ruta}</p>
        <h1 className="adm-topbar__titulo">{titulo}</h1>
      </div>
      <div className="adm-topbar__acciones">
        {children}
        <a href="/" target="_blank" rel="noreferrer" className="adm-btn adm-btn--sec adm-sin-movil">
          Ver tienda <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}

export function BotonLink({ to, children, rojo }) {
  return (
    <Link to={to} className={`adm-btn ${rojo ? 'adm-btn--rojo' : 'adm-btn--sec'}`}>
      {children}
    </Link>
  );
}

// ------------------------------------------------- Cambios sin guardar
// Las páginas con formulario avisan aquí si tienen cambios; la barra lateral
// pregunta antes de salir.
export const SucioContexto = createContext({ sucio: false, setSucio: () => {} });

export function useCambiosSinGuardar(sucio) {
  const { setSucio } = useContext(SucioContexto);
  useEffect(() => {
    setSucio(sucio);
    return () => setSucio(false);
  }, [sucio, setSucio]);
  useEffect(() => {
    if (!sucio) return undefined;
    const avisar = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [sucio]);
}

export function BarraGuardar({ visible, texto = 'Cambios sin guardar', textoGuardar = 'Guardar cambios', guardando, onGuardar, onDescartar }) {
  return (
    <div className={`adm-barra-guardar ${visible ? 'is-visible' : ''}`} aria-hidden={!visible} inert={!visible ? true : undefined}>
      <span className="adm-punto adm-punto--ambar" aria-hidden="true" />
      <span className="adm-barra-guardar__texto">{texto}</span>
      <button type="button" className="adm-btn adm-btn--sec" onClick={onDescartar} disabled={guardando}>
        Descartar
      </button>
      <button type="button" className="adm-btn adm-btn--rojo" onClick={onGuardar} disabled={guardando}>
        {guardando && <Cargando texto="Guardando" />}
        {textoGuardar}
      </button>
    </div>
  );
}

// --------------------------------------------------------- Confirmación
export function Confirmar({ titulo, texto, textoSi = 'Sí, borrar', onSi, onNo, ocupado }) {
  const caja = useRef(null);
  useDialogo(true, onNo, caja);
  const idTitulo = useId();
  return (
    <div className="adm-modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onNo()}>
      <div ref={caja} className="adm-modal" role="alertdialog" aria-modal="true" aria-labelledby={idTitulo}>
        <span className="adm-modal__icono" aria-hidden="true">
          <i className="bi bi-trash3" />
        </span>
        <h2 id={idTitulo} className="adm-modal__titulo">
          {titulo}
        </h2>
        <p>{texto}</p>
        <div className="adm-modal__acciones">
          <button type="button" className="adm-btn adm-btn--sec" onClick={onNo} data-autofocus>
            Cancelar
          </button>
          <button type="button" className="adm-btn adm-btn--peligro" onClick={onSi} disabled={ocupado}>
            {ocupado && <Cargando />}
            {textoSi}
          </button>
        </div>
      </div>
    </div>
  );
}

// Clase que se alterna para que el formulario "tiemble" con cada error.
export function useTemblor() {
  const n = useRef(0);
  return () => {
    n.current += 1;
    return n.current % 2 ? 'adm-tiembla-a' : 'adm-tiembla-b';
  };
}
