import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../catalogo/ProductCard';
import QuickView from '../catalogo/QuickView';
import { descuento } from '../catalogo/filtros';
import { PRODUCTOS } from '../../data/productos';
import { compatibilidad, nombreMoto, useMiMoto } from '../../data/miMoto';
import '../../styles/catalogo.css';

const MAXIMO = 3;
const ORDEN_MOTO = { si: 0, marca: 1, otro: 2, no: 3 };

// Ofertas: sale sola con los repuestos que tienen "precio antes" en el panel.
// Si no hay ninguna, la sección no aparece. Con moto guardada, primero las que
// le sirven; después, las de más descuento.
export default function Ofertas() {
  const moto = useMiMoto();
  const [vistaRapida, setVistaRapida] = useState(null);

  const enOferta = PRODUCTOS.filter((p) => descuento(p) > 0 && p.disponible !== false);
  if (enOferta.length === 0) return null;

  const ordenadas = [...enOferta].sort(
    (a, b) =>
      (ORDEN_MOTO[compatibilidad(a, moto)] ?? 0) - (ORDEN_MOTO[compatibilidad(b, moto)] ?? 0) ||
      descuento(b) - descuento(a),
  );
  const mayor = Math.max(...enOferta.map(descuento));
  const paraTuMoto = moto ? enOferta.filter((p) => compatibilidad(p, moto) === 'si').length : 0;

  return (
    <section id="ofertas" className="k-wrap k-seccion k-aparece">
      <header className="k-cabecera">
        <h2 className="k-titulo k-titulo--seccion">
          Ofertas
          <span className="k-rojo">hasta −{mayor}%.</span>
        </h2>
        <p className="k-cabecera__texto">
          {enOferta.length} {enOferta.length === 1 ? 'repuesto rebajado' : 'repuestos rebajados'}
          {moto && paraTuMoto > 0 && (
            <>
              , {paraTuMoto} para tu {nombreMoto(moto)}
            </>
          )}
          .{' '}
          <Link to="/products?oferta=1" className="k-enlace">
            Ver todas las ofertas →
          </Link>
        </p>
      </header>
      <div className="kc-grilla">
        {ordenadas.slice(0, MAXIMO).map((p, i) => (
          <ProductCard key={p.id} producto={p} indice={i} onVistaRapida={setVistaRapida} />
        ))}
      </div>
      {vistaRapida && <QuickView producto={vistaRapida} onCerrar={() => setVistaRapida(null)} />}
    </section>
  );
}
