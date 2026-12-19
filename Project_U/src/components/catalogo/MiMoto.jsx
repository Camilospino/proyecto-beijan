import { useId, useState } from 'react';
import { MODELOS_POR_MARCA } from './filtros';
import { guardarMoto, leerMotoGuardada, modeloCoincide } from '../../data/miMoto';

const MARCAS = Object.keys(MODELOS_POR_MARCA).sort((a, b) => a.localeCompare(b, 'es'));

// Arranca con la moto guardada ("Mi moto"), pasando su modelo al nombre corto
// que usa el catálogo ("FZ 3.0" → "FZ").
const leer = () => {
  const g = leerMotoGuardada();
  if (g && MODELOS_POR_MARCA[g.marca]) {
    const modelo = (g.modelo && MODELOS_POR_MARCA[g.marca].find((m) => modeloCoincide(m, g.modelo))) || '';
    return { marca: g.marca, modelo };
  }
  return { marca: MARCAS[0] ?? '', modelo: '' };
};

// Tarjeta "Mi moto": elige marca y modelo, la guarda y filtra el catálogo.
export default function MiMoto({ activos, onFiltrar, onQuitar }) {
  const [moto, setMoto] = useState(leer);
  const idMarca = useId();
  const idModelo = useId();

  const filtrando =
    activos.marcaMoto.length === 1 &&
    activos.marcaMoto[0] === moto.marca &&
    (moto.modelo ? activos.modelo.length === 1 && activos.modelo[0] === moto.modelo : activos.modelo.length === 0);

  return (
    <form
      className="kc-moto"
      onSubmit={(e) => {
        e.preventDefault();
        // Si el modelo guardado es más preciso ("FZ 3.0" y aquí "FZ"), se deja ese.
        const g = leerMotoGuardada();
        const masPreciso = g?.marca === moto.marca && moto.modelo && modeloCoincide(moto.modelo, g.modelo);
        guardarMoto(moto.marca, masPreciso ? g.modelo : moto.modelo);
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
