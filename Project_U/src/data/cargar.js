// Trae el catálogo y los datos de la tienda del servidor (GET /api/catalogo)
// antes de mostrar la página. Si el servidor no responde a tiempo, la tienda
// sigue con los datos escritos en src/data/productos.js y src/config/tienda.js.
import { reemplazarCatalogo } from './productos';
import { reemplazarTienda } from '../config/tienda';

const ESPERA_MS = 3000;

export async function cargarDatos() {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), ESPERA_MS);
  try {
    const respuesta = await fetch('/api/catalogo', { signal: control.signal });
    if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
    const datos = await respuesta.json();
    reemplazarCatalogo(datos);
    reemplazarTienda(datos);
    return true;
  } catch (error) {
    console.warn('No se pudo traer el catálogo del servidor; se usan los datos guardados en el código.', error.message);
    return false;
  } finally {
    clearTimeout(reloj);
  }
}
