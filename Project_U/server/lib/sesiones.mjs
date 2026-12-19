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
    if (i > 0) cookies[parte.slice(0, i).trim()] = decodeURIComponent(parte.slice(i + 1).trim());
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
export function mismoOrigen(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origen = req.headers.origin;
  const host = req.headers['x-forwarded-host'] ?? req.headers.host;
  try {
    if (origen && new URL(origen).host === host) return next();
  } catch {
    // Origen mal formado: se rechaza abajo.
  }
  return res.status(403).json({ error: 'Origen no permitido' });
}

// Límite de intentos en memoria: n intentos por ventana, por clave.
export function limitador({ intentos, ventanaMs }) {
  const registro = new Map();
  return {
    bloqueado(clave) {
      const r = registro.get(clave);
      if (!r || Date.now() - r.desde > ventanaMs) return false;
      return r.n >= intentos;
    },
    sumar(clave) {
      const r = registro.get(clave);
      if (!r || Date.now() - r.desde > ventanaMs) registro.set(clave, { n: 1, desde: Date.now() });
      else r.n += 1;
      if (registro.size > 5000) registro.clear();
    },
    limpiar(clave) {
      registro.delete(clave);
    },
  };
}
