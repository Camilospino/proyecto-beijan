import { useId, useState } from 'react';
import { PRODUCTOS } from '../../data/productos';
import { formatearPrecio } from '../../utils/formato';
import { PRECIO, cuantosCon, esOferta, valoresDe } from './filtros';

// Grupos del panel. tipo 'chips' = botones; 'casillas' = filas con casilla.
const GRUPOS = [
  { campo: 'marcaMoto', titulo: 'Marca de moto', tipo: 'chips', abierto: true },
  { campo: 'cilindraje', titulo: 'Cilindraje', tipo: 'chips', abierto: true },
  { campo: 'marca', titulo: 'Marca del repuesto', tipo: 'casillas' },
  { campo: 'posicion', titulo: 'Posición', tipo: 'casillas' },
];

const CON_DESCUENTO = PRODUCTOS.filter(esOferta).length;

function Grupo({ grupo, activos, alternar }) {
  const [abierto, setAbierto] = useState(Boolean(grupo.abierto));
  const id = useId();
  const marcados = activos[grupo.campo];

  return (
    <div className="kc-grupo">
      <button type="button" className="kc-grupo__titulo" aria-expanded={abierto} aria-controls={id} onClick={() => setAbierto(!abierto)}>
        <span>{grupo.titulo}</span>
        {marcados.length > 0 && <span className="kc-burbuja">{marcados.length}</span>}
        <i className="bi bi-chevron-down" aria-hidden="true" />
      </button>
      {abierto && (
        <div id={id} className={grupo.tipo === 'chips' ? 'kc-grupo__chips' : 'kc-grupo__casillas'}>
          {valoresDe(grupo.campo).map((v) => {
            const marcado = marcados.includes(String(v));
            return grupo.tipo === 'chips' ? (
              <button
                key={v}
                type="button"
                className={`kc-chip ${marcado ? 'is-activo' : ''}`}
                aria-pressed={marcado}
                onClick={() => alternar(grupo.campo, String(v))}
              >
                {v}
              </button>
            ) : (
              <button
                key={v}
                type="button"
                role="checkbox"
                aria-checked={marcado}
                className="kc-casilla"
                onClick={() => alternar(grupo.campo, String(v))}
              >
                <span className="kc-casilla__cuadro" aria-hidden="true">
                  <i className="bi bi-check-lg" />
                </span>
                <span className="kc-casilla__texto">{v}</span>
                <span className="k-mono">{cuantosCon(grupo.campo, v)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function FiltersPanel({ estado, alternar, ponerValor, cuantosActivos }) {
  const { activos, soloOfertas, max } = estado;
  const idPrecio = useId();
  const valor = max ?? PRECIO.tope;
  const porcentaje = ((valor - PRECIO.min) / (PRECIO.tope - PRECIO.min)) * 100;

  return (
    <div className="kc-filtros">
      <div className="kc-filtros__cabeza">
        <h2 className="kc-filtros__titulo">Filtrar</h2>
        <span className="k-mono">
          {cuantosActivos} {cuantosActivos === 1 ? 'activo' : 'activos'}
        </span>
      </div>

      <div className="kc-interruptor">
        <span>
          <strong id={`${idPrecio}-ofertas`}>Solo ofertas</strong>
          <span className="kc-interruptor__nota">{CON_DESCUENTO} con descuento</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={soloOfertas}
          aria-labelledby={`${idPrecio}-ofertas`}
          className="kc-switch"
          onClick={() => ponerValor('oferta', soloOfertas ? null : '1')}
        >
          <span className="kc-switch__bola" />
        </button>
      </div>

      {GRUPOS.map((g) => (
        <Grupo key={g.campo} grupo={g} activos={activos} alternar={alternar} />
      ))}

      <div className="kc-precio">
        <label htmlFor={idPrecio} className="kc-precio__cabeza">
          <span>Precio máximo</span>
          <span className="k-mono">{max ? `Hasta ${formatearPrecio(max)}` : 'Sin límite'}</span>
        </label>
        <input
          id={idPrecio}
          type="range"
          className="kc-rango"
          min={PRECIO.min}
          max={PRECIO.tope}
          step={PRECIO.paso}
          value={valor}
          style={{ '--p': `${porcentaje}%` }}
          onChange={(e) => {
            const v = Number(e.target.value);
            ponerValor('max', v >= PRECIO.tope ? null : String(v));
          }}
          aria-valuetext={max ? `Hasta ${formatearPrecio(max)}` : 'Sin límite'}
        />
      </div>
    </div>
  );
}
