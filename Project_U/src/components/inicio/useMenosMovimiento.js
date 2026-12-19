import { useEffect, useState } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

// true si la persona pidió en su sistema que haya menos animaciones.
export function useMenosMovimiento() {
  const [menos, setMenos] = useState(() => window.matchMedia(CONSULTA).matches);

  useEffect(() => {
    const media = window.matchMedia(CONSULTA);
    const cambiar = () => setMenos(media.matches);
    media.addEventListener('change', cambiar);
    return () => media.removeEventListener('change', cambiar);
  }, []);

  return menos;
}
