// Marcas y modelos que ofrece el buscador "Busca por tu moto" de la portada.
// Para agregar una marca o un modelo se edita solo esta lista.

export const MODELOS_POR_MARCA = {
  Yamaha: ['FZ 3.0', 'FZ25', 'XTZ 125', 'XTZ 150', 'XT 250', 'MT15', 'MT03'],
  Suzuki: ['Gixxer 150', 'Gixxer SF 250', 'GN 125', 'DR 150', 'GSX-8S'],
  AKT: ['NKD 125', 'CR4 150', 'CR4 250', 'TTR 200', 'TT 200'],
  Honda: ['CB 125F', 'CB 190R', 'NX 190', 'CB 300F', 'XR 150', 'XRE 300'],
  Bajaj: ['Pulsar P150', 'NS 125', 'N160', 'NS 200', 'Dominar 400'],
  Kawasaki: ['KLX 140', 'Versys 300', 'Z400', 'Ninja 500', 'Z900'],
};

export const MARCAS_MOTO = Object.keys(MODELOS_POR_MARCA);

// De 2026 a 2016.
export const ANIOS = Array.from({ length: 11 }, (_, i) => String(2026 - i));

export const CILINDRAJES = ['100–150 cc', '150–250 cc', '250–500 cc', 'Más de 500 cc'];
