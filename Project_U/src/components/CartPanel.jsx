import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { formatearPrecio } from '../utils/formato';
import { enlaceWhatsApp, TIENDA } from '../config/tienda';
import { useDialogo } from './useDialogo';
import '../styles/capas.css';

// Si el servidor guardó el pedido, el mensaje sale de lo que él respondió
// (nombres, precios y total de la base), no de lo que tiene el navegador:
// así nadie puede mandar un WhatsApp con precios cambiados desde su equipo.
// La tienda confirma siempre con el número de pedido en el panel.
const mensajePedido = (items, total, { numero, nombre } = {}) =>
  [
    `Hola ${TIENDA.nombre}, ${nombre ? `soy ${nombre} y ` : ''}quiero hacer este pedido${numero ? ` (Pedido #${String(numero).padStart(4, '0')})` : ''}:`,
    ...items.map((i) => `• ${i.cantidad} × ${i.nombre} (${formatearPrecio(i.precio * i.cantidad)})`),
    `Total: ${formatearPrecio(total)}`,
    ...(numero ? [] : ['(Sin número de pedido: los precios se confirman con la tienda)']),
  ].join('\n');

// Guarda el pedido en el servidor (lo ve el panel /admin/pedidos). Si falla,
// el pedido se manda igual por WhatsApp, sin número.
async function guardarPedido(items, cliente) {
  try {
    const respuesta = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lineas: items.map((i) => ({ id: i.id, cantidad: i.cantidad })),
        clienteNombre: cliente.nombre,
        clienteTelefono: cliente.celular,
      }),
    });
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) return { error: datos.error, campo: datos.campo };
    return { pedido: datos.pedido };
  } catch {
    return {};
  }
}

export default function CartPanel() {
  const { abierto } = useCart();
  return abierto ? <Panel /> : null;
}

function Panel() {
  const { items, totalUnidades, totalPrecio, cerrar, cambiarCantidad, restar, quitar, vaciar } = useCart();
  const caja = useRef(null);
  useDialogo(true, cerrar, caja);
  const enlacePedido = enlaceWhatsApp(mensajePedido(items, totalPrecio));
  const [paso, setPaso] = useState('carrito');
  const [cliente, setCliente] = useState({ nombre: '', celular: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [totalCambio, setTotalCambio] = useState(null);

  const celularValido = !cliente.celular.trim() || /^3\d{9}$/.test(cliente.celular.replace(/\D/g, ''));

  const enviar = async (e) => {
    e.preventDefault();
    if (!celularValido) {
      setError('Un celular de Colombia tiene 10 dígitos y empieza por 3');
      return;
    }
    // La pestaña se abre ya (si se abre después de esperar al servidor, el
    // navegador la bloquea) y se le pone la dirección cuando está el número.
    const pestana = window.open('', '_blank');
    setEnviando(true);
    const r = await guardarPedido(items, cliente);
    if (r.error && r.campo === 'lineas') {
      pestana?.close();
      setEnviando(false);
      setError(`${r.error}. Revisa el carrito.`);
      return;
    }
    const nombre = cliente.nombre.trim();
    const url = r.pedido
      ? enlaceWhatsApp(mensajePedido(r.pedido.lineas, r.pedido.total, { numero: r.pedido.id, nombre }))
      : enlaceWhatsApp(mensajePedido(items, totalPrecio, { nombre }));
    // Si un precio cambió desde que se abrió la página, se avisa el total real.
    setTotalCambio(r.pedido && r.pedido.total !== totalPrecio ? r.pedido.total : null);
    if (pestana) pestana.location.href = url;
    else window.location.href = url;
    setEnviando(false);
    setPaso('enviado');
    vaciar();
  };

  return (
    <div className="k-capa k-carrito-fondo" onMouseDown={(e) => e.target === e.currentTarget && cerrar()}>
      <aside ref={caja} className="k-carrito" role="dialog" aria-modal="true" aria-labelledby="carrito-titulo">
        <header className="k-carrito__cabeza">
          <div>
            <h2 id="carrito-titulo" className="k-carrito__titulo">
              Tu carrito
            </h2>
            <p className="k-carrito__mono">
              {totalUnidades} {totalUnidades === 1 ? 'producto' : 'productos'}
            </p>
          </div>
          <button type="button" className="k-capa__cerrar" onClick={cerrar} aria-label="Cerrar carrito">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        {paso === 'enviado' ? (
          <div className="k-carrito__vacio">
            <i className="bi bi-whatsapp" aria-hidden="true" />
            <p className="k-carrito__titulo">¡Pedido enviado!</p>
            <p>Termina de mandarlo en WhatsApp. Te respondemos para confirmar el envío.</p>
            {totalCambio !== null && (
              <p role="status">El precio de algún repuesto cambió. El total actualizado es {formatearPrecio(totalCambio)}.</p>
            )}
            <button type="button" className="k-capa__btn k-capa__btn--rojo" onClick={cerrar}>
              Listo
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="k-carrito__vacio">
            <i className="bi bi-cart-x" aria-hidden="true" />
            <p className="k-carrito__titulo">Está vacío</p>
            <p>Agrega repuestos para empezar tu pedido.</p>
            <Link to="/products" className="k-capa__btn k-capa__btn--rojo" onClick={cerrar}>
              Ver el catálogo
            </Link>
          </div>
        ) : (
          <>
            <ul className="k-carrito__lista">
              {items.map((item) => (
                <li key={item.id} className="k-carrito__linea">
                  <span className="k-carrito__foto">
                    <img src={item.imagen} alt="" />
                  </span>
                  <div className="k-carrito__datos">
                    <Link to={`/producto/${item.id}`} onClick={cerrar} className="k-carrito__nombre">
                      {item.nombre}
                    </Link>
                    <span className="k-carrito__unidad">{formatearPrecio(item.precio)} c/u</span>
                    <div className="k-carrito__fila">
                      <div className="k-contador-cant">
                        <button type="button" onClick={() => restar(item.id)} aria-label={`Quitar una unidad de ${item.nombre}`}>
                          −
                        </button>
                        <span aria-live="polite">{item.cantidad}</span>
                        <button type="button" onClick={() => cambiarCantidad(item.id, item.cantidad + 1)} aria-label={`Agregar una unidad de ${item.nombre}`}>
                          +
                        </button>
                      </div>
                      <strong>{formatearPrecio(item.precio * item.cantidad)}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="k-carrito__quitar"
                    onClick={() => quitar(item.id)}
                    aria-label={`Quitar ${item.nombre} del carrito`}
                  >
                    <i className="bi bi-trash3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>

            <footer className="k-carrito__pie">
              <div className="k-carrito__total">
                <span>Subtotal</span>
                <strong>{formatearPrecio(totalPrecio)}</strong>
              </div>
              <div className="k-carrito__envio">
                <span>Envío</span>
                <span>Se calcula al confirmar</span>
              </div>
              {enlacePedido && paso === 'datos' ? (
                <form className="k-carrito__datos-cliente" onSubmit={enviar} noValidate>
                  <label>
                    Tu nombre
                    <input
                      value={cliente.nombre}
                      onChange={(e) => setCliente((c) => ({ ...c, nombre: e.target.value.slice(0, 80) }))}
                      autoComplete="name"
                      data-autofocus
                    />
                  </label>
                  <label>
                    Tu celular <span>(opcional)</span>
                    <input
                      value={cliente.celular}
                      onChange={(e) => {
                        setCliente((c) => ({ ...c, celular: e.target.value.slice(0, 16) }));
                        setError('');
                      }}
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="300 123 4567"
                      aria-invalid={!celularValido}
                      aria-describedby="carrito-celular-ayuda"
                    />
                  </label>
                  <p id="carrito-celular-ayuda" className={error ? 'is-error' : ''} role={error ? 'alert' : undefined}>
                    {error || 'Solo para avisarte cómo va tu pedido.'}
                  </p>
                  <button type="submit" className="k-capa__btn k-capa__btn--whatsapp" disabled={enviando}>
                    <i className="bi bi-whatsapp" aria-hidden="true" /> {enviando ? 'Abriendo WhatsApp…' : `Enviar pedido · ${formatearPrecio(totalPrecio)}`}
                  </button>
                  <button type="button" className="k-capa__btn k-capa__btn--texto" onClick={() => setPaso('carrito')}>
                    ← Volver al carrito
                  </button>
                </form>
              ) : enlacePedido ? (
                <button type="button" className="k-capa__btn k-capa__btn--whatsapp" onClick={() => setPaso('datos')}>
                  <i className="bi bi-whatsapp" aria-hidden="true" /> Pedir por WhatsApp · {formatearPrecio(totalPrecio)}
                </button>
              ) : (
                <button
                  type="button"
                  className="k-capa__btn k-capa__btn--whatsapp"
                  disabled
                  title="Falta el número de WhatsApp en src/config/tienda.js"
                >
                  <i className="bi bi-whatsapp" aria-hidden="true" /> Pedido por WhatsApp (falta el número)
                </button>
              )}
              {paso !== 'datos' && (
              <div className="k-carrito__acciones">
                <button type="button" className="k-capa__btn k-capa__btn--borde" onClick={cerrar}>
                  Seguir comprando
                </button>
                <button type="button" className="k-capa__btn k-capa__btn--texto" onClick={vaciar}>
                  Vaciar
                </button>
              </div>
              )}
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
