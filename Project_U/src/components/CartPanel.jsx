import { Button, Offcanvas } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { formatearPrecio } from '../utils/formato';
import { enlaceWhatsApp, TIENDA } from '../config/tienda';

const mensajePedido = (items, total) =>
  [
    `Hola ${TIENDA.nombre}, quiero hacer este pedido:`,
    ...items.map((i) => `• ${i.cantidad} × ${i.nombre} (${formatearPrecio(i.precio * i.cantidad)})`),
    `Total: ${formatearPrecio(total)}`,
  ].join('\n');

export default function CartPanel() {
  const { items, totalPrecio, abierto, cerrar, cambiarCantidad, quitar, vaciar } = useCart();
  const enlacePedido = enlaceWhatsApp(mensajePedido(items, totalPrecio));

  return (
    <Offcanvas show={abierto} onHide={cerrar} placement="end" className="panel-carrito">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>
          <i className="bi bi-cart3 me-2" aria-hidden="true" />
          Tu carrito
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">
        {items.length === 0 ? (
          <div className="text-center my-auto">
            <i className="bi bi-cart-x display-4 text-body-tertiary" aria-hidden="true" />
            <h5 className="mt-3">Tu carrito está vacío</h5>
            <p className="text-body-secondary">Agrega repuestos para empezar tu pedido.</p>
            <Link to="/products" className="btn btn-primario" onClick={cerrar}>
              Ver productos
            </Link>
          </div>
        ) : (
          <>
            <ul className="list-unstyled flex-grow-1 overflow-auto mb-3">
              {items.map((item) => (
                <li key={item.id} className="linea-carrito">
                  <img src={item.imagen} alt="" width="64" height="64" />
                  <div className="flex-grow-1">
                    <Link to={`/producto/${item.id}`} className="fw-semibold d-block" onClick={cerrar}>
                      {item.nombre}
                    </Link>
                    <span className="small text-body-secondary">{formatearPrecio(item.precio)} c/u</span>
                    <div className="d-flex align-items-center gap-2 mt-2">
                      <div className="selector-cantidad">
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(item.id, item.cantidad - 1)}
                          disabled={item.cantidad <= 1}
                          aria-label="Quitar una unidad"
                        >
                          −
                        </button>
                        <span aria-live="polite">{item.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(item.id, item.cantidad + 1)}
                          aria-label="Agregar una unidad"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn btn-link btn-sm text-danger ms-auto"
                        onClick={() => quitar(item.id)}
                        aria-label={`Quitar ${item.nombre} del carrito`}
                      >
                        <i className="bi bi-trash" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="resumen-carrito">
              <div className="d-flex justify-content-between">
                <span>Subtotal</span>
                <span>{formatearPrecio(totalPrecio)}</span>
              </div>
              <div className="d-flex justify-content-between small text-body-secondary">
                <span>Envío</span>
                <span>Se acuerda al confirmar</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>Total</span>
                <span>{formatearPrecio(totalPrecio)}</span>
              </div>
              {enlacePedido ? (
                <a className="btn btn-whatsapp w-100 mb-2" href={enlacePedido} target="_blank" rel="noreferrer">
                  <i className="bi bi-whatsapp me-2" aria-hidden="true" />
                  Pedir por WhatsApp
                </a>
              ) : (
                <Button variant="secondary" className="w-100 mb-2" disabled title="Falta el número en src/config/tienda.js">
                  Pedido por WhatsApp (falta configurar el número)
                </Button>
              )}
              <div className="d-flex gap-2">
                <Button variant="outline-secondary" className="flex-grow-1" onClick={cerrar}>
                  Seguir comprando
                </Button>
                <Button variant="outline-danger" onClick={vaciar}>
                  Vaciar
                </Button>
              </div>
            </div>
          </>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
}
