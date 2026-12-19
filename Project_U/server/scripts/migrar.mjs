// Pasa a la base los datos que hoy están escritos en el código:
//   src/data/productos.js  → categorias y productos
//   src/config/tienda.js   → tienda y puntos
//
// Se puede correr otra vez sin duplicar nada: lo que ya existe se deja como
// está (para no pisar lo que se haya cambiado desde el panel). Para volver a
// escribir los productos con los datos del código:  npm run db:migrar -- --sobrescribir
//
// Las fotos no se copian: siguen en public/ y la base guarda su ruta.
import { CATEGORIAS, PRODUCTOS } from '../../src/data/productos.js';
import { PUNTOS, TIENDA } from '../../src/config/tienda.js';
import { enTransaccion, pool } from '../lib/db.mjs';

const sobrescribir = process.argv.includes('--sobrescribir');

// Lo que todavía dice "PENDIENTE" se guarda vacío: el panel lo marca como pendiente.
const limpio = (texto) => (!texto || /PENDIENTE/i.test(texto) ? '' : String(texto).trim());

// "Lun a Vie: 8:00 a. m. – 6:00 p. m."  →  { dias: 'Lun a Vie', abre: '08:00', cierra: '18:00' }
function leerHorario(linea) {
  const m = linea.match(
    /^(.+?):\s*(\d{1,2}):(\d{2})\s*([ap])\.?\s*m\.?\s*[–—-]\s*(\d{1,2}):(\d{2})\s*([ap])\.?\s*m\.?\s*$/i,
  );
  if (!m) throw new Error(`No entendí el horario "${linea}"`);
  const hora = (h, min, ap) => {
    let n = Number(h) % 12;
    if (ap.toLowerCase() === 'p') n += 12;
    return `${String(n).padStart(2, '0')}:${min}`;
  };
  return { dias: m[1].trim(), abre: hora(m[2], m[3], m[4]), cierra: hora(m[5], m[6], m[7]) };
}

const etiquetaValida = (e) => (e === 'nuevo' || e === 'oferta' ? e : null);

const resumen = await enTransaccion(async (db) => {
  const cuenta = { categorias: 0, productos: 0, tienda: 0, puntos: 0 };

  // Categorías, en el orden en que están en el código.
  for (const [i, c] of CATEGORIAS.entries()) {
    const r = await db.query(
      `insert into categorias (id, nombre, orden) values ($1, $2, $3)
       on conflict (id) do ${sobrescribir ? 'update set nombre = excluded.nombre, orden = excluded.orden' : 'nothing'}`,
      [c.id, c.nombre, i + 1],
    );
    cuenta.categorias += r.rowCount;
  }

  // Productos, con el mismo id de hoy (así no cambian los enlaces /producto/:id).
  for (const p of PRODUCTOS) {
    const valores = [
      p.id,
      p.nombre,
      p.descripcion ?? '',
      p.precio,
      p.precioAntes > p.precio ? p.precioAntes : null,
      p.categoria,
      p.marca ?? '',
      p.marcaMoto ?? [],
      p.modelo ?? [],
      p.cilindraje ?? '',
      p.transmision ?? 'Manual',
      p.posicion ?? '',
      p.lado ?? 'No aplica',
      etiquetaValida(p.etiqueta),
      Boolean(p.destacado),
      p.imagen ?? null,
    ];
    const columnas =
      'id, nombre, descripcion, precio, precio_antes, categoria_id, marca, marca_moto, modelo, cilindraje, transmision, posicion, lado, etiqueta, destacado, imagen';
    const actualizar = columnas
      .split(', ')
      .slice(1)
      .map((c) => `${c} = excluded.${c}`)
      .join(', ');
    const r = await db.query(
      `insert into productos (${columnas})
       values (${valores.map((_, i) => `$${i + 1}`).join(', ')})
       on conflict (id) do ${sobrescribir ? `update set ${actualizar}` : 'nothing'}`,
      valores,
    );
    cuenta.productos += r.rowCount;
  }

  // Los productos se insertaron con id propio: el contador sigue desde el mayor,
  // así el primer repuesto que se cree desde el panel no choca con uno existente.
  await db.query(
    `select setval(pg_get_serial_sequence('productos', 'id'), greatest((select max(id) from productos), 1))`,
  );

  // Datos de la tienda (una sola fila).
  const r = await db.query(
    `insert into tienda (id, nombre, eslogan, whatsapp, correo, telefono, direccion, horario, facebook, instagram, youtube)
     values (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     on conflict (id) do nothing`,
    [
      limpio(TIENDA.nombre),
      limpio(TIENDA.eslogan),
      limpio(TIENDA.whatsapp),
      limpio(TIENDA.correo),
      limpio(TIENDA.telefono),
      limpio(TIENDA.direccion),
      JSON.stringify((TIENDA.horario ?? []).map(leerHorario)),
      limpio(TIENDA.redes?.facebook),
      limpio(TIENDA.redes?.instagram),
      limpio(TIENDA.redes?.youtube),
    ],
  );
  cuenta.tienda = r.rowCount;

  // Puntos del mapa: solo si la tabla está vacía (no tienen un id fijo con que compararlos).
  const { rows } = await db.query('select count(*)::int as n from puntos');
  if (rows[0].n === 0) {
    for (const [i, punto] of PUNTOS.entries()) {
      await db.query(
        `insert into puntos (nombre, tipo, ciudad, direccion, lat, lng, especialidades, orden)
         values ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          punto.nombre,
          punto.tipo,
          limpio(punto.ciudad),
          limpio(punto.direccion),
          punto.coords[0],
          punto.coords[1],
          punto.especialidades ?? [],
          i + 1,
        ],
      );
      cuenta.puntos += 1;
    }
  }

  return cuenta;
});

const { rows } = await pool.query(
  `select (select count(*) from categorias)::int as categorias,
          (select count(*) from productos)::int  as productos,
          (select count(*) from tienda)::int     as tienda,
          (select count(*) from puntos)::int     as puntos`,
);
await pool.end();

console.log(sobrescribir ? 'Migración (sobrescribiendo productos y categorías):' : 'Migración:');
for (const tabla of Object.keys(resumen)) {
  console.log(`  ${tabla.padEnd(11)} ${String(resumen[tabla]).padStart(2)} nuevos · ${rows[0][tabla]} en total`);
}
