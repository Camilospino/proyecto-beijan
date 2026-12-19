import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import IconoCategoria from './IconoCategoria';
import { CATEGORIAS_CARRUSEL } from '../../data/inicio';
import { PRODUCTOS } from '../../data/productos';
import { useMenosMovimiento } from './useMenosMovimiento';

const TOTAL = CATEGORIAS_CARRUSEL.length;
const PASO = 360 / TOTAL; // grados entre tarjetas
const AUTOPLAY_MS = 3200;

const dosCifras = (n) => String(n).padStart(2, '0');
const cuantos = (id) => PRODUCTOS.filter((p) => p.categoria === id).length;

// Foto de la tarjeta: la que se ponga en src/data/inicio.js o, si no hay,
// la del primer producto destacado de esa categoría.
const fotoDe = (c) => {
  if (c.imagen) return c.imagen;
  const deLaCategoria = PRODUCTOS.filter((p) => p.categoria === c.id);
  return (deLaCategoria.find((p) => p.destacado) ?? deLaCategoria[0])?.imagen ?? null;
};

// Distancia más corta entre dos posiciones del anillo (0 = al frente).
const distancia = (a, b) => {
  const d = Math.abs(a - b) % TOTAL;
  return Math.min(d, TOTAL - d);
};

export default function CategoryCarousel() {
  // El índice no se reinicia al dar la vuelta: así el anillo siempre gira
  // hacia el mismo lado en vez de devolverse.
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const menosMovimiento = useMenosMovimiento();
  const frente = ((indice % TOTAL) + TOTAL) % TOTAL;
  const actual = CATEGORIAS_CARRUSEL[frente];

  useEffect(() => {
    if (pausado || menosMovimiento) return undefined;
    const id = setInterval(() => setIndice((i) => i + 1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [pausado, menosMovimiento]);

  // Gira por el camino más corto hasta la tarjeta i.
  const irA = (i) =>
    setIndice((actualIndice) => {
      const desde = ((actualIndice % TOTAL) + TOTAL) % TOTAL;
      let delta = (((i - desde) % TOTAL) + TOTAL) % TOTAL;
      if (delta > TOTAL / 2) delta -= TOTAL;
      return actualIndice + delta;
    });

  return (
    <section
      id="categorias"
      className="k-carrusel"
      aria-roledescription="carrusel"
      aria-label="Categorías de repuestos"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPausado(false);
      }}
    >
      <span key={indice} className="k-carrusel__palabra" aria-hidden="true">
        {actual.corto}
      </span>

      <p className="k-mono k-carrusel__contador">
        Categoría {dosCifras(frente + 1)} / {dosCifras(TOTAL)}
      </p>

      <div className="k-carrusel__escena">
        <div className="k-carrusel__anillo" style={{ '--giro': `${-indice * PASO}deg` }}>
          {CATEGORIAS_CARRUSEL.map((c, i) => {
            const d = distancia(i, frente);
            const n = cuantos(c.id);
            return (
              <Link
                key={c.id}
                to={`/products?categoria=${c.id}`}
                className={`k-tarjeta-cat k-tarjeta-cat--d${Math.min(d, 2)}`}
                style={{ '--angulo': `${i * PASO}deg` }}
                onFocus={() => irA(i)}
                aria-label={`${c.corto}: ${c.descripcion}. ${n} ${n === 1 ? 'producto' : 'productos'}`}
              >
                <span className="k-tarjeta-cat__arriba">
                  <span className="k-mono">{dosCifras(i + 1)}</span>
                  <span className="k-tarjeta-cat__icono">
                    <IconoCategoria id={c.id} tamano={26} />
                  </span>
                </span>
                <span className="k-tarjeta-cat__foto">
                  {fotoDe(c) ? (
                    <img src={fotoDe(c)} alt="" loading="lazy" draggable="false" />
                  ) : (
                    <IconoCategoria id={c.id} tamano={90} />
                  )}
                </span>
                <span>
                  <strong className="k-tarjeta-cat__nombre">{c.corto}</strong>
                  <span className="k-tarjeta-cat__texto">{c.descripcion}</span>
                  <span className="k-tarjeta-cat__cuenta">
                    {n} {n === 1 ? 'producto' : 'productos'}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="k-carrusel__controles">
        <button type="button" className="k-flecha" onClick={() => setIndice((i) => i - 1)} aria-label="Categoría anterior">
          <i className="bi bi-arrow-left" aria-hidden="true" />
        </button>
        <div className="k-puntos">
          {CATEGORIAS_CARRUSEL.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={`k-punto ${i === frente ? 'is-activo' : ''}`}
              onClick={() => irA(i)}
              aria-label={`Ver ${c.corto}`}
              aria-current={i === frente ? 'true' : undefined}
            />
          ))}
        </div>
        <button type="button" className="k-flecha" onClick={() => setIndice((i) => i + 1)} aria-label="Categoría siguiente">
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
