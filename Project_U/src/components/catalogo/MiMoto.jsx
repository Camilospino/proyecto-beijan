import { useEffect, useId, useState } from 'react';
import { MODELOS_POR_MARCA } from './filtros';

const CLAVE = 'beijian-mi-moto';
const MARCAS = Object.keys(MODELOS_POR_MARCA).sort((a, b) => a.localeCompare(b, 'es'));

const leer = () => {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE));
    if (guardada && MODELOS_POR_MARCA[guardada.marca]) return guardada;
  } catch {
    /* dato dañado: se ignora */
  }
  return { marca: MARCAS[0] ?? '', modelo: '' };
};

// Tarjeta "Mi moto": elige marca y modelo, la recuerda y filtra el catálogo.
export default function MiMoto({ activos, onFiltrar, onQuitar }) {
  const [moto, setMoto] = useState(leer);
  const idMarca = useId();
  const idModelo = useId();

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(moto));
  }, [moto]);

  const filtrando =
    activos.marcaMoto.length === 1 &&
    activos.marcaMoto[0] === moto.marca &&
    (moto.modelo ? activos.modelo.length === 1 && activos.modelo[0] === moto.modelo : activos.modelo.length === 0);

  return (
    <form
      className="kc-moto"
      onSubmit={(e) => {
        e.preventDefault();
        onFiltrar(moto.marca, moto.modelo);
      }}
    >
      <div className="kc-moto__cabeza">
        <span className="k-mono">Mi moto</span>
        {filtrando && (
          <span className="kc-moto__estado">
            <span className="kc-punto-verde" aria-hidden="true" /> Filtrando
          </span>
        )}
      </div>
      <div className="kc-moto__campos">
        <label htmlFor={idMarca} className="kc-oculto">
          Marca de tu moto
        </label>
        <select
          id={idMarca}
          className="kc-select"
          value={moto.marca}
          onChange={(e) => setMoto({ marca: e.target.value, modelo: '' })}
        >
          {MARCAS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <label htmlFor={idModelo} className="kc-oculto">
          Modelo de tu moto
        </label>
        <select
          id={idModelo}
          className="kc-select"
          value={moto.modelo}
          onChange={(e) => setMoto((m) => ({ ...m, modelo: e.target.value }))}
        >
          <option value="">Cualquier modelo</option>
          {(MODELOS_POR_MARCA[moto.marca] ?? []).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        {filtrando ? (
          <button type="button" className="kc-btn kc-btn--borde" onClick={onQuitar}>
            Quitar
          </button>
        ) : (
          <button type="submit" className="kc-btn kc-btn--rojo">
            Filtrar
          </button>
        )}
      </div>
    </form>
  );
}
