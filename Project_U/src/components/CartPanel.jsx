import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { formatearPrecio } from '../utils/formato';
import { enlaceWhatsApp, TIENDA } from '../config/tienda';
import { useDialogo } from './useDialogo';
import '../styles/capas.css';

const mensajePedido = (items, total) =>
  [
    `Hola ${TIENDA.nombre}, quiero hacer este pedido:`,
    ...items.map((i) => `• ${i.cantidad} × ${i.nombre} (${formatearPrecio(i.precio * i.cantidad)})`),
    `Total: ${formatearPrecio(total)}`,
  ].join('\n');

export default function CartPanel() {
  const { abierto } = useCart();
  return abierto ? <Panel /> : null;
}

function Panel() {
  const { items, totalUnidades, totalPrecio, cerrar, cambiarCantidad, restar, quitar, vaciar } = useCart();
  const caja = useRef(null);
  useDialogo(true, cerrar, caja);
  const enlacePedido = enlaceWhatsApp(mensajePedido(items, totalPrecio));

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

        {items.length === 0 ? (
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
              {enlacePedido ? (
                <a className="k-capa__btn k-capa__btn--whatsapp" href={enlacePedido} target="_blank" rel="noreferrer">
                  <i className="bi bi-whatsapp" aria-hidden="true" /> Pedir por WhatsApp · {formatearPrecio(totalPrecio)}
                </a>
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
              <div className="k-carrito__acciones">
                <button type="button" className="k-capa__btn k-capa__btn--borde" onClick={cerrar}>
                  Seguir comprando
                </button>
                <button type="button" className="k-capa__btn k-capa__btn--texto" onClick={vaciar}>
                  Vaciar
                </button>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
