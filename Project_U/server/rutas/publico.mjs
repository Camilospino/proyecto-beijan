// Rutas públicas: lo que lee la tienda y los pedidos del carrito.
import express from 'express';
import { pool } from '../lib/db.mjs';
import { COLUMNAS_PRODUCTO, ErrorDatos, aPedido, aProducto, aPunto, aTienda, validarPedidoCliente } from '../lib/formas.mjs';
import { ipCliente, limitador } from '../lib/sesiones.mjs';

const r = express.Router();

// Todo lo que necesita la tienda, en una sola petición. Solo lo visible.
r.get('/catalogo', async (req, res) => {
  const [productos, categorias, tienda, puntos] = await Promise.all([
    pool.query(`select ${COLUMNAS_PRODUCTO} from productos where visible order by destacado desc, id`),
    pool.query('select id, nombre from categorias order by orden, id'),
    pool.query('select * from tienda where id = 1'),
    pool.query('select * from puntos where visible order by orden, id'),
  ]);
  res.json({
    productos: productos.rows.map(aProducto),
    categorias: categorias.rows,
    tienda: tienda.rows[0] ? aTienda(tienda.rows[0]) : null,
    puntos: puntos.rows.map(aPunto),
  });
});

// Pedido del carrito. Los precios y nombres se toman de la base, no del
// navegador: lo que llega son solo ids y cantidades.
const pedidosPorIp = limitador({ intentos: 15, ventanaMs: 10 * 60 * 1000 });

r.post('/pedidos', async (req, res) => {
  // Se cuenta al llegar (también los pedidos mal formados).
  if (!pedidosPorIp.consumir(ipCliente(req))) {
    return res.status(429).json({ error: 'Muchos pedidos seguidos. Espera unos minutos.' });
  }
  const pedido = validarPedidoCliente(req.body);
  const ids = pedido.lineas.map((l) => l.id);
  const { rows } = await pool.query(
    'select id, nombre, precio, imagen from productos where id = any($1) and visible and disponible',
    [ids],
  );
  const porId = new Map(rows.map((p) => [Number(p.id), p]));
  const lineas = pedido.lineas.map((l) => {
    const p = porId.get(l.id);
    if (!p) throw new ErrorDatos('Uno de los repuestos ya no está disponible', 'lineas', 409);
    return { producto_id: l.id, nombre: p.nombre, cantidad: l.cantidad, precio: p.precio, imagen: p.imagen };
  });
  const total = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0);
  // La columna total es int (hasta ~2.147 millones): un pedido así es una broma.
  if (total > 2_000_000_000) throw new ErrorDatos('El pedido es demasiado grande. Escríbenos por WhatsApp.', 'lineas');
  const guardado = await pool.query(
    `insert into pedidos (lineas, total, cliente_nombre, cliente_telefono, nota)
     values ($1, $2, $3, $4, $5) returning *`,
    [JSON.stringify(lineas), total, pedido.clienteNombre, pedido.clienteTelefono, pedido.nota],
  );
  res.status(201).json({ pedido: aPedido(guardado.rows[0]) });
});

export default r;
