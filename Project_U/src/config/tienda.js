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
};

// Puntos que se muestran en el mapa.
// tipo: 'tienda' o 'taller'. coords: [latitud, longitud]
// (en Google Maps: clic derecho sobre el lugar y se copian las dos cifras).
// PENDIENTE: este punto es de ejemplo, reemplázalo por las sedes y talleres reales.
export const PUNTOS = [
  {
    nombre: 'Beijian Parts (ejemplo)',
    tipo: 'tienda',
    ciudad: 'Bogotá',
    direccion: 'PENDIENTE: dirección real',
    coords: [4.60971, -74.08175],
    ejemplo: true,
  },
];

export const enlaceWhatsApp = (mensaje = '') => {
  if (!TIENDA.whatsapp) return null;
  const texto = mensaje ? `?text=${encodeURIComponent(mensaje)}` : '';
  return `https://wa.me/${TIENDA.whatsapp}${texto}`;
};
