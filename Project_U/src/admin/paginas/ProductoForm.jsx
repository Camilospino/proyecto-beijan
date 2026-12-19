import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import ProductCard from '../../components/catalogo/ProductCard';
import { MODELOS_POR_MARCA } from '../../data/motos';
import { api } from '../api';
import { useAdmin } from '../datos';
import { useToast } from '../toast';
import {
  BarraGuardar,
  BotonLink,
  Campo,
  Chip,
  ConPrefijo,
  Confirmar,
  FilaSwitch,
  Pastilla,
  Segmentado,
  Topbar,
  useCambiosSinGuardar,
  useTemblor,
} from '../ui';
import { soloDigitos } from '../util';

const VACIO = {
  nombre: '',
  descripcion: '',
  categoria: '',
  marca: '',
  posicion: '',
  precio: '',
  precioAntes: '',
  etiqueta: null,
  destacado: false,
  marcaMoto: [],
  modelo: [],
  cilindraje: '',
  transmision: 'Manual',
  lado: 'No aplica',
  disponible: true,
  visible: true,
};

const aBorrador = (p) => ({
  ...VACIO,
  ...Object.fromEntries(Object.keys(VACIO).map((k) => [k, p[k] ?? VACIO[k]])),
  precio: String(p.precio ?? ''),
  precioAntes: p.precioAntes ? String(p.precioAntes) : '',
});

// Lo que se ve en la vista previa mientras no hay foto.
const SIN_FOTO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23c4c8cf'%3E%3Cpath d='M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v8.6l3.3-3.3a1 1 0 0 1 1.4 0l2.8 2.8 1.8-1.8a1 1 0 0 1 1.4 0L19 16.6V7zm9.5 3a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z'/%3E%3C/svg%3E";

const MODELOS_CONOCIDOS = new Set(Object.values(MODELOS_POR_MARCA).flat());

// Recorta al cuadrado (centrado, según el zoom), reduce a 1000px y pasa a WebP.
async function prepararFoto(src, zoom) {
  const img = await new Promise((ok, mal) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => ok(i);
    i.onerror = () => mal(new Error('No se pudo leer la foto'));
    i.src = src;
  });
  const lado = Math.min(img.naturalWidth, img.naturalHeight) / zoom;
  const salida = Math.min(1000, Math.round(lado));
  const lienzo = document.createElement('canvas');
  lienzo.width = salida;
  lienzo.height = salida;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, salida, salida);
  ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, salida, salida);
  return new Promise((ok, mal) =>
    lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('No se pudo convertir la foto'))), 'image/webp', 0.85),
  );
}

export default function ProductoForm() {
  const { id } = useParams();
  const nuevo = !id;
  const { productos, categorias, ponerProducto, quitarProducto, conGuardado } = useAdmin();
  const original = nuevo ? null : productos.find((p) => p.id === Number(id));
  const navegar = useNavigate();
  const avisar = useToast();
  const temblor = useTemblor();

  const [inicial, setInicial] = useState(() => (original ? aBorrador(original) : VACIO));
  const [b, setB] = useState(inicial);
  // Foto: archivo nuevo (url local) o la guardada; quitada = se pidió quitarla.
  const [foto, setFoto] = useState({ url: original?.imagen ?? null, archivo: false, quitada: false });
  const [zoom, setZoom] = useState(1);
  const [encima, setEncima] = useState(false);
  const [errores, setErrores] = useState({});
  const [claseTemblor, setClaseTemblor] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [borrar, setBorrar] = useState(false);
  const [otroModelo, setOtroModelo] = useState('');
  const elegirArchivo = useRef(null);

  // Liberar la url local de la foto elegida al cambiarla o al salir.
  useEffect(() => () => foto.archivo && URL.revokeObjectURL(foto.url), [foto]);

  const fotoCambio = foto.archivo || foto.quitada || zoom !== 1;
  const sucio = useMemo(() => JSON.stringify(b) !== JSON.stringify(inicial) || fotoCambio, [b, inicial, fotoCambio]);
  useCambiosSinGuardar(sucio && !guardando);

  const marcas = useMemo(
    () => [...new Set([...Object.keys(MODELOS_POR_MARCA), ...productos.flatMap((p) => p.marcaMoto)])],
    [productos],
  );

  if (!nuevo && !original) return <Navigate to="/admin/productos" replace />;

  const poner = (campo, valor) => {
    setB((x) => ({ ...x, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };
  const alternarEn = (campo, valor) =>
    poner(campo, b[campo].includes(valor) ? b[campo].filter((v) => v !== valor) : [...b[campo], valor]);

  const precio = Number(b.precio) || 0;
  const antes = Number(b.precioAntes) || 0;
  const enOferta = b.etiqueta === 'oferta';
  const descuentoPct = antes > precio && precio > 0 ? Math.round((1 - precio / antes) * 100) : 0;

  const cambiarOferta = (activa) => {
    if (activa) {
      setB((x) => ({
        ...x,
        etiqueta: 'oferta',
        precioAntes: x.precioAntes || (precio ? String(Math.ceil((precio * 1.15) / 1000) * 1000) : ''),
      }));
    } else {
      setB((x) => ({ ...x, etiqueta: x.etiqueta === 'oferta' ? null : x.etiqueta, precioAntes: '' }));
    }
  };

  const tomarArchivo = (archivo) => {
    if (!archivo) return;
    if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) {
      setErrores((e) => ({ ...e, imagen: 'La foto debe ser JPG, PNG o WebP' }));
      return;
    }
    setFoto({ url: URL.createObjectURL(archivo), archivo: true, quitada: false });
    setZoom(1);
    setErrores((e) => ({ ...e, imagen: undefined }));
  };

  const validar = () => {
    const e = {};
    if (!b.nombre.trim()) e.nombre = 'Escribe el nombre del repuesto';
    if (!b.categoria) e.categoria = 'Elige una categoría';
    if (!precio) e.precio = 'Escribe el precio';
    if (b.precioAntes && antes <= precio) e.precioAntes = 'Debe ser mayor que el precio actual';
    if (b.descripcion.length > 240) e.descripcion = 'Máximo 240 caracteres';
    if (nuevo && !foto.url) e.imagen = 'Sube una foto del repuesto';
    return e;
  };

  const guardar = async () => {
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length) {
      setClaseTemblor(temblor());
      avisar('Revisa los campos marcados en rojo', { tipo: 'error' });
      return;
    }
    const datos = {
      ...b,
      nombre: b.nombre.trim(),
      precio,
      precioAntes: b.precioAntes ? antes : null,
      etiqueta: b.etiqueta || null,
    };
    setGuardando(true);
    try {
      let producto = await conGuardado(async () => {
        if (nuevo) return (await api('POST', '/admin/productos', datos)).producto;
        const cambios = foto.quitada && !foto.archivo ? { ...datos, imagen: null } : datos;
        return (await api('PATCH', `/admin/productos/${original.id}`, cambios)).producto;
      });
      if (foto.url && (foto.archivo || zoom !== 1)) {
        const blob = await prepararFoto(foto.url, zoom);
        producto = await conGuardado(
          async () => (await api('POST', `/admin/productos/${producto.id}/foto`, null, { binario: blob })).producto,
        );
      }
      ponerProducto(producto);
      const limpio = aBorrador(producto);
      setInicial(limpio);
      setB(limpio);
      setFoto({ url: producto.imagen, archivo: false, quitada: false });
      setZoom(1);
      if (nuevo) {
        avisar(`Creaste ${producto.nombre}`);
        navegar(`/admin/productos/${producto.id}`, { replace: true });
      } else {
        avisar('Guardado · ya se ve en la tienda');
      }
    } catch (error) {
      if (error.campo) setErrores((x) => ({ ...x, [error.campo]: error.message }));
      setClaseTemblor(temblor());
      avisar(error.message, { tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const descartar = () => {
    setB(inicial);
    setFoto({ url: original?.imagen ?? null, archivo: false, quitada: false });
    setZoom(1);
    setErrores({});
  };

  const confirmarBorrar = async () => {
    setGuardando(true);
    try {
      await conGuardado(() => api('DELETE', `/admin/productos/${original.id}`));
      setInicial(b);
      quitarProducto(original.id);
      avisar(`Borraste ${original.nombre}`);
      navegar('/admin/productos', { replace: true });
    } catch (error) {
      avisar(error.message, { tipo: 'error' });
      setGuardando(false);
      setBorrar(false);
    }
  };

  const modelosSueltos = b.modelo.filter((m) => !MODELOS_CONOCIDOS.has(m));
  const previa = {
    id: original?.id ?? 0,
    nombre: b.nombre || 'Nombre del repuesto',
    precio: precio || 0,
    precioAntes: antes > precio ? antes : null,
    imagen: foto.url ?? SIN_FOTO,
    categoria: b.categoria,
    marca: b.marca || 'Marca',
    marcaMoto: b.marcaMoto,
    etiqueta: b.etiqueta,
    disponible: b.disponible,
  };

  return (
    <>
      <Topbar ruta={nuevo ? 'PRODUCTOS / NUEVO' : 'PRODUCTOS / EDITAR'} titulo={nuevo ? 'Nuevo repuesto' : original.nombre}>
        <BotonLink to="/admin/productos">← Volver a productos</BotonLink>
      </Topbar>

      <div className="adm-pagina">
        <div className="adm-dos-columnas">
          <form className={`adm-form adm-entra ${claseTemblor}`} onSubmit={(e) => e.preventDefault()} noValidate>
            {/* 1. Foto */}
            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-foto">
              <h2 id="sec-foto" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">1</span>Foto
              </h2>
              <div className="adm-foto">
                <div
                  role="button"
                  tabIndex={0}
                  className={`adm-foto__zona ${foto.url ? 'tiene-foto' : ''} ${encima ? 'is-encima' : ''} ${errores.imagen ? 'is-error' : ''}`}
                  onClick={() => elegirArchivo.current?.click()}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), elegirArchivo.current?.click())}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setEncima(true);
                  }}
                  onDragLeave={() => setEncima(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setEncima(false);
                    tomarArchivo(e.dataTransfer.files?.[0]);
                  }}
                  aria-label={foto.url ? 'Cambiar la foto' : 'Elegir una foto'}
                  aria-describedby="foto-ayuda"
                >
                  {foto.url ? (
                    <>
                      <img src={foto.url} alt="" style={{ transform: `scale(${zoom})` }} />
                      <span className="adm-foto__rejilla" aria-hidden="true" />
                    </>
                  ) : (
                    <span className="adm-foto__vacia">
                      <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
                      Arrastra una foto o haz clic para elegirla
                    </span>
                  )}
                </div>
                <input
                  ref={elegirArchivo}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    tomarArchivo(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <div className="adm-foto__controles">
                  <Campo etiqueta="Acercar" extra={`${Math.round(zoom * 100)}%`}>
                    {({ id: idZoom }) => (
                      <input
                        id={idZoom}
                        className="adm-rango"
                        type="range"
                        min="1"
                        max="1.6"
                        step="0.05"
                        value={zoom}
                        disabled={!foto.url}
                        onChange={(e) => setZoom(Number(e.target.value))}
                      />
                    )}
                  </Campo>
                  <div className="adm-chips">
                    <button type="button" className="adm-btn adm-btn--sec adm-btn--chico" onClick={() => elegirArchivo.current?.click()}>
                      <i className="bi bi-arrow-repeat" aria-hidden="true" /> {foto.url ? 'Cambiar foto' : 'Elegir foto'}
                    </button>
                    {foto.url && (
                      <button
                        type="button"
                        className="adm-btn adm-btn--peligro adm-btn--chico"
                        onClick={() => {
                          setFoto({ url: null, archivo: false, quitada: Boolean(original?.imagen) });
                          setZoom(1);
                        }}
                      >
                        Quitar foto
                      </button>
                    )}
                  </div>
                  {errores.imagen ? (
                    <p className="adm-campo__error" role="alert" id="foto-ayuda">
                      {errores.imagen}
                    </p>
                  ) : (
                    <p className="adm-campo__ayuda" id="foto-ayuda">
                      Usa una foto con fondo blanco: en la tienda el fondo se funde con la tarjeta.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 2. Datos */}
            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-datos">
              <h2 id="sec-datos" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">2</span>Datos
              </h2>
              <Campo etiqueta="Nombre" error={errores.nombre}>
                {({ id: i, describe, invalido }) => (
                  <input id={i} className="adm-input" value={b.nombre} onChange={(e) => poner('nombre', e.target.value)} maxLength={120} aria-invalid={invalido} aria-describedby={describe} />
                )}
              </Campo>
              <Campo etiqueta="Descripción" error={errores.descripcion} extra={`${b.descripcion.length}/240`}>
                {({ id: i, describe, invalido }) => (
                  <textarea id={i} value={b.descripcion} onChange={(e) => poner('descripcion', e.target.value.slice(0, 240))} aria-invalid={invalido} aria-describedby={describe} />
                )}
              </Campo>
              <div className={`adm-campo ${errores.categoria ? 'is-error' : ''}`}>
                <div className="adm-campo__cabeza">
                  <span className="adm-campo__etiqueta" id="cat-etiqueta">
                    Categoría
                  </span>
                </div>
                <div className="adm-chips" role="radiogroup" aria-labelledby="cat-etiqueta">
                  {categorias.map((c) => (
                    <Chip key={c.id} role="radio" aria-checked={b.categoria === c.id} aria-pressed={undefined} activo={b.categoria === c.id} onClick={() => poner('categoria', c.id)}>
                      {c.nombre}
                    </Chip>
                  ))}
                </div>
                {errores.categoria && (
                  <p className="adm-campo__error" role="alert">
                    {errores.categoria}
                  </p>
                )}
              </div>
              <div className="adm-rejilla">
                <Campo etiqueta="Marca del repuesto">
                  {({ id: i }) => <input id={i} className="adm-input" value={b.marca} onChange={(e) => poner('marca', e.target.value)} placeholder="Motul, Brembo…" />}
                </Campo>
                <Campo etiqueta="Posición">
                  {({ id: i }) => <input id={i} className="adm-input" value={b.posicion} onChange={(e) => poner('posicion', e.target.value)} placeholder="Motor, delantero…" />}
                </Campo>
              </div>
            </section>

            {/* 3. Precio y oferta */}
            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-precio">
              <h2 id="sec-precio" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">3</span>Precio y oferta
              </h2>
              <div className="adm-rejilla">
                <Campo etiqueta="Precio" error={errores.precio}>
                  {({ id: i, describe, invalido }) => (
                    <ConPrefijo prefijo="$">
                      <input id={i} className="adm-input" inputMode="numeric" value={b.precio ? Number(b.precio).toLocaleString('es-CO') : ''} onChange={(e) => poner('precio', soloDigitos(e.target.value).slice(0, 9))} aria-invalid={invalido} aria-describedby={describe} />
                    </ConPrefijo>
                  )}
                </Campo>
                <Campo
                  etiqueta="Precio antes de la oferta"
                  error={errores.precioAntes}
                  ayuda={descuentoPct ? <span className="adm-texto-verde">El cliente ve −{descuentoPct}% de descuento</span> : 'Déjalo vacío si no hay oferta.'}
                >
                  {({ id: i, describe, invalido }) => (
                    <ConPrefijo prefijo="$">
                      <input id={i} className="adm-input" inputMode="numeric" value={b.precioAntes ? Number(b.precioAntes).toLocaleString('es-CO') : ''} onChange={(e) => poner('precioAntes', soloDigitos(e.target.value).slice(0, 9))} aria-invalid={invalido} aria-describedby={describe} />
                    </ConPrefijo>
                  )}
                </Campo>
              </div>
              <div>
                <FilaSwitch titulo="En oferta" nota="Propone un precio anterior un 15% más alto y pone la etiqueta de oferta." activo={enOferta} onCambiar={cambiarOferta} rojo />
                <FilaSwitch
                  titulo="Etiqueta NUEVO"
                  nota={enOferta ? 'Si está en oferta, en la tienda se ve la de oferta.' : 'Sale una etiqueta “Nuevo” en la foto.'}
                  activo={b.etiqueta === 'nuevo'}
                  onCambiar={(v) => poner('etiqueta', v ? 'nuevo' : null)}
                  disabled={enOferta}
                  rojo
                />
                <FilaSwitch titulo="Destacado" nota="Sale primero en el catálogo y en la portada." activo={b.destacado} onCambiar={(v) => poner('destacado', v)} rojo />
              </div>
            </section>

            {/* 4. Le sirve a */}
            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-motos">
              <div className="adm-seccion__cabeza">
                <h2 id="sec-motos" className="adm-seccion__titulo">
                  <span className="adm-seccion__numero">4</span>Le sirve a
                </h2>
                <Pastilla color="gris">
                  {b.marcaMoto.length} {b.marcaMoto.length === 1 ? 'marca' : 'marcas'} · {b.modelo.length} {b.modelo.length === 1 ? 'modelo' : 'modelos'}
                </Pastilla>
              </div>
              <div className="adm-chips" role="group" aria-label="Marcas de moto">
                {marcas.map((m) => (
                  <Chip key={m} activo={b.marcaMoto.includes(m)} onClick={() => alternarEn('marcaMoto', m)}>
                    {m}
                  </Chip>
                ))}
              </div>
              {b.marcaMoto
                .filter((m) => MODELOS_POR_MARCA[m])
                .map((m) => (
                  <div key={m} className="adm-subbloque">
                    <p className="adm-mono">Modelos {m}</p>
                    <div className="adm-chips" role="group" aria-label={`Modelos ${m}`}>
                      {MODELOS_POR_MARCA[m].map((mod) => (
                        <Chip key={mod} suave activo={b.modelo.includes(mod)} onClick={() => alternarEn('modelo', mod)}>
                          {mod}
                        </Chip>
                      ))}
                    </div>
                  </div>
                ))}
              {modelosSueltos.length > 0 && (
                <div className="adm-subbloque">
                  <p className="adm-mono">Otros modelos (escritos a mano)</p>
                  <div className="adm-chips">
                    {modelosSueltos.map((mod) => (
                      <Chip key={mod} suave activo quitar onClick={() => alternarEn('modelo', mod)} aria-label={`Quitar ${mod}`}>
                        {mod}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}
              <Campo etiqueta="¿Otro modelo?">
                {({ id: i }) => (
                  <div className="adm-fila-agregar">
                    <input
                      id={i}
                      className="adm-input"
                      value={otroModelo}
                      onChange={(e) => setOtroModelo(e.target.value)}
                      placeholder="Ej.: Pulsar 180"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (otroModelo.trim() && !b.modelo.includes(otroModelo.trim())) poner('modelo', [...b.modelo, otroModelo.trim()]);
                          setOtroModelo('');
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="adm-btn adm-btn--sec"
                      onClick={() => {
                        if (otroModelo.trim() && !b.modelo.includes(otroModelo.trim())) poner('modelo', [...b.modelo, otroModelo.trim()]);
                        setOtroModelo('');
                      }}
                    >
                      Agregar
                    </button>
                  </div>
                )}
              </Campo>
              <div className="adm-rejilla">
                <Campo etiqueta="Cilindraje">
                  {({ id: i }) => <input id={i} className="adm-input" value={b.cilindraje} onChange={(e) => poner('cilindraje', e.target.value)} placeholder="150cc" />}
                </Campo>
                <div className="adm-campo">
                  <div className="adm-campo__cabeza">
                    <span className="adm-campo__etiqueta">Transmisión</span>
                  </div>
                  <Segmentado etiqueta="Transmisión" valor={b.transmision} onCambiar={(v) => poner('transmision', v)} opciones={['Manual', 'Automática', 'No aplica']} />
                </div>
              </div>
              <div className="adm-campo">
                <div className="adm-campo__cabeza">
                  <span className="adm-campo__etiqueta">Lado</span>
                </div>
                <Segmentado etiqueta="Lado" valor={b.lado} onCambiar={(v) => poner('lado', v)} opciones={['Izquierdo', 'Derecho', 'Ambos', 'No aplica']} />
              </div>
            </section>

            {/* 5. Disponibilidad */}
            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-estado">
              <h2 id="sec-estado" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">5</span>Disponibilidad
              </h2>
              <div>
                <FilaSwitch
                  titulo={b.disponible ? 'Disponible' : 'Agotado'}
                  nota={b.disponible ? 'Los clientes lo pueden agregar al carrito.' : 'Se ve en la tienda, pero no se puede agregar al carrito.'}
                  activo={b.disponible}
                  onCambiar={(v) => poner('disponible', v)}
                />
                <FilaSwitch
                  titulo={b.visible ? 'Visible en la tienda' : 'Oculto'}
                  nota={b.visible ? 'Sale en el catálogo y en la portada.' : 'No sale en la tienda. Lo sigues viendo aquí.'}
                  activo={b.visible}
                  onCambiar={(v) => poner('visible', v)}
                />
              </div>
            </section>

            {/* 6. Borrar */}
            {!nuevo && (
              <section className="adm-tarjeta adm-seccion adm-zona-peligro" aria-labelledby="sec-borrar">
                <h2 id="sec-borrar" className="adm-seccion__titulo">
                  Borrar repuesto
                </h2>
                <p>Si solo quieres que no salga en la tienda, mejor ocúltalo: así no pierdes los datos ni la foto.</p>
                <div>
                  <button type="button" className="adm-btn adm-btn--peligro" onClick={() => setBorrar(true)}>
                    <i className="bi bi-trash3" aria-hidden="true" /> Borrar repuesto
                  </button>
                </div>
              </section>
            )}
          </form>

          <aside className="adm-lado-fijo" aria-label="Vista previa">
            <p className="adm-mono adm-previa__etiqueta">Vista previa · así se ve en la tienda</p>
            <div className="adm-previa" style={{ '--zoom': zoom }}>
              <div className="k" inert>
                <ProductCard producto={previa} indice={0} onVistaRapida={() => {}} />
              </div>
              {!b.visible && <div className="adm-previa__velo">OCULTO</div>}
            </div>
            <div className="adm-tarjeta">
              <dl className="adm-estado-lista">
                <div>
                  <dt>Estado</dt>
                  <dd>
                    {!b.visible ? <Pastilla color="gris">Oculto</Pastilla> : !b.disponible ? <Pastilla color="rojo">Agotado</Pastilla> : <Pastilla color="verde">Visible</Pastilla>}
                  </dd>
                </div>
                <div>
                  <dt>Dirección</dt>
                  <dd className="adm-coords">{nuevo ? 'Se crea al guardar' : <a href={`/producto/${original.id}`} target="_blank" rel="noreferrer">/producto/{original.id} ↗</a>}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </div>

      <BarraGuardar
        visible={sucio || nuevo}
        texto={nuevo ? 'Repuesto nuevo sin guardar' : 'Cambios sin guardar'}
        textoGuardar={nuevo ? 'Crear repuesto' : 'Guardar cambios'}
        guardando={guardando}
        onGuardar={guardar}
        onDescartar={nuevo ? () => navegar('/admin/productos') : descartar}
      />

      {borrar && (
        <Confirmar
          titulo={`¿Borrar “${original.nombre}”?`}
          texto="Se borra de la tienda y de la base de datos, con su foto. No se puede deshacer."
          ocupado={guardando}
          onSi={confirmarBorrar}
          onNo={() => setBorrar(false)}
        />
      )}
    </>
  );
}
