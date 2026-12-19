// Contraseñas con scrypt (viene con Node, no hace falta otra librería).
// Se guarda "scrypt$N$r$p$sal$hash", así se pueden subir los costos más
// adelante sin romper las contraseñas que ya existen.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { ErrorDatos } from './formas.mjs';

const derivar = promisify(scrypt);
const N = 16384;
const R = 8;
const P = 1;
const LARGO = 64;

export const LARGO_MINIMO = 9;
export const LARGO_MAXIMO = 200;

// Cada verificación gasta ~16 MB y algo de CPU. Se hacen pocas a la vez y con
// una fila corta: si alguien manda miles de intentos de golpe, los que no
// caben se rechazan en vez de tumbar el servidor.
const A_LA_VEZ = 4;
const EN_FILA = 32;
let activas = 0;
const fila = [];

async function conTurno(trabajo) {
  if (activas >= A_LA_VEZ) {
    if (fila.length >= EN_FILA) throw new ErrorDatos('El servidor está ocupado. Intenta en un momento.', null, 503);
    await new Promise((seguir) => fila.push(seguir));
  } else {
    activas += 1;
  }
  try {
    return await trabajo();
  } finally {
    const siguiente = fila.shift();
    if (siguiente) siguiente(); // le pasa el turno sin soltarlo
    else activas -= 1;
  }
}

export async function cifrarClave(clave) {
  const sal = randomBytes(16);
  const hash = await derivar(clave.normalize('NFKC'), sal, LARGO, { N, r: R, p: P });
  return ['scrypt', N, R, P, sal.toString('base64'), hash.toString('base64')].join('$');
}

export async function verificarClave(clave, guardada) {
  const [tipo, n, r, p, sal, hash] = String(guardada).split('$');
  if (tipo !== 'scrypt' || !sal || !hash || clave.length > LARGO_MAXIMO) return false;
  const esperado = Buffer.from(hash, 'base64');
  const obtenido = await conTurno(() => derivar(clave.normalize('NFKC'), Buffer.from(sal, 'base64'), esperado.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  }));
  return timingSafeEqual(esperado, obtenido);
}
