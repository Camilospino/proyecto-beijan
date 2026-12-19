// Catálogo de la tienda. Inicio, Productos, el buscador y el detalle leen de
// aquí. Los productos de verdad vienen de la base de datos (se manejan desde el
// panel /admin); esta lista es el respaldo si el servidor no responde.
//
// Precios en pesos colombianos. Son valores de referencia: revísalos.
// etiqueta: 'nuevo' | 'oferta' | null. precioAntes: precio tachado si hay oferta.

export const CATEGORIAS = [
  { id: 'motor', nombre: 'Motor' },
  { id: 'lubricantes', nombre: 'Lubricantes' },
  { id: 'frenos', nombre: 'Frenos' },
  { id: 'filtros', nombre: 'Filtros' },
  { id: 'electrico', nombre: 'Eléctrico y baterías' },
  { id: 'iluminacion', nombre: 'Iluminación' },
  { id: 'llantas', nombre: 'Llantas' },
];

export const nombreCategoria = (id) =>
  CATEGORIAS.find((c) => c.id === id)?.nombre ?? id;

export const PRODUCTOS = [
  {
    id: 1,
    nombre: 'Aceite de motor Motul 4T',
    precio: 42000,
    imagen: '/Oil_image/Motul.jpg',
    descripcion: 'Aceite de alta calidad para motores de 4 tiempos. Protege el motor y mejora su rendimiento.',
    categoria: 'lubricantes',
    marcaMoto: ['Yamaha', 'Honda'],
    modelo: ['FZ', 'CBR'],
    cilindraje: '150cc',
    transmision: 'Manual',
    marca: 'Motul',
    posicion: 'Motor',
    lado: 'No aplica',
    destacado: true,
    etiqueta: 'oferta',
    precioAntes: 48000,
  },
  {
    id: 2,
    nombre: 'Pastillas de freno Brembo',
    precio: 38000,
    imagen: '/brake/brake_pad.jpg',
    descripcion: 'Pastillas resistentes que mejoran la frenada y duran más.',
    categoria: 'frenos',
    marcaMoto: ['Yamaha', 'Suzuki'],
    modelo: ['R15', 'Gixxer'],
    cilindraje: '150cc',
    transmision: 'Manual',
    marca: 'Brembo',
    posicion: 'Delantero',
    lado: 'Ambos',
    destacado: true,
    etiqueta: null,
  },
  {
    id: 3,
    nombre: 'Filtro de aire K&N',
    precio: 185000,
    imagen: '/filter/Air_KN.jpg',
    descripcion: 'Filtro de aire lavable y reutilizable. Deja pasar más aire y cuida el motor.',
    categoria: 'filtros',
    marcaMoto: ['Bajaj', 'Kawasaki'],
    modelo: ['Pulsar', 'Ninja'],
    cilindraje: '200cc',
    transmision: 'Manual',
    marca: 'K&N',
    posicion: 'Admisión',
    lado: 'No aplica',
    destacado: true,
    etiqueta: 'nuevo',
  },
  {
    id: 4,
    nombre: 'Batería Bosch',
    precio: 165000,
    imagen: '/batery/Bosh.webp',
    descripcion: 'Batería confiable de larga duración, lista para instalar.',
    categoria: 'electrico',
    marcaMoto: ['BMW', 'Benelli'],
    modelo: ['G310R', 'TNT'],
    cilindraje: '300cc',
    transmision: 'Manual',
    marca: 'Bosch',
    posicion: 'Motor',
    lado: 'No aplica',
    destacado: true,
    etiqueta: null,
  },
  {
    id: 5,
    nombre: 'Luces LED Philips',
    precio: 60000,
    imagen: '/lights/led_lights.webp',
    descripcion: 'Luces LED brillantes para ver y ser visto de noche.',
    categoria: 'iluminacion',
    marcaMoto: ['TVS', 'Hero'],
    modelo: ['Apache', 'Xpulse'],
    cilindraje: '160cc',
    transmision: 'Manual',
    marca: 'Philips',
    posicion: 'Delantero',
    lado: 'Ambos',
    destacado: true,
    etiqueta: 'nuevo',
  },
  {
    id: 6,
    nombre: 'Llanta todo terreno Michelin',
    precio: 180000,
    imagen: '/tire/tire.webp',
    descripcion: 'Llanta para todo clima con buen agarre en seco y mojado.',
    categoria: 'llantas',
    marcaMoto: ['Yamaha', 'Honda', 'Suzuki'],
    modelo: ['FZ', 'CBR', 'Gixxer'],
    cilindraje: '150cc',
    transmision: 'Manual',
    marca: 'Michelin',
    posicion: 'Delantera y trasera',
    lado: 'No aplica',
    destacado: true,
    etiqueta: null,
  },
  {
    id: 7,
    nombre: 'Batería Varta',
    precio: 120000,
    imagen: '/batery/Varta.jpg',
    descripcion: 'Batería económica con buen rendimiento.',
    categoria: 'electrico',
    marcaMoto: ['AKT', 'Victory'],
    modelo: ['TT', 'Cali'],
    cilindraje: '125cc',
    transmision: 'Manual',
    marca: 'Varta',
    posicion: 'Motor',
    lado: 'No aplica',
    destacado: true,
    etiqueta: 'oferta',
    precioAntes: 135000,
  },
  {
    id: 8,
    nombre: 'Aceite sintético Mobil Super',
    precio: 38000,
    imagen: '/Oil_image/Mobil_Super.webp',
    descripcion: 'Aceite sintético que protege el motor en el uso diario.',
    categoria: 'lubricantes',
    marcaMoto: ['Kawasaki', 'BMW'],
    modelo: ['Ninja', 'F850GS'],
    cilindraje: '650cc',
    transmision: 'Manual',
    marca: 'Mobil',
    posicion: 'Motor',
    lado: 'No aplica',
    destacado: true,
    etiqueta: null,
  },
  {
    id: 9,
    nombre: 'Carburador Pulsar 200',
    precio: 150000,
    imagen: '/carburador/Pulsar200.webp',
    descripcion: 'Carburador de reemplazo para Bajaj Pulsar 200.',
    categoria: 'motor',
    marcaMoto: ['Bajaj'],
    modelo: ['Pulsar 200'],
    cilindraje: '200cc',
    transmision: 'Manual',
    marca: 'Artudatech',
    posicion: 'Motor',
    lado: 'No aplica',
    destacado: false,
    etiqueta: null,
  },
  {
    id: 10,
    nombre: 'Bujía Bosch R6',
    precio: 18000,
    imagen: '/Bujias/Bujia.webp',
    descripcion: 'Bujía de electrodo central Bosch R6, encendido parejo.',
    categoria: 'motor',
    marcaMoto: ['Bajaj'],
    modelo: ['Pulsar NS 200', 'RS 200'],
    cilindraje: '200cc',
    transmision: 'Manual',
    marca: 'Bosch',
    posicion: 'Motor',
    lado: 'No aplica',
    destacado: false,
    etiqueta: 'nuevo',
  },
  {
    id: 11,
    nombre: 'Kit de balineras de cigüeñal',
    precio: 55000,
    imagen: '/Balineras/balineras.webp',
    descripcion: 'Kit de balineras para el cigüeñal.',
    categoria: 'motor',
    marcaMoto: ['AKT'],
    modelo: ['TTR 200'],
    cilindraje: '200cc',
    transmision: 'Manual',
    marca: 'AKT',
    posicion: 'Motor',
    lado: 'No aplica',
    destacado: false,
    etiqueta: null,
  },
];

export const PRODUCTOS_DESTACADOS = PRODUCTOS.filter((p) => p.destacado);

// Cambia el catálogo por el que viene del servidor (src/data/cargar.js).
// Se cambian las mismas listas (no se crean otras), así todos los archivos que
// las importan ven los datos nuevos sin tocar nada.
export function reemplazarCatalogo({ categorias, productos }) {
  if (Array.isArray(categorias) && categorias.length) {
    CATEGORIAS.splice(0, CATEGORIAS.length, ...categorias.map(({ id, nombre }) => ({ id, nombre })));
  }
  if (Array.isArray(productos)) {
    PRODUCTOS.splice(0, PRODUCTOS.length, ...productos);
    PRODUCTOS_DESTACADOS.splice(0, PRODUCTOS_DESTACADOS.length, ...productos.filter((p) => p.destacado));
  }
}

export const buscarProducto = (id) => PRODUCTOS.find((p) => p.id === Number(id));

// Búsqueda de texto sin importar mayúsculas ni tildes.
const normalizar = (texto) =>
  String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const buscarProductos = (consulta) => {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return [];
  return PRODUCTOS.filter((p) => {
    const texto = normalizar(
      [p.nombre, p.descripcion, p.marca, nombreCategoria(p.categoria), ...p.marcaMoto, ...p.modelo].join(' ')
    );
    return palabras.every((palabra) => texto.includes(palabra));
  });
};
