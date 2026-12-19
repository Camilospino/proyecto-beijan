// Catálogo con el diseño K. Los filtros viven en la URL
// (?categoria=frenos&marcaMoto=Yamaha&q=…&orden=…&oferta=1&max=…&vista=lista).
import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/catalogo.css';
import { PRODUCTOS, nombreCategoria } from '../data/productos';
import { useDialogo } from '../components/useDialogo';
import CatalogHeader from '../components/catalogo/CatalogHeader';
import MiMoto from '../components/catalogo/MiMoto';
import CategoryRail from '../components/catalogo/CategoryRail';
import ResultsBar from '../components/catalogo/ResultsBar';
import FiltersPanel from '../components/catalogo/FiltersPanel';
import ProductCard from '../components/catalogo/ProductCard';
import QuickView from '../components/catalogo/QuickView';
import EmptyState from '../components/catalogo/EmptyState';
import CatalogFooter from '../components/catalogo/CatalogFooter';
import { dosCifras, filtrar, leerParametros } from '../components/catalogo/filtros';

// Título en dos líneas: primera palabra y, en rojo, el resto.
const partirTitulo = (categorias) => {
  if (categorias.length !== 1) return ['Todos los', 'repuestos'];
  const [primera, ...resto] = nombreCategoria(categorias[0]).split(' ');
  return [primera, resto.length ? resto.join(' ') : 'para tu moto'];
};

function HojaFiltros({ total, onCerrar, children }) {
  const caja = useRef(null);
  useDialogo(true, onCerrar, caja);
  return (
    <div className="kc-hoja-fondo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={caja} className="kc-hoja" role="dialog" aria-modal="true" aria-label="Filtros">
        <div className="kc-hoja__cabeza">
          <span className="kc-hoja__asa" aria-hidden="true" />
          <button type="button" className="k-capa__cerrar" onClick={onCerrar} aria-label="Cerrar filtros">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>
        <div className="kc-hoja__cuerpo">{children}</div>
        <div className="kc-hoja__pie">
          <button type="button" className="kc-btn kc-btn--rojo" onClick={onCerrar}>
            Ver {total} {total === 1 ? 'resultado' : 'resultados'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [vistaRapida, setVistaRapida] = useState(null);
  const [hoja, setHoja] = useState(false);

  const estado = useMemo(() => leerParametros(params), [params]);
  const resultado = useMemo(() => filtrar(estado), [estado]);
  const { activos, vista } = estado;

  const cuantosActivos =
    Object.values(activos).reduce((suma, v) => suma + v.length, 0) +
    (estado.soloOfertas ? 1 : 0) +
    (estado.max ? 1 : 0) +
    (estado.texto.trim() ? 1 : 0);

  const actualizar = (cambio) => {
    const nuevos = new URLSearchParams(params);
    cambio(nuevos);
    setParams(nuevos, { replace: true });
  };

  const ponerValor = (clave, valor) => actualizar((p) => (valor ? p.set(clave, valor) : p.delete(clave)));

  const alternar = (campo, valor) =>
    actualizar((p) => {
      const actuales = p.getAll(campo);
      p.delete(campo);
      const siguientes = actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor];
      siguientes.forEach((v) => p.append(campo, v));
    });

  const quitarFiltro = (campo, valor) =>
    actualizar((p) => {
      const quedan = p.getAll(campo).filter((v) => v !== valor);
      p.delete(campo);
      quedan.forEach((v) => p.append(campo, v));
    });

  const elegirCategoria = (id) => ponerValor('categoria', id);

  // Deja solo la vista y el orden; borra filtros y búsqueda.
  const limpiar = (q) =>
    actualizar((p) => {
      for (const clave of [...p.keys()]) if (clave !== 'vista' && clave !== 'orden') p.delete(clave);
      if (q) p.set('q', q);
    });

  const filtrarMoto = (marca, modelo) =>
    actualizar((p) => {
      p.set('marcaMoto', marca);
      if (modelo) p.set('modelo', modelo);
      else p.delete('modelo');
    });

  const quitarMoto = () =>
    actualizar((p) => {
      p.delete('marcaMoto');
      p.delete('modelo');
    });

  const [linea1, linea2] = partirTitulo(activos.categoria);
  const ruta = activos.categoria.length === 1 ? nombreCategoria(activos.categoria[0]) : 'Todos';

  const panel = (
    <FiltersPanel estado={estado} alternar={alternar} ponerValor={ponerValor} cuantosActivos={cuantosActivos} />
  );

  return (
    <div className="k kc">
      <CatalogHeader texto={estado.texto} onBuscar={(t) => ponerValor('q', t)} onCategoria={elegirCategoria} />

      <main className="k-wrap kc-pagina">
        <header className="kc-encabezado">
          <div>
            <nav aria-label="Ruta" className="k-mono kc-ruta">
              <Link to="/">Inicio</Link> / <span>Catálogo</span> / <span className="k-rojo">{ruta}</span>
            </nav>
            <h1 className="kc-h1">
              <span>
                {linea1}
                <sup className="kc-h1__n" aria-label={`${resultado.length} resultados`}>
                  {dosCifras(resultado.length)}
                </sup>
              </span>
              <span className="k-rojo">{linea2}</span>
            </h1>
          </div>
          <MiMoto activos={activos} onFiltrar={filtrarMoto} onQuitar={quitarMoto} />
        </header>

        <CategoryRail activas={activos.categoria} onElegir={elegirCategoria} />

        <ResultsBar
          total={resultado.length}
          estado={estado}
          quitarFiltro={quitarFiltro}
          ponerValor={ponerValor}
          limpiar={() => limpiar()}
          onFiltrosMovil={() => setHoja(true)}
          cuantosActivos={cuantosActivos}
        />

        <div className="kc-cuerpo">
          <aside className="kc-cuerpo__filtros" aria-label="Filtros">
            {panel}
          </aside>

          <section aria-label="Resultados" className="kc-cuerpo__resultados">
            {resultado.length === 0 ? (
              <EmptyState onProbar={(q) => limpiar(q)} onLimpiar={() => limpiar()} />
            ) : (
              <>
                {/* key: al cambiar un filtro la grilla se vuelve a montar y las
                    tarjetas entran de nuevo, escalonadas. */}
                <div key={params.toString()} className={`kc-grilla ${vista === 'lista' ? 'kc-grilla--lista' : ''}`}>
                  {resultado.map((p, i) => (
                    <ProductCard key={p.id} producto={p} indice={i} onVistaRapida={setVistaRapida} />
                  ))}
                </div>
                <div className="kc-progreso">
                  <span className="k-mono">
                    Mostrando {resultado.length} de {PRODUCTOS.length}
                  </span>
                  <span className="kc-progreso__barra" aria-hidden="true">
                    <span style={{ width: `${(resultado.length / PRODUCTOS.length) * 100}%` }} />
                  </span>
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      <CatalogFooter />

      {vistaRapida && <QuickView producto={vistaRapida} onCerrar={() => setVistaRapida(null)} />}
      {hoja && (
        <HojaFiltros total={resultado.length} onCerrar={() => setHoja(false)}>
          {panel}
        </HojaFiltros>
      )}
    </div>
  );
}
