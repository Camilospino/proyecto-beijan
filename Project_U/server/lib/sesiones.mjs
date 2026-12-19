// Sesiones del panel: cookie httpOnly con un token aleatorio; la base guarda
// solo su hash (sha256).
import { createHash, randomBytes } from 'node:crypto';
import { pool } from './db.mjs';

export const COOKIE = 'beijian_sesion';
const DURACION_MS = 7 * 24 * 60 * 60 * 1000;
const PRODUCCION = process.env.NODE_ENV === 'production';

const hash = (token) => createHash('sha256').update(token).digest('hex');

export function leerCookies(req) {
  const cookies = {};
  for (const parte of (req.headers.cookie ?? '').split(';')) {
    const i = parte.indexOf('=');
    if (i <= 0) continue;
    try {
      cookies[parte.slice(0, i).trim()] = decodeURIComponent(parte.slice(i + 1).trim());
    } catch {
      // Cookie mal formada: se ignora (antes tumbaba la petición con un 500).
    }
  }
  return cookies;
}

export async function abrirSesion(res, adminId) {
  const token = randomBytes(32).toString('base64url');
  const expira = new Date(Date.now() + DURACION_MS);
  await pool.query('insert into sesiones (token_hash, admin_id, expira) values ($1, $2, $3)', [
    hash(token),
    adminId,
    expira,
  ]);
  // De paso, se limpian las sesiones vencidas.
  await pool.query('delete from sesiones where expira < now()');
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: PRODUCCION,
    path: '/',
    expires: expira,
  });
}

export async function cerrarSesion(req, res) {
  const token = leerCookies(req)[COOKIE];
  if (token) await pool.query('delete from sesiones where token_hash = $1', [hash(token)]);
  res.clearCookie(COOKIE, { path: '/' });
}

// Middleware: deja req.admin = { id, nombre, correo } o responde 401.
export async function exigirAdmin(req, res, next) {
  const token = leerCookies(req)[COOKIE];
  if (!token) return res.status(401).json({ error: 'Tienes que entrar al panel' });
  const { rows } = await pool.query(
    `select a.id, a.nombre, a.correo
       from sesiones s join admins a on a.id = s.admin_id
      where s.token_hash = $1 and s.expira > now() and a.activo`,
    [hash(token)],
  );
  if (rows.length === 0) {
    res.clearCookie(COOKIE, { path: '/' });
    return res.status(401).json({ error: 'La sesión se cerró. Vuelve a entrar.' });
  }
  req.admin = { id: Number(rows[0].id), nombre: rows[0].nombre, correo: rows[0].correo };
  next();
}

// Middleware: los cambios solo se aceptan si vienen de la misma página
// (otra página no puede mandar un formulario a nombre del admin).
// req.host (Express 5) trae el puerto y solo usa X-Forwarded-Host si el
// proxy es de confianza (ver TRUST_PROXY en app.mjs).
export function mismoOrigen(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  try {
    if (req.headers.origin && new URL(req.headers.origin).host === req.host) return next();
  } catch {
    // Origen mal formado: se rechaza abajo.
  }
  return res.status(403).json({ error: 'Origen no permitido' });
}

// IP del visitante para los límites. Las IPv6 se agrupan por su red /64:
// una sola conexión de casa u operador suele tener millones de direcciones
// IPv6, y sin agruparlas cada intento parecería venir de alguien distinto.
export function ipCliente(req) {
  let ip = String(req.ip ?? '').split('%')[0];
  if (ip.startsWith('::ffff:') && ip.includes('.')) ip = ip.slice(7);
  if (!ip.includes(':')) return ip;
  const [izq, der] = ip.split('::');
  const a = izq ? izq.split(':') : [];
  const b = der ? der.split(':') : [];
  const grupos = der === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return `${grupos.slice(0, 4).map((g) => g.padStart(4, '0')).join(':')}::/64`;
}

// Límite de intentos en memoria: n intentos por ventana, por clave.
// consumir() cuenta el intento ANTES de hacer el trabajo (así una ráfaga de
// peticiones al mismo tiempo no se cuela) y dice si todavía se permite.
// Si se llena, solo se borran las entradas vencidas; si aun así está lleno,
// se niegan las claves nuevas: nunca se borra todo (antes eso dejaba saltarse
// el bloqueo mandando miles de correos inventados).
export function limitador({ intentos, ventanaMs, maximo = 10_000 }) {
  const registro = new Map();
  const vigente = (r) => r !== undefined && Date.now() - r.desde <= ventanaMs;
  const barrer = () => {
    for (const [clave, r] of registro) if (!vigente(r)) registro.delete(clave);
  };
  return {
    consumir(clave) {
      let r = registro.get(clave);
      if (!vigente(r)) {
        registro.delete(clave);
        if (registro.size >= maximo) barrer();
        if (registro.size >= maximo) return false;
        r = { n: 0, desde: Date.now() };
        registro.set(clave, r);
      }
      if (r.n >= intentos) return false;
      r.n += 1;
      return true;
    },
    limpiar(clave) {
      registro.delete(clave);
    },
  };
}
