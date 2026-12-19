// Crea un administrador o le cambia la contraseña. No hay registro desde la
// página: las cuentas se crean solo con este script.
//
//   npm run admin:crear     → pide correo, nombre y contraseña
//   npm run admin:clave     → pide un correo y una contraseña nueva (y cierra sus sesiones)
//   npm run admin:crear -- --lista   → muestra los administradores
import { createInterface } from 'node:readline';
import { LARGO_MAXIMO, LARGO_MINIMO, cifrarClave } from '../lib/claves.mjs';
import { enTransaccion, pool } from '../lib/db.mjs';

const MAXIMO_SUGERIDO = 2;
const cambiarClave = process.argv.includes('--clave');
const soloLista = process.argv.includes('--lista');

// Lee todas las líneas de la entrada en orden; sirve igual escribiendo a mano
// que pasando las respuestas por una tubería.
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lineas = [];
const esperando = [];
let cerrada = false;
rl.on('line', (l) => (esperando.length ? esperando.shift()(l) : lineas.push(l)));
rl.on('close', () => {
  cerrada = true;
  esperando.splice(0).forEach((r) => r(null));
});

let ocultar = false;
rl._writeToOutput = (texto) => {
  if (!ocultar) rl.output.write(texto);
  else if (texto.includes('\n')) rl.output.write('\n');
};

function preguntar(texto, { secreta = false } = {}) {
  process.stdout.write(texto);
  ocultar = secreta && process.stdin.isTTY;
  return new Promise((resolver) => {
    const responder = (l) => {
      ocultar = false;
      if (l === null) {
        console.error('\nSe cerró la entrada antes de terminar.');
        process.exit(1);
      }
      if (!process.stdin.isTTY) process.stdout.write(secreta ? '\n' : `${l}\n`);
      resolver(l.trim());
    };
    if (lineas.length) responder(lineas.shift());
    else if (cerrada) responder(null);
    else esperando.push(responder);
  });
}

async function pedirClave() {
  for (;;) {
    const clave = await preguntar(`Contraseña (mínimo ${LARGO_MINIMO} caracteres): `, { secreta: true });
    if (clave.length < LARGO_MINIMO) {
      console.log(`  Muy corta: usa al menos ${LARGO_MINIMO} caracteres.`);
      continue;
    }
    if (clave.length > LARGO_MAXIMO) {
      console.log(`  Muy larga: usa máximo ${LARGO_MAXIMO} caracteres.`);
      continue;
    }
    const otra = await preguntar('Repítela: ', { secreta: true });
    if (otra === clave) return clave;
    console.log('  No coinciden. Otra vez.');
  }
}

async function mostrarLista() {
  const { rows } = await pool.query('select id, correo, nombre, activo, ultimo_acceso from admins order by id');
  if (rows.length === 0) console.log('Todavía no hay administradores.');
  for (const a of rows) {
    const acceso = a.ultimo_acceso ? a.ultimo_acceso.toLocaleString('es-CO') : 'nunca';
    console.log(`  #${a.id}  ${a.nombre} <${a.correo}>${a.activo ? '' : '  (desactivado)'} · último acceso: ${acceso}`);
  }
  return rows.length;
}

try {
  if (soloLista) {
    await mostrarLista();
  } else if (cambiarClave) {
    const correo = await preguntar('Correo del administrador: ');
    const { rows } = await pool.query('select id, nombre from admins where lower(correo) = lower($1)', [correo]);
    if (rows.length === 0) throw new Error(`No hay ningún administrador con el correo ${correo}.`);
    const hash = await cifrarClave(await pedirClave());
    await enTransaccion(async (db) => {
      await db.query('update admins set clave_hash = $1 where id = $2', [hash, rows[0].id]);
      await db.query('delete from sesiones where admin_id = $1', [rows[0].id]);
    });
    console.log(`Listo: ${rows[0].nombre} ya tiene contraseña nueva y se cerraron sus sesiones abiertas.`);
  } else {
    console.log('Administradores actuales:');
    const total = await mostrarLista();
    if (total >= MAXIMO_SUGERIDO) {
      console.log(`  Ojo: ya hay ${total}. Por ahora la idea es tener ${MAXIMO_SUGERIDO}.`);
    }
    console.log('');
    const correo = await preguntar('Correo: ');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) throw new Error('Ese correo no parece válido.');
    const existe = await pool.query('select 1 from admins where lower(correo) = lower($1)', [correo]);
    if (existe.rowCount) throw new Error('Ya existe un administrador con ese correo. Para cambiarle la contraseña: npm run admin:clave');
    const nombre = await preguntar('Nombre (sale en el panel: "Hola, …"): ');
    if (!nombre) throw new Error('Escribe un nombre.');
    const hash = await cifrarClave(await pedirClave());
    const { rows } = await pool.query(
      'insert into admins (correo, nombre, clave_hash) values ($1, $2, $3) returning id',
      [correo, nombre, hash],
    );
    console.log(`Listo: ${nombre} es administrador (#${rows[0].id}).`);
  }
} catch (error) {
  const repetido = error.code === '23505';
  console.error(repetido ? 'Ya existe un administrador con ese correo.' : error.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
