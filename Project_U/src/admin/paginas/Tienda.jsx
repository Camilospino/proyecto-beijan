import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api';
import { useAdmin } from '../datos';
import { useToast } from '../toast';
import { BarraGuardar, Campo, ConPrefijo, FilaSwitch, Topbar, useCambiosSinGuardar, useTemblor } from '../ui';
import { soloDigitos, textoHorario } from '../util';

const CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_OK = /^https?:\/\/\S+$/i;

const aBorrador = (t) => ({
  nombre: t?.nombre ?? '',
  eslogan: t?.eslogan ?? '',
  // Se edita sin el 57 del principio.
  whatsapp: (t?.whatsapp ?? '').replace(/^57/, ''),
  correo: t?.correo ?? '',
  telefono: t?.telefono ?? '',
  direccion: t?.direccion ?? '',
  horario: t?.horario ?? [],
  facebook: t?.redes?.facebook ?? '',
  instagram: t?.redes?.instagram ?? '',
  youtube: t?.redes?.youtube ?? '',
  aviso: t?.aviso?.texto ?? '',
  avisoVisible: Boolean(t?.aviso?.visible),
});

export default function Tienda() {
  const { tienda, cambiar, conGuardado } = useAdmin();
  const avisar = useToast();
  const temblor = useTemblor();
  const { hash } = useLocation();
  const [inicial, setInicial] = useState(() => aBorrador(tienda));
  const [b, setB] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [claseTemblor, setClaseTemblor] = useState('');
  const [guardando, setGuardando] = useState(false);

  const sucio = useMemo(() => JSON.stringify(b) !== JSON.stringify(inicial), [b, inicial]);
  useCambiosSinGuardar(sucio && !guardando);

  // /admin/tienda#whatsapp pone el foco en ese campo.
  useEffect(() => {
    if (!hash) return;
    const campo = document.getElementById(`tienda-${hash.slice(1)}`);
    campo?.scrollIntoView({ block: 'center' });
    campo?.focus({ preventScroll: true });
  }, [hash]);

  const poner = (campo, valor) => {
    setB((x) => ({ ...x, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };
  const ponerHorario = (i, campo, valor) => poner('horario', b.horario.map((h, j) => (j === i ? { ...h, [campo]: valor } : h)));

  const wa = soloDigitos(b.whatsapp);
  const waValido = /^3\d{9}$/.test(wa);

  const validar = () => {
    const e = {};
    if (!b.nombre.trim()) e.nombre = 'Escribe el nombre de la tienda';
    if (wa && !waValido) e.whatsapp = 'Un celular de Colombia tiene 10 dígitos y empieza por 3';
    if (b.correo && !CORREO.test(b.correo.trim())) e.correo = 'Ese correo no parece válido';
    for (const red of ['facebook', 'instagram', 'youtube']) {
      if (b[red] && !URL_OK.test(b[red].trim())) e[red] = 'Pega la dirección completa, empezando por https://';
    }
    b.horario.forEach((h, i) => {
      if (!h.dias.trim()) e[`horario.${i}.dias`] = 'Escribe los días';
      else if (!h.abre || !h.cierra || h.cierra <= h.abre) e[`horario.${i}.cierra`] = 'Debe cerrar después de abrir';
    });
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
    setGuardando(true);
    try {
      const { tienda: nueva } = await conGuardado(() =>
        api('PUT', '/admin/tienda', {
          nombre: b.nombre,
          eslogan: b.eslogan,
          whatsapp: wa ? `57${wa}` : '',
          correo: b.correo.trim(),
          telefono: b.telefono,
          direccion: b.direccion,
          horario: b.horario.map((h) => ({ ...h, dias: h.dias.trim() })),
          redes: { facebook: b.facebook.trim(), instagram: b.instagram.trim(), youtube: b.youtube.trim() },
          aviso: { texto: b.aviso.trim(), visible: b.avisoVisible },
        }),
      );
      cambiar('tienda', () => nueva);
      const limpio = aBorrador(nueva);
      setInicial(limpio);
      setB(limpio);
      avisar('Guardado · la tienda ya tiene los datos nuevos');
    } catch (error) {
      if (error.campo) setErrores((x) => ({ ...x, [error.campo]: error.message }));
      setClaseTemblor(temblor());
      avisar(error.message, { tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const texto = (campo, etiqueta, props = {}) => (
    <Campo etiqueta={etiqueta} error={errores[campo]} pendiente={['correo', 'telefono', 'direccion'].includes(campo) && !b[campo].trim()} id={`tienda-${campo}`} ancho={props.ancho}>
      {({ id, describe, invalido }) => (
        <input id={id} className="adm-input" value={b[campo]} onChange={(e) => poner(campo, e.target.value)} aria-invalid={invalido} aria-describedby={describe} {...props.input} />
      )}
    </Campo>
  );

  return (
    <>
      <Topbar ruta="DATOS DE LA TIENDA" titulo="Datos de la tienda" />
      <div className="adm-pagina">
        <div className="adm-dos-columnas">
          <form className={`adm-form adm-entra ${claseTemblor}`} onSubmit={(e) => e.preventDefault()} noValidate>
            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-wa">
              <h2 id="sec-wa" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">1</span>WhatsApp
              </h2>
              <Campo
                etiqueta="Número de WhatsApp"
                id="tienda-whatsapp"
                error={errores.whatsapp}
                pendiente={!wa}
                ayuda={
                  waValido ? (
                    <span className="adm-texto-verde">✓ Los clientes escribirán a wa.me/57{wa}</span>
                  ) : (
                    'Mientras esté vacío, el botón flotante y el “Pedir por WhatsApp” del carrito quedan apagados.'
                  )
                }
              >
                {({ id, describe, invalido }) => (
                  <ConPrefijo prefijo="🇨🇴 +57">
                    <input id={id} className="adm-input" inputMode="tel" value={b.whatsapp} onChange={(e) => poner('whatsapp', e.target.value.slice(0, 16))} placeholder="300 123 4567" aria-invalid={invalido} aria-describedby={describe} />
                  </ConPrefijo>
                )}
              </Campo>
            </section>

            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-contacto">
              <h2 id="sec-contacto" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">2</span>Tienda y contacto
              </h2>
              <div className="adm-rejilla">
                {texto('nombre', 'Nombre de la tienda')}
                {texto('eslogan', 'Eslogan')}
                {texto('correo', 'Correo', { input: { type: 'email', inputMode: 'email' } })}
                {texto('telefono', 'Teléfono', { input: { inputMode: 'tel' } })}
                {texto('direccion', 'Dirección de la tienda principal', { ancho: true })}
              </div>
            </section>

            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-horario">
              <h2 id="sec-horario" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">3</span>Horario
              </h2>
              <div className="adm-horario">
                {b.horario.map((h, i) => (
                  <div key={i} className="adm-horario__fila">
                    <Campo etiqueta="Días" error={errores[`horario.${i}.dias`]}>
                      {({ id }) => <input id={id} className="adm-input" value={h.dias} onChange={(e) => ponerHorario(i, 'dias', e.target.value)} placeholder="Lun a Vie" />}
                    </Campo>
                    <Campo etiqueta="Abre">
                      {({ id }) => <input id={id} className="adm-input" type="time" value={h.abre} onChange={(e) => ponerHorario(i, 'abre', e.target.value)} />}
                    </Campo>
                    <Campo etiqueta="Cierra" error={errores[`horario.${i}.cierra`]}>
                      {({ id }) => <input id={id} className="adm-input" type="time" value={h.cierra} onChange={(e) => ponerHorario(i, 'cierra', e.target.value)} />}
                    </Campo>
                    <button type="button" className="adm-icono" onClick={() => poner('horario', b.horario.filter((_, j) => j !== i))} aria-label={`Quitar el horario de ${h.dias || 'esta fila'}`}>
                      <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
              <div>
                <button type="button" className="adm-btn adm-btn--sec" onClick={() => poner('horario', [...b.horario, { dias: '', abre: '08:00', cierra: '18:00' }])}>
                  <i className="bi bi-plus-lg" aria-hidden="true" /> Agregar horario
                </button>
              </div>
            </section>

            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-redes">
              <h2 id="sec-redes" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">4</span>Redes sociales
              </h2>
              <div className="adm-rejilla">
                {texto('facebook', 'Facebook', { input: { type: 'url', placeholder: 'https://facebook.com/…' } })}
                {texto('instagram', 'Instagram', { input: { type: 'url', placeholder: 'https://instagram.com/…' } })}
                {texto('youtube', 'YouTube', { input: { type: 'url', placeholder: 'https://youtube.com/…' } })}
              </div>
            </section>

            <section className="adm-tarjeta adm-seccion" aria-labelledby="sec-aviso">
              <h2 id="sec-aviso" className="adm-seccion__titulo">
                <span className="adm-seccion__numero">5</span>Aviso en la tienda
              </h2>
              <p className="adm-texto-2">
                Una franja arriba de todas las páginas. Sirve para promociones, envíos o días que no abren.
              </p>
              <Campo etiqueta="Texto del aviso" error={errores.aviso} extra={`${b.aviso.length}/140`} id="tienda-aviso">
                {({ id, describe, invalido }) => (
                  <input
                    id={id}
                    className="adm-input"
                    value={b.aviso}
                    maxLength={140}
                    placeholder="Ej.: Envío gratis en Cartagena por compras desde $100.000"
                    onChange={(e) => poner('aviso', e.target.value)}
                    aria-invalid={invalido}
                    aria-describedby={describe}
                  />
                )}
              </Campo>
              <FilaSwitch
                titulo="Mostrar el aviso"
                nota={b.avisoVisible ? 'Se ve en la tienda' : 'Apagado: el texto queda guardado'}
                activo={b.avisoVisible}
                onCambiar={(v) => poner('avisoVisible', v)}
              />
              {b.aviso.trim() && (
                <div className={`adm-aviso-previa ${b.avisoVisible ? '' : 'is-apagado'}`} aria-hidden="true">
                  <i className="bi bi-megaphone" /> {b.aviso}
                </div>
              )}
            </section>
          </form>

          <aside className="adm-lado-fijo" aria-label="Vista previa">
            <p className="adm-mono">Vista previa · contacto del pie de página</p>
            <div className="adm-tarjeta adm-pie-previa">
              <div className="adm-pie-previa__marca">
                <img src="/image/beijian2.0.png" alt="" width="44" height="26" />
                {b.nombre || 'Nombre de la tienda'}
              </div>
              {b.eslogan && <p className="adm-texto-2">{b.eslogan}</p>}
              <ul>
                <li>
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  {b.direccion || <span className="adm-marcador">[DIRECCIÓN DE LA TIENDA]</span>}
                </li>
                <li>
                  <i className="bi bi-envelope" aria-hidden="true" />
                  {b.correo || <span className="adm-marcador">[CORREO]</span>}
                </li>
                <li>
                  <i className="bi bi-telephone" aria-hidden="true" />
                  {b.telefono || <span className="adm-marcador">[TELÉFONO]</span>}
                </li>
                {b.horario.map((h, i) => (
                  <li key={i}>
                    <i className="bi bi-clock" aria-hidden="true" />
                    {h.dias ? textoHorario(h) : <span className="adm-marcador">[DÍAS]</span>}
                  </li>
                ))}
              </ul>
              <span className={`adm-wa ${waValido ? '' : 'is-apagado'}`}>
                <i className="bi bi-whatsapp" aria-hidden="true" />
                {waValido ? 'Escribir por WhatsApp' : 'WhatsApp apagado (falta el número)'}
              </span>
            </div>
          </aside>
        </div>
      </div>

      <BarraGuardar visible={sucio} guardando={guardando} onGuardar={guardar} onDescartar={() => (setB(inicial), setErrores({}))} />
    </>
  );
}
