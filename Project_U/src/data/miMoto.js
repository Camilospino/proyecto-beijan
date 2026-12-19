// "Mi moto": la moto que el cliente eligió una vez (en la portada o en el
// catálogo). Se guarda en el navegador y toda la tienda la usa para marcar qué
// repuestos le sirven.
import { useSyncExternalStore } from 'react';

const CLAVE = 'beijian-tu-moto';
const avisos = new Set();

const leer = () => {
  try {
    const m = JSON.parse(localStorage.getItem(CLAVE));
    return m && typeof m.marca === 'string' && m.marca ? { marca: m.marca, modelo: m.modelo || '' } : null;
  } catch {
    return null;
  }
};

let actual = leer();

export const leerMotoGuardada = () => actual;

const avisar = () => avisos.forEach((f) => f());

export function guardarMoto(marca, modelo = '') {
  actual = { marca, modelo };
  localStorage.setItem(CLAVE, JSON.stringify(actual));
  avisar();
}

export function olvidarMoto() {
  actual = null;
  localStorage.removeItem(CLAVE);
  avisar();
}

// Otra pestaña cambió la moto.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === CLAVE) {
      actual = leer();
      avisar();
    }
  });
}

const suscribir = (f) => {
  avisos.add(f);
  return () => avisos.delete(f);
};

export const useMiMoto = () => useSyncExternalStore(suscribir, () => actual);

export const nombreMoto = (moto) => (moto ? `${moto.marca}${moto.modelo ? ` ${moto.modelo}` : ''}` : '');

const palabras = (texto) =>
  String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean);

// El catálogo guarda modelos cortos ("FZ", "Gixxer") y el buscador de la
// portada nombres completos ("FZ 3.0", "Gixxer 150"). Coinciden si las palabras
// de uno son el comienzo del otro: "FZ" sirve para "FZ 3.0", pero "Pulsar 200"
// no sirve para "Pulsar P150".
export const modeloCoincide = (a, b) => {
  const x = palabras(a);
  const y = palabras(b);
  const [corto, largo] = x.length <= y.length ? [x, y] : [y, x];
  return corto.length > 0 && corto.every((p, i) => p === largo[i]);
};

// ¿Le sirve este repuesto a la moto?
//   'si'    → es de su marca y de su modelo (o no eligió modelo)
//   'marca' → es de su marca pero el catálogo no dice el modelo
//   'otro'  → es de su marca pero para otros modelos
//   'no'    → no es de su marca
export function compatibilidad(producto, moto) {
  if (!moto) return null;
  const indices = producto.marcaMoto.flatMap((m, i) => (m === moto.marca ? [i] : []));
  if (indices.length === 0) return 'no';
  if (!moto.modelo) return 'si';
  const modelos = indices.map((i) => producto.modelo?.[i]);
  if (modelos.some((m) => m && modeloCoincide(m, moto.modelo))) return 'si';
  if (modelos.some((m) => !m)) return 'marca';
  return 'otro';
}
