// Peticiones al servidor (server/). En desarrollo Vite las manda al puerto 3001.

export class ErrorApi extends Error {
  constructor(mensaje, { estado, campo } = {}) {
    super(mensaje);
    this.estado = estado;
    this.campo = campo;
  }
}

export async function api(metodo, ruta, cuerpo, { binario } = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      credentials: 'same-origin',
      headers: binario ? { 'Content-Type': binario.type } : cuerpo ? { 'Content-Type': 'application/json' } : undefined,
      body: binario ?? (cuerpo ? JSON.stringify(cuerpo) : undefined),
    });
  } catch {
    throw new ErrorApi('No hay conexión con el servidor. ¿Está encendido?', { estado: 0 });
  }
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    const porDefecto =
      respuesta.status === 502 || respuesta.status === 504
        ? 'El servidor está apagado. Enciéndelo con: cd server && npm run dev'
        : 'No se pudo guardar. Revisa tu conexión.';
    throw new ErrorApi(datos.error ?? porDefecto, { estado: respuesta.status, campo: datos.campo });
  }
  return datos;
}
