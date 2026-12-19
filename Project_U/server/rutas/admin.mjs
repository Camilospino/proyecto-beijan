// Rutas del panel: /api/admin/*. Todo exige sesión salvo entrar.
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import { enTransaccion, pool } from '../lib/db.mjs';
import { verificarClave } from '../lib/claves.mjs';
import {
  COLUMNAS_PRODUCTO,
  ErrorDatos,
  PASOS_PEDIDO,
  aPedido,
  aProducto,
  aPunto,
  aTienda,
  idDe,
  validarProducto,
  validarPunto,
  validarTienda,
} from '../lib/formas.mjs';
import { abrirSesion, cerrarSesion, exigirAdmin, ipCliente, limitador, mismoOrigen } from '../lib/sesiones.mjs';

export const CARPETA_FOTOS = path.resolve(import.meta.dirname, '../uploads/productos');

const r = express.Router();
r.use(mismoOrigen);

// ------------------------------------------------------------------- Sesión

// Tres límites, cada uno por 15 minutos:
//  - por IP: una sola conexión no prueba más de 20 contraseñas, sin importar el correo;
//  - por IP y correo: 5 intentos (lo normal al equivocarse escribiendo);
//  - por correo: 10 intentos desde cualquier lado (frena a quien usa muchas IPs
//    contra la misma cuenta; el admin de verdad espera unos minutos).
const VENTANA = 15 * 60 * 1000;
const porIp = limitador({ intentos: 20, ventanaMs: VENTANA });
const porIpCorreo = limitador({ intentos: 5, ventanaMs: VENTANA });
const porCorreo = limitador({ intentos: 10, ventanaMs: VENTANA });

// Hash de relleno: si el correo no existe se verifica igual, así la respuesta
// tarda lo mismo y no deja adivinar qué correos son de administradores.
const HASH_RELLENO =
  'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';

r.post('/entrar', async (req, res) => {
  const correo = String(req.body?.correo ?? '').trim().toLowerCase().slice(0, 120);
  const clave = String(req.body?.clave ?? '');
  if (!correo || !clave) return res.status(400).json({ error: 'Escribe tu correo y tu contraseña' });

  const ip = ipCliente(req);
  // Se cuenta antes de revisar la contraseña: una ráfaga simultánea no se cuela.
  const permitido =
    porIp.consumir(ip) && porIpCorreo.consumir(`${ip}|${correo}`) && porCorreo.consumir(correo);
  if (!permitido) {
    return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos.' });
  }
  const { rows } = await pool.query(
    'select id, nombre, correo, clave_hash from admins where lower(correo) = $1 and activo',
    [correo],
  );
  const ok = await verificarClave(clave, rows[0]?.clave_hash ?? HASH_RELLENO);
  if (!rows.length || !ok) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  }
  porIpCorreo.limpiar(`${ip}|${correo}`);
  porCorreo.limpiar(correo);
  await abrirSesion(res, rows[0].id);
  await pool.query('update admins set ultimo_acceso = now() where id = $1', [rows[0].id]);
  res.json({ admin: { id: Number(rows[0].id), nombre: rows[0].nombre, correo: rows[0].correo } });
});

r.post('/salir', async (req, res) => {
  await cerrarSesion(req, res);
  res.json({ ok: true });
});

// De aquí para abajo, todo exige sesión.
r.use(exigirAdmin);

r.get('/yo', (req, res) => res.json({ admin: req.admin }));

// ----------------------------------------------------------------- Todo junto

// Lo que necesita el panel al abrirse, en una sola petición.
r.get('/datos', async (req, res) => {
  const [productos, categorias, tienda, puntos, pedidos] = await Promise.all([
    pool.query(`select ${COLUMNAS_PRODUCTO} from productos order by id`),
    pool.query('select id, nombre, orden from categorias order by orden, id'),
    pool.query('select * from tienda where id = 1'),
    pool.query('select * from puntos order by orden, id'),
    pool.query('select * from pedidos order by creado desc limit 300'),
  ]);
  res.json({
    productos: productos.rows.map(aProducto),
    categorias: categorias.rows,
    tienda: tienda.rows[0] ? aTienda(tienda.rows[0]) : null,
    puntos: puntos.rows.map(aPunto),
    pedidos: pedidos.rows.map(aPedido),
  });
});

// ---------------------------------------------------------------- Productos

async function guardarProducto(id, cambios) {
  const columnas = cambios.map((c, i) => `${c.columna} = $${i + 2}`).join(', ');
  const { rows } = await pool.query(
    `update productos set ${columnas} where id = $1 returning ${COLUMNAS_PRODUCTO}`,
    [id, ...cambios.map((c) => c.valor)],
  );
  return rows[0];
}

r.post('/productos', async (req, res) => {
  const cambios = validarProducto(req.body, { nuevo: true });
  const { rows } = await pool.query(
    `insert into productos (${cambios.map((c) => c.columna).join(', ')})
     values (${cambios.map((_, i) => `$${i + 1}`).join(', ')})
     returning ${COLUMNAS_PRODUCTO}`,
    cambios.map((c) => c.valor),
  );
  res.status(201).json({ producto: aProducto(rows[0]) });
});

// Cambios en lote: { ids: [1, 2], cambios: { visible: false } }
r.patch('/productos', async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 1000).map(Number).filter(Number.isSafeInteger) : [];
  if (ids.length === 0) throw new ErrorDatos('No elegiste ningún repuesto', 'ids');
  const cambios = validarProducto(req.body?.cambios).filter((c) =>
    ['visible', 'disponible', 'destacado'].includes(c.campo),
  );
  if (cambios.length === 0) throw new ErrorDatos('Ese cambio no se puede hacer en lote', null);
  const columnas = cambios.map((c, i) => `${c.columna} = $${i + 2}`).join(', ');
  const { rows } = await pool.query(
    `update productos set ${columnas} where id = any($1) returning ${COLUMNAS_PRODUCTO}`,
    [ids, ...cambios.map((c) => c.valor)],
  );
  res.json({ productos: rows.map(aProducto) });
});

// { imagen: null } quita la foto (y la borra del disco si fue subida).
r.patch('/productos/:id', async (req, res) => {
  const id = idDe(req);
  const { imagen, ...resto } = req.body ?? {};
  const quitarFoto = 'imagen' in (req.body ?? {});
  if (quitarFoto && imagen !== null) throw new ErrorDatos('La foto se cambia subiéndola', 'imagen');
  const cambios = Object.keys(resto).length || !quitarFoto ? validarProducto(resto) : [];
  const anterior = quitarFoto ? (await pool.query('select imagen from productos where id = $1', [id])).rows[0] : null;
  if (quitarFoto) cambios.push({ columna: 'imagen', valor: null });
  const fila = await guardarProducto(id, cambios);
  if (!fila) return res.status(404).json({ error: 'Ese repuesto ya no existe' });
  if (anterior) await borrarFotoSubida(anterior.imagen);
  res.json({ producto: aProducto(fila) });
});

async function borrarFotoSubida(imagen) {
  if (!imagen?.startsWith('/uploads/productos/')) return; // las de public/ no se tocan
  await unlink(path.join(CARPETA_FOTOS, path.basename(imagen))).catch(() => {});
}

r.delete('/productos/:id', async (req, res) => {
  const { rows } = await pool.query('delete from productos where id = $1 returning imagen', [idDe(req)]);
  if (!rows.length) return res.status(404).json({ error: 'Ese repuesto ya no existe' });
  await borrarFotoSubida(rows[0].imagen);
  res.json({ ok: true });
});

// La foto llega ya recortada y en WebP desde el navegador, como cuerpo binario.
const TIPOS_FOTO = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const firmaValida = (b, tipo) =>
  (tipo === 'webp' && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') ||
  (tipo === 'jpg' && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) ||
  (tipo === 'png' && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])));

r.post(
  '/productos/:id/foto',
  express.raw({ type: Object.keys(TIPOS_FOTO), limit: '3mb' }),
  async (req, res) => {
    const id = idDe(req);
    const tipo = TIPOS_FOTO[req.headers['content-type']];
    if (!tipo || !Buffer.isBuffer(req.body) || !firmaValida(req.body, tipo)) {
      throw new ErrorDatos('La foto debe ser JPG, PNG o WebP', 'imagen');
    }
    const actual = await pool.query('select imagen from productos where id = $1', [id]);
    if (!actual.rows.length) return res.status(404).json({ error: 'Ese repuesto ya no existe' });

    await mkdir(CARPETA_FOTOS, { recursive: true });
    const nombre = `${id}-${Date.now()}.${tipo}`;
    await writeFile(path.join(CARPETA_FOTOS, nombre), req.body);
    const fila = await guardarProducto(id, [{ columna: 'imagen', valor: `/uploads/productos/${nombre}` }]);
    await borrarFotoSubida(actual.rows[0].imagen);
    res.json({ producto: aProducto(fila) });
  },
);

// Respaldo en CSV (se abre en Excel).
r.get('/productos.csv', async (req, res) => {
  const { rows } = await pool.query(`select ${COLUMNAS_PRODUCTO} from productos order by id`);
  const celda = (v) => {
    const s = Array.isArray(v) ? v.join(' | ') : v instanceof Date ? v.toISOString() : String(v ?? '');
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const columnas = Object.keys(rows[0] ?? { id: 0 });
  const csv = [columnas.join(','), ...rows.map((f) => columnas.map((c) => celda(f[c])).join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="productos-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(`\uFEFF${csv}`);
});

// --------------------------------------------------------------- Categorías

r.patch('/categorias/:id', async (req, res) => {
  const nombre = String(req.body?.nombre ?? '').trim();
  if (!nombre || nombre.length > 60) throw new ErrorDatos('Escribe un nombre (máximo 60 caracteres)', 'nombre');
  const { rows } = await pool.query('update categorias set nombre = $2 where id = $1 returning id, nombre, orden', [
    req.params.id,
    nombre,
  ]);
  if (!rows.length) return res.status(404).json({ error: 'Esa categoría no existe' });
  res.json({ categoria: rows[0] });
});

// { ids: ['motor', 'frenos', …] } en el orden nuevo.
r.put('/categorias/orden', async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 50).map(String) : [];
  const categorias = await enTransaccion(async (db) => {
    for (const [i, id] of ids.entries()) await db.query('update categorias set orden = $2 where id = $1', [id, i + 1]);
    return (await db.query('select id, nombre, orden from categorias order by orden, id')).rows;
  });
  res.json({ categorias });
});

// ------------------------------------------------------------------- Tienda

r.put('/tienda', async (req, res) => {
  const t = validarTienda(req.body);
  const { rows } = await pool.query(
    `insert into tienda (id, nombre, eslogan, whatsapp, correo, telefono, direccion, horario, facebook, instagram, youtube,
       aviso, aviso_visible)
     values (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     on conflict (id) do update set nombre = excluded.nombre, eslogan = excluded.eslogan,
       whatsapp = excluded.whatsapp, correo = excluded.correo, telefono = excluded.telefono,
       direccion = excluded.direccion, horario = excluded.horario, facebook = excluded.facebook,
       instagram = excluded.instagram, youtube = excluded.youtube, aviso = excluded.aviso,
       aviso_visible = excluded.aviso_visible
     returning *`,
    [
      t.nombre, t.eslogan, t.whatsapp, t.correo, t.telefono, t.direccion, JSON.stringify(t.horario),
      t.facebook, t.instagram, t.youtube, t.aviso, t.avisoVisible,
    ],
  );
  res.json({ tienda: aTienda(rows[0]) });
});

// ------------------------------------------------------------------- Puntos

r.post('/puntos', async (req, res) => {
  const p = validarPunto(req.body);
  const { rows } = await pool.query(
    `insert into puntos (nombre, tipo, ciudad, direccion, lat, lng, especialidades, visible, orden)
     values ($1, $2, $3, $4, $5, $6, $7, $8, (select coalesce(max(orden), 0) + 1 from puntos))
     returning *`,
    [p.nombre, p.tipo, p.ciudad, p.direccion, p.lat, p.lng, p.especialidades, p.visible],
  );
  res.status(201).json({ punto: aPunto(rows[0]) });
});

r.patch('/puntos/:id', async (req, res) => {
  const p = validarPunto(req.body);
  const { rows } = await pool.query(
    `update puntos set nombre = $2, tipo = $3, ciudad = $4, direccion = $5, lat = $6, lng = $7,
       especialidades = $8, visible = $9
     where id = $1 returning *`,
    [idDe(req), p.nombre, p.tipo, p.ciudad, p.direccion, p.lat, p.lng, p.especialidades, p.visible],
  );
  if (!rows.length) return res.status(404).json({ error: 'Ese punto ya no existe' });
  res.json({ punto: aPunto(rows[0]) });
});

r.delete('/puntos/:id', async (req, res) => {
  const { rowCount } = await pool.query('delete from puntos where id = $1', [idDe(req)]);
  if (!rowCount) return res.status(404).json({ error: 'Ese punto ya no existe' });
  res.json({ ok: true });
});

// ------------------------------------------------------------------ Pedidos

r.patch('/pedidos/:id', async (req, res) => {
  const estado = String(req.body?.estado ?? '');
  const id = idDe(req);
  const { rows } = await pool.query('select estado from pedidos where id = $1', [id]);
  if (!rows.length) return res.status(404).json({ error: 'Ese pedido no existe' });
  if (!PASOS_PEDIDO[rows[0].estado]?.includes(estado)) {
    throw new ErrorDatos(`Un pedido ${rows[0].estado} no puede pasar a ${estado || '(vacío)'}`, 'estado');
  }
  const actualizado = await pool.query('update pedidos set estado = $2 where id = $1 returning *', [id, estado]);
  res.json({ pedido: aPedido(actualizado.rows[0]) });
});

export default r;
