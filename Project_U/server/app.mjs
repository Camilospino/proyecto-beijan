// Servidor de Beijian Parts: API del catálogo y del panel de administrador.
//   npm run dev     → con recarga al guardar (desarrollo)
//   npm start       → normal
// En producción también entrega la página ya construida (../dist).
import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { pool } from './lib/db.mjs';
import { ErrorDatos } from './lib/formas.mjs';
import admin, { CARPETA_FOTOS } from './rutas/admin.mjs';
import publico from './rutas/publico.mjs';

const PUERTO = Number(process.env.PORT ?? 3001);
const DIST = path.resolve(import.meta.dirname, '../dist');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '200kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});
app.use('/api', publico);
app.use('/api/admin', admin);
app.use('/api', (req, res) => res.status(404).json({ error: 'Esa ruta no existe' }));

app.use('/uploads/productos', express.static(CARPETA_FOTOS, { maxAge: '30d', immutable: true }));

// La página ya construida (npm run build en la carpeta de arriba).
if (existsSync(DIST)) {
  app.use(express.static(DIST, { index: false }));
  app.get(/^(?!\/api|\/uploads).*/, (req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

// Errores: mensajes claros para la página, detalle solo en la consola.
const RESTRICCIONES = {
  productos_check: ['precioAntes', 'Debe ser mayor que el precio actual'],
  productos_categoria_id_fkey: ['categoria', 'Esa categoría no existe'],
  productos_descripcion_check: ['descripcion', 'Máximo 240 caracteres'],
  tienda_whatsapp_check: ['whatsapp', 'Un celular de Colombia tiene 10 dígitos y empieza por 3'],
};
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ErrorDatos) return res.status(error.estado).json({ error: error.message, campo: error.campo });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'El archivo es muy pesado (máximo 3 MB)' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Datos mal formados' });
  if (['23514', '23503', '23502'].includes(error.code)) {
    const [campo, mensaje] = RESTRICCIONES[error.constraint] ?? [null, 'Algún dato no es válido'];
    return res.status(400).json({ error: mensaje, campo });
  }
  console.error(error);
  res.status(500).json({ error: 'Algo falló en el servidor. Intenta otra vez.' });
});

const servidor = app.listen(PUERTO, () => {
  console.log(`Servidor de Beijian en http://localhost:${PUERTO}`);
});

for (const senal of ['SIGINT', 'SIGTERM']) {
  process.on(senal, () => servidor.close(() => pool.end().then(() => process.exit(0))));
}
