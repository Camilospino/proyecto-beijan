const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

// 45000 -> "$ 45.000"
export const formatearPrecio = (valor) => pesos.format(valor || 0);
