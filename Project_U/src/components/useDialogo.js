import { useEffect, useRef } from 'react';

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])';

// Comportamiento de ventana encima de la página (carrito, vista rápida, hoja de
// filtros): cierra con Escape, deja el foco atrapado adentro, no deja que la
// página de atrás se desplace y, al cerrar, devuelve el foco a donde estaba.
export function useDialogo(abierto, cerrar, ref) {
  const cerrarRef = useRef(cerrar);
  useEffect(() => {
    cerrarRef.current = cerrar;
  });

  useEffect(() => {
    if (!abierto) return undefined;
    const anterior = document.activeElement;
    const caja = ref.current;
    const lista = () => [...(caja?.querySelectorAll(ENFOCABLES) ?? [])];
    (caja?.querySelector('[data-autofocus]') ?? lista()[0] ?? caja)?.focus();

    const tecla = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        cerrarRef.current();
      } else if (e.key === 'Tab') {
        const l = lista();
        if (l.length === 0) return;
        const primero = l[0];
        const ultimo = l[l.length - 1];
        if (e.shiftKey && document.activeElement === primero) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primero.focus();
        }
      }
    };

    const desborde = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.style.overflow = desborde;
      anterior?.focus?.();
    };
  }, [abierto, ref]);
}
