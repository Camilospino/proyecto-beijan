import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { api } from '../api';
import { useAdmin } from '../datos';
import { useToast } from '../toast';
import { Campo, Chip, Confirmar, FilaSwitch, Pastilla, Segmentado, Topbar, useCambiosSinGuardar, useTemblor, Cargando } from '../ui';
import { esEjemplo } from '../util';

const CENTRO = [4.60971, -74.08175];

// Marcador en forma de gota: rojo (tienda) o azul (taller).
const gota = (tipo, activa, cae) =>
  L.divIcon({
    className: '',
    html: `<div class="adm-gota ${tipo === 'taller' ? 'es-taller' : ''} ${activa ? 'is-activa' : ''} ${cae ? 'cae' : ''}"><i></i></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 34],
  });

function ClicEnMapa({ onClic }) {
  useMapEvents({ click: (e) => onClic([Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))]) });
  return null;
}

// Encuadra todos los puntos al abrir.
function Encuadrar({ puntos }) {
  const mapa = useMap();
  const [hecho, setHecho] = useState(false);
  useEffect(() => {
    if (hecho || puntos.length === 0) return;
    mapa.fitBounds(L.latLngBounds(puntos.map((p) => p.coords)).pad(0.3), { maxZoom: 14 });
    setHecho(true);
  }, [mapa, puntos, hecho]);
  return null;
}

function Centro({ alPedir }) {
  const mapa = useMap();
  useEffect(() => {
    alPedir.current = () => {
      const c = mapa.getCenter();
      return [Number(c.lat.toFixed(6)), Number(c.lng.toFixed(6))];
    };
  }, [mapa, alPedir]);
  return null;
}

const NUEVO = { id: null, nombre: '', tipo: 'taller', ciudad: '', direccion: '', coords: CENTRO, especialidades: [], visible: true };

export default function Puntos() {
  const { puntos, cambiar, conGuardado } = useAdmin();
  const avisar = useToast();
  const temblor = useTemblor();
  const [filtro, setFiltro] = useState('todos');
  const [seleccion, setSeleccion] = useState(puntos[0]?.id ?? null);
  const [borrador, setBorrador] = useState(puntos[0] ?? null);
  const [cae, setCae] = useState(0);
  const [errores, setErrores] = useState({});
  const [claseTemblor, setClaseTemblor] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [borrar, setBorrar] = useState(false);
  const [especialidad, setEspecialidad] = useState('');
  const centroMapa = useMemo(() => ({ current: () => CENTRO }), []);

  const original = puntos.find((p) => p.id === seleccion) ?? null;
  const sucio = borrador && (borrador.id === null || JSON.stringify(borrador) !== JSON.stringify(original));
  useCambiosSinGuardar(Boolean(sucio) && !guardando);

  const lista = puntos.filter((p) => filtro === 'todos' || p.tipo === filtro);

  const elegir = (p) => {
    if (sucio && !window.confirm('Tienes cambios sin guardar en este punto. ¿Descartarlos?')) return;
    setSeleccion(p.id);
    setBorrador(p);
    setErrores({});
  };

  const agregar = () => {
    if (sucio && !window.confirm('Tienes cambios sin guardar en este punto. ¿Descartarlos?')) return;
    setSeleccion(null);
    setBorrador({ ...NUEVO, coords: centroMapa.current() });
    setErrores({});
    setCae(Date.now());
  };

  const poner = (campo, valor) => {
    setBorrador((b) => ({ ...b, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const guardar = async () => {
    if (!borrador.nombre.trim()) {
      setErrores({ nombre: 'Escribe el nombre del punto' });
      setClaseTemblor(temblor());
      return;
    }
    setGuardando(true);
    try {
      const datos = { ...borrador, nombre: borrador.nombre.trim() };
      const { punto } = await conGuardado(() =>
        borrador.id === null ? api('POST', '/admin/puntos', datos) : api('PATCH', `/admin/puntos/${borrador.id}`, datos),
      );
      cambiar('puntos', (l) => (l.some((p) => p.id === punto.id) ? l.map((p) => (p.id === punto.id ? punto : p)) : [...l, punto]));
      setSeleccion(punto.id);
      setBorrador(punto);
      avisar(borrador.id === null ? `Agregaste ${punto.nombre} al mapa` : `Guardaste ${punto.nombre}`);
    } catch (e) {
      if (e.campo) setErrores({ [e.campo]: e.message });
      setClaseTemblor(temblor());
      avisar(e.message, { tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const confirmarBorrar = async () => {
    setGuardando(true);
    try {
      await conGuardado(() => api('DELETE', `/admin/puntos/${borrador.id}`));
      const quedan = puntos.filter((p) => p.id !== borrador.id);
      cambiar('puntos', () => quedan);
      avisar(`Borraste ${borrador.nombre}`);
      setSeleccion(quedan[0]?.id ?? null);
      setBorrador(quedan[0] ?? null);
    } catch (e) {
      avisar(e.message, { tipo: 'error' });
    } finally {
      setGuardando(false);
      setBorrar(false);
    }
  };

  const agregarEspecialidad = () => {
    const e = especialidad.trim();
    if (e && !borrador.especialidades.includes(e)) poner('especialidades', [...borrador.especialidades, e]);
    setEspecialidad('');
  };

  // En el mapa: los guardados, con el que se está editando en su posición nueva.
  const enMapa = [...puntos.map((p) => (borrador && p.id === borrador.id ? borrador : p)), ...(borrador?.id === null ? [borrador] : [])];

  return (
    <>
      <Topbar ruta="SEDES Y TALLERES" titulo="Sedes y talleres">
        <button type="button" className="adm-btn adm-btn--rojo" onClick={agregar}>
          <i className="bi bi-plus-lg" aria-hidden="true" /> Agregar punto
        </button>
      </Topbar>

      <div className="adm-pagina">
        <div className="adm-dos-columnas adm-dos-columnas--lista adm-entra">
          <aside aria-label="Lista de puntos">
            <Segmentado
              etiqueta="Tipo"
              valor={filtro}
              onCambiar={setFiltro}
              opciones={[
                ['todos', 'Todos', puntos.length],
                ['tienda', 'Tiendas', puntos.filter((p) => p.tipo === 'tienda').length],
                ['taller', 'Talleres', puntos.filter((p) => p.tipo === 'taller').length],
              ]}
            />
            <ul className="adm-lista-puntos">
              {lista.map((p) => (
                <li key={p.id}>
                  <button type="button" className={`adm-punto-tarjeta ${p.id === seleccion ? 'is-activo' : ''}`} onClick={() => elegir(p)} aria-pressed={p.id === seleccion}>
                    <span className={`adm-punto-tarjeta__icono ${p.tipo === 'taller' ? 'es-taller' : ''}`} aria-hidden="true">
                      <i className={`bi ${p.tipo === 'taller' ? 'bi-wrench-adjustable' : 'bi-shop'}`} />
                    </span>
                    <span className="adm-punto-tarjeta__texto">
                      <strong>
                        {p.nombre}
                        {esEjemplo(p) && <Pastilla color="ambar">Ejemplo</Pastilla>}
                        {!p.visible && <Pastilla color="gris">Oculto</Pastilla>}
                      </strong>
                      <span>{[p.tipo === 'taller' ? 'Taller aliado' : 'Tienda', p.ciudad, p.especialidades.join(', ')].filter(Boolean).join(' · ')}</span>
                    </span>
                  </button>
                </li>
              ))}
              {lista.length === 0 && <li className="adm-columna__vacia">No hay puntos de este tipo</li>}
            </ul>
          </aside>

          <div className="adm-form">
            <div className="adm-mapa">
              <MapContainer center={CENTRO} zoom={12} scrollWheelZoom>
                <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Encuadrar puntos={puntos} />
                <Centro alPedir={centroMapa} />
                {borrador && (
                  <ClicEnMapa
                    onClic={(coords) => {
                      poner('coords', coords);
                      setCae(Date.now());
                    }}
                  />
                )}
                {enMapa.map((p) => {
                  const activa = borrador && p.id === borrador.id;
                  return (
                    <Marker
                      key={`${p.id ?? 'nuevo'}-${activa ? cae : 0}`}
                      position={p.coords}
                      icon={gota(p.tipo, activa, activa && cae > 0)}
                      title={p.nombre || 'Punto nuevo'}
                      eventHandlers={{ click: () => p.id !== null && elegir(p) }}
                    />
                  );
                })}
              </MapContainer>
              <div className="adm-mapa__leyenda" aria-hidden="true">
                <span>
                  <i className="adm-leyenda-punto" /> Tienda
                </span>
                <span>
                  <i className="adm-leyenda-punto es-taller" /> Taller
                </span>
              </div>
              {borrador && <div className="adm-mapa__ayuda">Haz clic en el mapa para mover el punto</div>}
            </div>

            {borrador ? (
              <form className={`adm-tarjeta adm-seccion ${claseTemblor}`} onSubmit={(e) => (e.preventDefault(), guardar())} noValidate>
                <div className="adm-seccion__cabeza">
                  <h2 className="adm-seccion__titulo">{borrador.id === null ? 'Punto nuevo' : 'Editar punto'}</h2>
                  <span className="adm-coords">
                    LAT {borrador.coords[0].toFixed(5)} · LNG {borrador.coords[1].toFixed(5)}
                  </span>
                </div>
                <FilaSwitch titulo="Visible en el mapa" nota="Si lo apagas, no sale en la tienda." activo={borrador.visible} onCambiar={(v) => poner('visible', v)} />
                <div className="adm-rejilla">
                  <Campo etiqueta="Nombre" error={errores.nombre}>
                    {({ id, describe, invalido }) => <input id={id} className="adm-input" value={borrador.nombre} onChange={(e) => poner('nombre', e.target.value)} aria-invalid={invalido} aria-describedby={describe} />}
                  </Campo>
                  <div className="adm-campo">
                    <div className="adm-campo__cabeza">
                      <span className="adm-campo__etiqueta">Tipo</span>
                    </div>
                    <Segmentado etiqueta="Tipo de punto" valor={borrador.tipo} onCambiar={(v) => poner('tipo', v)} opciones={[['tienda', 'Tienda'], ['taller', 'Taller aliado']]} />
                  </div>
                  <Campo etiqueta="Ciudad">
                    {({ id }) => <input id={id} className="adm-input" value={borrador.ciudad} onChange={(e) => poner('ciudad', e.target.value)} />}
                  </Campo>
                  <Campo etiqueta="Dirección" pendiente={!borrador.direccion.trim()}>
                    {({ id }) => <input id={id} className="adm-input" value={borrador.direccion} onChange={(e) => poner('direccion', e.target.value)} />}
                  </Campo>
                </div>
                <Campo etiqueta="Especialidades">
                  {({ id }) => (
                    <div className="adm-form" style={{ gap: 10 }}>
                      {borrador.especialidades.length > 0 && (
                        <div className="adm-chips">
                          {borrador.especialidades.map((e) => (
                            <Chip key={e} suave activo quitar onClick={() => poner('especialidades', borrador.especialidades.filter((x) => x !== e))} aria-label={`Quitar ${e}`}>
                              {e}
                            </Chip>
                          ))}
                        </div>
                      )}
                      <div className="adm-fila-agregar">
                        <input
                          id={id}
                          className="adm-input"
                          value={especialidad}
                          onChange={(e) => setEspecialidad(e.target.value)}
                          placeholder="Agregar… (Frenos, Motor…)"
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), agregarEspecialidad())}
                        />
                        <button type="button" className="adm-btn adm-btn--sec" onClick={agregarEspecialidad}>
                          Agregar
                        </button>
                      </div>
                    </div>
                  )}
                </Campo>
                <div className="adm-chips" style={{ justifyContent: 'flex-end' }}>
                  {borrador.id !== null && (
                    <button type="button" className="adm-btn adm-btn--peligro" onClick={() => setBorrar(true)} style={{ marginRight: 'auto' }}>
                      <i className="bi bi-trash3" aria-hidden="true" /> Borrar punto
                    </button>
                  )}
                  <button
                    type="button"
                    className="adm-btn adm-btn--sec"
                    disabled={!sucio || guardando}
                    onClick={() => {
                      if (borrador.id === null) {
                        setSeleccion(puntos[0]?.id ?? null);
                        setBorrador(puntos[0] ?? null);
                      } else setBorrador(original);
                      setErrores({});
                    }}
                  >
                    Descartar
                  </button>
                  <button type="submit" className="adm-btn adm-btn--rojo" disabled={!sucio || guardando}>
                    {guardando && <Cargando />} Guardar punto
                  </button>
                </div>
              </form>
            ) : (
              <div className="adm-tarjeta adm-vacio">
                <i className="bi bi-geo-alt" aria-hidden="true" />
                <h3>Sin puntos</h3>
                <p>Agrega la tienda y los talleres aliados para que salgan en el mapa.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {borrar && (
        <Confirmar
          titulo={`¿Borrar “${borrador.nombre}”?`}
          texto="Se quita del mapa de la tienda. No se puede deshacer."
          ocupado={guardando}
          onSi={confirmarBorrar}
          onNo={() => setBorrar(false)}
        />
      )}
    </>
  );
}
