// Contenido de la portada. Las categorías y los productos salen del catálogo
// (src/data/productos.js): aquí solo se elige qué mostrar y cómo describirlo.

// Una tarjeta del carrusel por cada categoría del catálogo.
// corto: la palabra gigante que se ve detrás del carrusel.
// imagen (opcional): foto de la tarjeta, por ejemplo '/tire/tire.webp'. Si no se
// pone, se usa la foto de un producto de esa categoría.
export const CATEGORIAS_CARRUSEL = [
  { id: 'frenos', corto: 'Frenos', descripcion: 'Pastillas y repuestos de freno' },
  { id: 'llantas', corto: 'Llantas', descripcion: 'Ciudad, trocha y mixtas' },
  { id: 'lubricantes', corto: 'Aceites', descripcion: 'Minerales y sintéticos' },
  { id: 'filtros', corto: 'Filtros', descripcion: 'Aire, aceite y gasolina' },
  { id: 'electrico', corto: 'Baterías', descripcion: 'Baterías selladas y eléctrico' },
  { id: 'iluminacion', corto: 'Luces', descripcion: 'LED, farolas y stop' },
  { id: 'motor', corto: 'Motor', descripcion: 'Bujías, carburadores, balineras' },
];

// Productos del catálogo (por id) que salen en "Pasa el mouse y se revela".
export const IDS_REVELADO = [1, 2, 4];

export const PASOS = [
  {
    titulo: 'Elige tu moto',
    texto: 'Marca, modelo, año y cilindraje. Te mostramos lo que tenemos para ella.',
  },
  {
    titulo: 'Ve solo lo compatible',
    texto: 'El catálogo se filtra y te muestra las piezas que le sirven a tu moto.',
  },
  {
    titulo: 'Recibe o instala',
    texto: 'Te llega a la puerta, o la instalas en un taller aliado cerca de ti.',
  },
];
