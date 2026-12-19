// Íconos de línea de las categorías (trazo fino, toman el color del texto).
const TRAZOS = {
  frenos: (
    <>
      <circle cx="32" cy="32" r="22" />
      <circle cx="32" cy="32" r="7" />
      {[0, 60, 120, 180, 240, 300].map((g) => (
        <circle key={g} cx="32" cy="18" r="2" transform={`rotate(${g} 32 32)`} />
      ))}
      <path d="M12 20 A24 24 0 0 1 26 9 L29 16 A17 17 0 0 0 18 24 Z" />
    </>
  ),
  llantas: (
    <>
      <circle cx="32" cy="32" r="24" />
      <circle cx="32" cy="32" r="16" />
      <circle cx="32" cy="32" r="4" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((g) => (
        <path key={g} d="M32 9 v4" transform={`rotate(${g} 32 32)`} />
      ))}
      {[0, 72, 144, 216, 288].map((g) => (
        <path key={g} d="M32 28 V16" transform={`rotate(${g} 32 32)`} />
      ))}
    </>
  ),
  lubricantes: (
    <>
      <path d="M24 10 h12 v6 h-12 z" />
      <path d="M22 16 h16 l4 8 v28 a4 4 0 0 1 -4 4 h-16 a4 4 0 0 1 -4 -4 v-28 z" />
      <path d="M18 30 h24 M18 44 h24" />
      <path d="M30 35 q-3 4 0 6 q3 -2 0 -6" />
    </>
  ),
  filtros: (
    <>
      <ellipse cx="32" cy="14" rx="18" ry="5" />
      <path d="M14 14 v34 a18 5 0 0 0 36 0 v-34" />
      {[20, 26, 32, 38, 44].map((x) => (
        <path key={x} d={`M${x} 21 v28`} />
      ))}
    </>
  ),
  electrico: (
    <>
      <rect x="10" y="18" width="44" height="32" rx="3" />
      <path d="M18 18 v-5 h8 v5 M38 18 v-5 h8 v5" />
      <path d="M19 30 h6 M22 27 v6 M39 30 h6" />
      <path d="M34 36 l-5 8 h6 l-5 8" />
    </>
  ),
  iluminacion: (
    <>
      <path d="M20 16 a16 16 0 0 1 0 32 z" />
      <path d="M20 16 h6 a16 16 0 0 1 0 32 h-6" />
      <path d="M44 20 l12 -4 M46 32 h12 M44 44 l12 4" />
    </>
  ),
  motor: (
    <>
      <path d="M28 6 h8 v6 h-8 z" />
      <path d="M26 12 h12 l2 8 h-16 z" />
      <path d="M24 20 h16 v8 h-16 z M24 24 h16" />
      <path d="M28 28 h8 l-1 18 h-6 z" />
      <path d="M32 46 v8 M28 54 h8" />
    </>
  ),
};

export default function IconoCategoria({ id, tamano = 110, grosor = 1.1 }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={tamano}
      height={tamano}
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TRAZOS[id] ?? <rect x="14" y="14" width="36" height="36" rx="4" />}
    </svg>
  );
}
