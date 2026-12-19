import { formatearPrecio } from '../../utils/formato';
import { api } from '../api';
import { useAdmin } from '../datos';
import { useToast } from '../toast';
import { Topbar } from '../ui';
import { fechaRelativa } from '../util';

const COLUMNAS = [
  ['nuevo', 'Nuevos'],
  ['confirmado', 'Confirmados'],
  ['entregado', 'Entregados'],
  ['cancelado', 'Cancelados'],
];

const ACCIONES = {
  nuevo: [
    ['confirmado', 'Confirmar', 'rojo'],
    ['cancelado', 'Cancelar', 'sec'],
  ],
  confirmado: [
    ['entregado', 'Entregado', 'rojo'],
    ['cancelado', 'Cancelar', 'sec'],
  ],
  entregado: [],
  cancelado: [['nuevo', 'Reabrir', 'sec']],
};

const MENSAJES = { confirmado: 'confirmado', entregado: 'entregado', cancelado: 'cancelado', nuevo: 'reabierto' };

const numero = (id) => `#${String(id).padStart(4, '0')}`;

export default function Pedidos() {
  const { pedidos, cambiar, conGuardado } = useAdmin();
  const avisar = useToast();

  const mover = async (pedido, estado) => {
    const anterior = pedido.estado;
    const poner = (e) => cambiar('pedidos', (l) => l.map((p) => (p.id === pedido.id ? { ...p, estado: e } : p)));
    poner(estado);
    try {
      await conGuardado(() => api('PATCH', `/admin/pedidos/${pedido.id}`, { estado }));
      avisar(`Pedido ${numero(pedido.id)} ${MENSAJES[estado]}`);
    } catch (e) {
      poner(anterior);
      avisar(e.message, { tipo: 'error' });
    }
  };

  return (
    <>
      <Topbar ruta="PEDIDOS" titulo="Pedidos" />
      <div className="adm-pagina adm-entra">
        {pedidos.length === 0 && (
          <p className="adm-aviso adm-aviso--azul" style={{ marginBottom: 16 }}>
            <i className="bi bi-info-circle" aria-hidden="true" /> Aquí llega cada pedido cuando un cliente toca “Pedir por
            WhatsApp” en el carrito.
          </p>
        )}
        <div className="adm-tablero">
          {COLUMNAS.map(([estado, titulo]) => {
            const lista = pedidos.filter((p) => p.estado === estado);
            return (
              <section key={estado} className={`adm-columna adm-columna--${estado}`} aria-label={titulo}>
                <header className="adm-columna__cabeza">
                  <strong>{titulo}</strong>
                  <span className="adm-mono">{lista.length}</span>
                </header>
                {lista.length === 0 ? (
                  <div className="adm-columna__vacia">Sin pedidos</div>
                ) : (
                  lista.map((p) => (
                    <article key={p.id} className="adm-pedido">
                      <div className="adm-pedido__cabeza">
                        <strong>{numero(p.id)}</strong>
                        <span className="adm-mono" title={new Date(p.creado).toLocaleString('es-CO')}>
                          {fechaRelativa(p.creado)}
                        </span>
                      </div>
                      <p className="adm-pedido__cliente">
                        <i className="bi bi-person" aria-hidden="true" /> {p.clienteNombre || 'Sin nombre'}
                        {p.clienteTelefono && ` · +${p.clienteTelefono}`}
                      </p>
                      <ul className="adm-pedido__lineas">
                        {p.lineas.map((l) => (
                          <li key={l.producto_id}>
                            <span className="adm-placa">{l.imagen ? <img src={l.imagen} alt="" /> : <i className="bi bi-image" aria-hidden="true" />}</span>
                            <span>{l.nombre}</span>
                            <small>
                              {l.cantidad} × {formatearPrecio(l.precio)}
                            </small>
                          </li>
                        ))}
                      </ul>
                      {p.nota && <p className="adm-pedido__cliente">“{p.nota}”</p>}
                      <div className="adm-pedido__total">
                        <span>Total</span>
                        <span>{formatearPrecio(p.total)}</span>
                      </div>
                      <div className="adm-pedido__acciones">
                        {ACCIONES[p.estado].map(([destino, texto, color]) => (
                          <button key={destino} type="button" className={`adm-btn adm-btn--chico adm-btn--${color}`} onClick={() => mover(p, destino)}>
                            {texto}
                          </button>
                        ))}
                        {p.clienteTelefono && (
                          <a
                            className="adm-btn adm-btn--chico adm-btn--sec"
                            href={`https://wa.me/${p.clienteTelefono}?text=${encodeURIComponent(`Hola${p.clienteNombre ? ` ${p.clienteNombre}` : ''}, te escribimos de Beijian Parts por tu pedido ${numero(p.id)}.`)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <i className="bi bi-whatsapp" aria-hidden="true" /> Escribir al cliente
                          </a>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
