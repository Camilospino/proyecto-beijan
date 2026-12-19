// Datos de la tienda en un solo lugar.
// Todo lo que dice "PENDIENTE" hay que cambiarlo por los datos reales.

export const TIENDA = {
  nombre: 'Beijian Parts',
  eslogan: 'Repuestos para tu moto, sin vueltas',

  // Número de WhatsApp con indicativo de país y sin espacios ni signos.
  // Ejemplo: '573001234567'. PENDIENTE: mientras esté vacío, el botón
  // flotante solo se ve en desarrollo y el pedido por WhatsApp queda apagado.
  whatsapp: '',

  correo: 'PENDIENTE@beijian.co',
  telefono: 'PENDIENTE',
  direccion: 'PENDIENTE: dirección de la tienda principal',
  horario: ['Lun a Vie: 8:00 a. m. – 6:00 p. m.', 'Sáb: 8:00 a. m. – 2:00 p. m.'],

  redes: {
    facebook: '',
    instagram: '',
    youtube: '',
  },

  // Franja de arriba. Se maneja desde el panel (Datos de la tienda).
  aviso: { texto: '', visible: false },
};

// Puntos que se muestran en el mapa.
// tipo: 'tienda' o 'taller'. coords: [latitud, longitud]
// (en Google Maps: clic derecho sobre el lugar y se copian las dos cifras).
// especialidades: lo que se ve debajo del nombre en "Talleres aliados".
// PENDIENTE: estos puntos son de ejemplo, reemplázalos por las sedes y talleres reales.
export const PUNTOS = [
  {
    nombre: 'Beijian Parts (ejemplo)',
    tipo: 'tienda',
    ciudad: 'Bogotá',
    direccion: 'PENDIENTE: dirección real',
    coords: [4.60971, -74.08175],
    especialidades: ['Repuestos', 'Asesoría'],
    ejemplo: true,
  },
  {
    nombre: 'Taller aliado 1 (ejemplo)',
    tipo: 'taller',
    ciudad: 'Bogotá',
    direccion: 'PENDIENTE: dirección real',
    coords: [4.6305, -74.0905],
    especialidades: ['Frenos', 'Motor'],
    ejemplo: true,
  },
  {
    nombre: 'Taller aliado 2 (ejemplo)',
    tipo: 'taller',
    ciudad: 'Bogotá',
    direccion: 'PENDIENTE: dirección real',
    coords: [4.5935, -74.1095],
    especialidades: ['Eléctrico', 'Suspensión', 'Llantas'],
    ejemplo: true,
  },
];

// Ciudad que se muestra en la portada y el pie de página.
export let CIUDAD = PUNTOS[0]?.ciudad ?? 'Colombia';

// "08:00" → "8:00 a. m."
const hora12 = (hhmm) => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
};

// Cambia los datos por los que vienen del servidor (src/data/cargar.js), con
// la misma forma de arriba. Los textos vacíos quedan vacíos.
export function reemplazarTienda({ tienda, puntos }) {
  if (tienda) {
    Object.assign(TIENDA, {
      nombre: tienda.nombre || TIENDA.nombre,
      eslogan: tienda.eslogan,
      whatsapp: tienda.whatsapp,
      correo: tienda.correo,
      telefono: tienda.telefono,
      direccion: tienda.direccion,
      horario: (tienda.horario ?? []).map((h) => `${h.dias}: ${hora12(h.abre)} – ${hora12(h.cierra)}`),
      redes: { ...TIENDA.redes, ...tienda.redes },
      aviso: tienda.aviso ?? { texto: '', visible: false },
    });
  }
  if (Array.isArray(puntos)) {
    PUNTOS.splice(
      0,
      PUNTOS.length,
      ...puntos.map((p) => ({
        nombre: p.nombre,
        tipo: p.tipo,
        ciudad: p.ciudad,
        direccion: p.direccion,
        coords: p.coords,
        especialidades: p.especialidades,
        ejemplo: /\(ejemplo\)/i.test(p.nombre),
      })),
    );
    CIUDAD = PUNTOS[0]?.ciudad || 'Colombia';
  }
}

export const enlaceWhatsApp = (mensaje = '') => {
  if (!TIENDA.whatsapp) return null;
  const texto = mensaje ? `?text=${encodeURIComponent(mensaje)}` : '';
  return `https://wa.me/${TIENDA.whatsapp}${texto}`;
};
