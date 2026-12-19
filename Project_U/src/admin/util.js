// Cálculos que usan varias páginas del panel.

export const descuento = (p) =>
  p.precioAntes > p.precio ? Math.round((1 - p.precio / p.precioAntes) * 100) : 0;

export const enOferta = (p) => p.etiqueta === 'oferta' || descuento(p) > 0;

// Un punto es "de ejemplo" si su nombre lo dice o no tiene dirección.
export const esEjemplo = (punto) => /\(ejemplo\)/i.test(punto.nombre) || !punto.direccion?.trim();

// "08:00" → "8:00 a. m."
export function hora12(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  if (Number.isNaN(h)) return '';
  const sufijo = h < 12 ? 'a. m.' : 'p. m.';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${sufijo}`;
}

export const textoHorario = (h) => `${h.dias}: ${hora12(h.abre)} – ${hora12(h.cierra)}`;

// Datos de la tienda que faltan, con a dónde ir para arreglarlos.
export function pendientes(tienda, puntos = []) {
  const t = tienda ?? {};
  const ejemplos = puntos.filter(esEjemplo).length;
  return [
    {
      clave: 'whatsapp',
      texto: 'WhatsApp de la tienda',
      nota: 'Sin número, el botón de WhatsApp está apagado',
      listo: Boolean(t.whatsapp),
      ruta: '/admin/tienda#whatsapp',
    },
    { clave: 'correo', texto: 'Correo', listo: Boolean(t.correo), ruta: '/admin/tienda#correo' },
    { clave: 'telefono', texto: 'Teléfono', listo: Boolean(t.telefono), ruta: '/admin/tienda#telefono' },
    { clave: 'direccion', texto: 'Dirección', listo: Boolean(t.direccion), ruta: '/admin/tienda#direccion' },
    {
      clave: 'puntos',
      texto: 'Sedes y talleres del mapa',
      nota: ejemplos ? `${ejemplos} ${ejemplos === 1 ? 'punto de ejemplo' : 'puntos de ejemplo'}` : '',
      listo: ejemplos === 0 && puntos.length > 0,
      ruta: '/admin/puntos',
    },
  ];
}

export const soloDigitos = (v) => String(v ?? '').replace(/\D/g, '');

export const iniciales = (nombre = '') =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

// "hace 5 min", "ayer", "12 dic"
export function fechaRelativa(iso) {
  const fecha = new Date(iso);
  const seg = (Date.now() - fecha.getTime()) / 1000;
  if (seg < 60) return 'hace un momento';
  if (seg < 3600) return `hace ${Math.floor(seg / 60)} min`;
  if (seg < 86400) return `hace ${Math.floor(seg / 3600)} h`;
  if (seg < 172800) return 'ayer';
  return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}
