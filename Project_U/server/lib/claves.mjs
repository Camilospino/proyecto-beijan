// Contraseñas con scrypt (viene con Node, no hace falta otra librería).
// Se guarda "scrypt$N$r$p$sal$hash", así se pueden subir los costos más
// adelante sin romper las contraseñas que ya existen.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derivar = promisify(scrypt);
const N = 16384;
const R = 8;
const P = 1;
const LARGO = 64;

export const LARGO_MINIMO = 9;

export async function cifrarClave(clave) {
  const sal = randomBytes(16);
  const hash = await derivar(clave.normalize('NFKC'), sal, LARGO, { N, r: R, p: P });
  return ['scrypt', N, R, P, sal.toString('base64'), hash.toString('base64')].join('$');
}

export async function verificarClave(clave, guardada) {
  const [tipo, n, r, p, sal, hash] = String(guardada).split('$');
  if (tipo !== 'scrypt' || !sal || !hash) return false;
  const esperado = Buffer.from(hash, 'base64');
  const obtenido = await derivar(clave.normalize('NFKC'), Buffer.from(sal, 'base64'), esperado.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  return timingSafeEqual(esperado, obtenido);
}
