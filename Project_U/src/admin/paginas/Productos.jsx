import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatearPrecio } from '../../utils/formato';
import { useAdmin } from '../datos';
import { useToast } from '../toast';
import { BotonLink, Chip, ConPrefijo, Pastilla, Segmentado, Switch, Topbar } from '../ui';
import { descuento, enOferta, soloDigitos } from '../util';

const normalizar = (t) =>
  String(t ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const ESTADOS = {
  todos: () => true,
  visibles: (p) => p.visible,
  ocultos: (p) => !p.visible,
  oferta: enOferta,
  agotados: (p) => !p.disponible,
};

export function Placa({ producto }) {
  return (
    <span className="adm-placa">
      {producto.imagen ? <img src={producto.imagen} alt="" loading="lazy" /> : <i className="bi bi-image" aria-hidden="true" />}
    </span>
  );
}

// Precio editable en la tabla: se guarda al salir de la casilla, si cambió.
function CeldaPrecio({ producto }) {
  const { actualizarProducto } = useAdmin();
  const avisar = useToast();
  const [valor, setValor] = useState(null); // null = no se está editando
  const [ok, setOk] = useState(0);

  const guardar = async () => {
    if (valor === null) return;
    const nuevo = Number(valor);
    setValor(null);
    if (!nuevo || nuevo === producto.precio) return;
    const anterior = producto.precio;
    try {
      await actualizarProducto(producto.id, { precio: nuevo });
      setOk(Date.now());
      avisar(`Precio de ${producto.nombre} → ${formatearPrecio(nuevo)}`, {
        deshacer: () => actualizarProducto(producto.id, { precio: anterior }).catch(() => {}),
      });
    } catch {
      // El aviso de error ya salió; el precio volvió a como estaba.
    }
  };

  const mostrado = valor ?? String(producto.precio);
  return (
    <div className="adm-celda-precio">
      <ConPrefijo prefijo="$">
        <input
          className="adm-input"
          inputMode="numeric"
          value={valor === null ? Number(mostrado).toLocaleString('es-CO') : mostrado}
          onFocus={() => setValor(String(producto.precio))}
          onChange={(e) => setValor(soloDigitos(e.target.value).slice(0, 9))}
          onBlur={guardar}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') {
              setValor(null);
              setTimeout(() => e.target.blur());
            }
          }}
          aria-label={`Precio de ${producto.nombre}`}
        />
      </ConPrefijo>
      {ok > 0 && <i key={ok} className="bi bi-check-circle-fill adm-ok" aria-hidden="true" />}
      {producto.precioAntes > producto.precio && <s>{formatearPrecio(producto.precioAntes)}</s>}
    </div>
  );
}

export default function Productos() {
  const { productos, categorias, actualizarProducto, actualizarLote } = useAdmin();
  const avisar = useToast();
  const navegar = useNavigate();
  const [params, setParams] = useSearchParams();
  const [seleccion, setSeleccion] = useState(() => new Set());

  const texto = params.get('q') ?? '';
  const estado = ESTADOS[params.get('estado')] ? params.get('estado') : 'todos';
  const categoria = params.get('categoria') ?? '';

  const poner = (clave, valor) => {
    const p = new URLSearchParams(params);
    if (valor) p.set(clave, valor);
    else p.delete(clave);
    setParams(p, { replace: true });
  };

  const nombreCat = useMemo(() => Object.fromEntries(categorias.map((c) => [c.id, c.nombre])), [categorias]);

  const porTexto = useMemo(() => {
    const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
    return productos.filter((p) => {
      const t = normalizar([p.nombre, p.marca, ...p.marcaMoto, ...p.modelo].join(' '));
      return palabras.every((w) => t.includes(w));
    });
  }, [productos, texto]);

  const conEstado = porTexto.filter(ESTADOS[estado]);
  const filtrados = conEstado.filter((p) => !categoria || p.categoria === categoria);
  const idsFiltrados = filtrados.map((p) => p.id);
  const elegidos = [...seleccion].filter((id) => idsFiltrados.includes(id));
  const todos = elegidos.length > 0 && elegidos.length === filtrados.length;

  const alternar = (id) =>
    setSeleccion((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const cambiarVisible = async (p, visible) => {
    try {
      await actualizarProducto(p.id, { visible });
      avisar(visible ? `${p.nombre} ya se ve en la tienda` : `Ocultaste ${p.nombre}`, {
        deshacer: () => actualizarProducto(p.id, { visible: !visible }).catch(() => {}),
      });
    } catch {
      /* ya avisó */
    }
  };

  const cambiarDisponible = async (p, disponible) => {
    try {
      await actualizarProducto(p.id, { disponible });
      avisar(disponible ? `${p.nombre} está disponible otra vez` : `${p.nombre} quedó agotado`, {
        deshacer: () => actualizarProducto(p.id, { disponible: !disponible }).catch(() => {}),
      });
    } catch {
      /* ya avisó */
    }
  };

  const enLote = async (cambios, mensaje) => {
    const ids = elegidos;
    try {
      await actualizarLote(ids, cambios);
      avisar(mensaje(ids.length));
      setSeleccion(new Set());
    } catch {
      /* ya avisó */
    }
  };

  const ocultos = productos.filter((p) => !p.visible).length;
  const cuenta = (e) => porTexto.filter(ESTADOS[e]).length;

  return (
    <>
      <Topbar ruta="PRODUCTOS" titulo="Productos">
        <a href="/api/admin/productos.csv" className="adm-btn adm-btn--sec adm-sin-movil" download>
          <i className="bi bi-download" aria-hidden="true" /> Exportar CSV
        </a>
        <BotonLink to="/admin/productos/nuevo" rojo>
          <i className="bi bi-plus-lg" aria-hidden="true" /> Nuevo repuesto
        </BotonLink>
      </Topbar>

      <div className="adm-pagina adm-entra">
        <div className="adm-herramientas">
          <div className="adm-herramientas__fila">
            <div className="adm-buscador">
              <i className="bi bi-search" aria-hidden="true" />
              <input
                className="adm-input"
                type="search"
                value={texto}
                onChange={(e) => poner('q', e.target.value)}
                placeholder="Buscar por nombre, marca o moto…"
                aria-label="Buscar repuestos"
              />
            </div>
            <Segmentado
              etiqueta="Estado"
              valor={estado}
              onCambiar={(v) => poner('estado', v === 'todos' ? '' : v)}
              opciones={[
                ['todos', 'Todos', cuenta('todos')],
                ['visibles', 'Visibles', cuenta('visibles')],
                ['ocultos', 'Ocultos', cuenta('ocultos')],
                ['oferta', 'En oferta', cuenta('oferta')],
                ['agotados', 'Agotados', cuenta('agotados')],
              ]}
            />
          </div>
          <div className="adm-chips" role="group" aria-label="Categoría">
            <Chip activo={!categoria} onClick={() => poner('categoria', '')}>
              Todas <span className="adm-chip__n">{conEstado.length}</span>
            </Chip>
            {categorias.map((c) => (
              <Chip key={c.id} activo={categoria === c.id} onClick={() => poner('categoria', categoria === c.id ? '' : c.id)}>
                {c.nombre} <span className="adm-chip__n">{conEstado.filter((p) => p.categoria === c.id).length}</span>
              </Chip>
            ))}
          </div>
        </div>

        <section className="adm-tarjeta adm-tabla-caja" aria-label="Repuestos">
          {filtrados.length === 0 ? (
            <div className="adm-vacio">
              <i className="bi bi-search" aria-hidden="true" />
              <h3>Nada por aquí</h3>
              <p>Ningún repuesto coincide con la búsqueda o el filtro.</p>
              <button type="button" className="adm-btn adm-btn--sec" onClick={() => setParams({}, { replace: true })}>
                Quitar filtros
              </button>
            </div>
          ) : (
            <div className="adm-tabla-scroll">
              <table className="adm-tabla">
                <thead>
                  <tr>
                    <th className="adm-tabla__casilla">
                      <label className="adm-casilla">
                        <input
                          type="checkbox"
                          checked={todos}
                          ref={(el) => el && (el.indeterminate = elegidos.length > 0 && !todos)}
                          onChange={() => setSeleccion(todos ? new Set() : new Set(idsFiltrados))}
                          aria-label="Seleccionar todos los repuestos de la lista"
                        />
                        <span aria-hidden="true">
                          <i className={`bi ${todos ? 'bi-check-lg' : 'bi-dash-lg'}`} />
                        </span>
                      </label>
                    </th>
                    <th>Repuesto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Disponible</th>
                    <th>Visible</th>
                    <th>
                      <span className="adm-oculto">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p) => {
                    const d = descuento(p);
                    return (
                      <tr key={p.id} className={`${p.visible ? '' : 'is-oculta'} ${seleccion.has(p.id) ? 'is-seleccionada' : ''}`}>
                        <td>
                          <label className="adm-casilla">
                            <input type="checkbox" checked={seleccion.has(p.id)} onChange={() => alternar(p.id)} aria-label={`Seleccionar ${p.nombre}`} />
                            <span aria-hidden="true">
                              <i className="bi bi-check-lg" />
                            </span>
                          </label>
                        </td>
                        <td>
                          <button type="button" className="adm-repuesto" onClick={() => navegar(`/admin/productos/${p.id}`)}>
                            <Placa producto={p} />
                            <span className="adm-repuesto__texto">
                              <span className="adm-repuesto__nombre">
                                {p.nombre}
                                {d > 0 ? <Pastilla color="rojo">−{d}%</Pastilla> : p.etiqueta === 'nuevo' && <Pastilla color="azul">Nuevo</Pastilla>}
                                {p.destacado && <i className="bi bi-star-fill adm-rojo" title="Destacado" aria-label="Destacado" />}
                              </span>
                              <span className="adm-repuesto__sub">
                                {[p.marca, [...new Set(p.marcaMoto)].join(', ')].filter(Boolean).join(' · ')}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="adm-texto-2">{nombreCat[p.categoria] ?? p.categoria}</td>
                        <td>
                          <CeldaPrecio producto={p} />
                        </td>
                        <td>
                          <span className="adm-celda-switch">
                            <Switch activo={p.disponible} onCambiar={(v) => cambiarDisponible(p, v)} etiqueta={`${p.nombre} disponible`} />
                            {!p.disponible && <span className="is-agotado">Agotado</span>}
                          </span>
                        </td>
                        <td>
                          <Switch activo={p.visible} onCambiar={(v) => cambiarVisible(p, v)} etiqueta={`${p.nombre} visible en la tienda`} />
                        </td>
                        <td>
                          <button type="button" className="adm-btn adm-btn--sec adm-btn--chico" onClick={() => navegar(`/admin/productos/${p.id}`)}>
                            Editar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="adm-tabla-pie">
            <span>
              {filtrados.length} de {productos.length} repuestos · {ocultos} {ocultos === 1 ? 'oculto' : 'ocultos'}
            </span>
            <span>El precio se guarda al salir de la casilla.</span>
          </div>
        </section>
      </div>

      <div className={`adm-lote ${elegidos.length ? 'is-visible' : ''}`} aria-hidden={!elegidos.length} inert={!elegidos.length ? true : undefined}>
        <strong>
          {elegidos.length} {elegidos.length === 1 ? 'seleccionado' : 'seleccionados'}
        </strong>
        <button type="button" className="adm-btn adm-btn--sec adm-btn--chico" onClick={() => enLote({ visible: true }, (n) => `${n} ${n === 1 ? 'repuesto ya se ve' : 'repuestos ya se ven'} en la tienda`)}>
          Mostrar
        </button>
        <button type="button" className="adm-btn adm-btn--sec adm-btn--chico" onClick={() => enLote({ visible: false }, (n) => `Ocultaste ${n} ${n === 1 ? 'repuesto' : 'repuestos'}`)}>
          Ocultar
        </button>
        <button type="button" className="adm-btn adm-btn--sec adm-btn--chico" onClick={() => enLote({ destacado: true }, (n) => `${n} ${n === 1 ? 'repuesto destacado' : 'repuestos destacados'}`)}>
          Destacar
        </button>
        <button type="button" className="adm-btn adm-btn--sec adm-btn--chico" onClick={() => enLote({ disponible: false }, (n) => `${n} ${n === 1 ? 'repuesto quedó agotado' : 'repuestos quedaron agotados'}`)}>
          Agotar
        </button>
        <button type="button" className="adm-icono" onClick={() => setSeleccion(new Set())} aria-label="Quitar la selección">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
