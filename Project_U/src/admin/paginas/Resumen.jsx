import { Link } from 'react-router-dom';
import { formatearPrecio } from '../../utils/formato';
import { useAuth } from '../auth';
import { useAdmin } from '../datos';
import { BotonLink, Pastilla, Topbar } from '../ui';
import { enOferta, fechaRelativa, pendientes } from '../util';

export default function Resumen() {
  const { admin } = useAuth();
  const { productos, categorias, tienda, puntos, pedidos } = useAdmin();

  const visibles = productos.filter((p) => p.visible);
  const ofertas = visibles.filter(enOferta);
  const agotados = productos.filter((p) => !p.disponible);
  const nuevos = pedidos.filter((p) => p.estado === 'nuevo');
  const porHacer = pendientes(tienda, puntos);
  const faltan = porHacer.filter((p) => !p.listo).length;

  const porCategoria = categorias.map((c) => ({ ...c, n: visibles.filter((p) => p.categoria === c.id).length }));
  const maxCat = Math.max(1, ...porCategoria.map((c) => c.n));

  const ordenados = [...visibles].sort((a, b) => a.precio - b.precio);
  const promedio = visibles.length ? Math.round(visibles.reduce((s, p) => s + p.precio, 0) / visibles.length / 100) * 100 : 0;
  const nombre = admin?.nombre?.split(' ')[0] ?? '';

  const tarjetas = [
    {
      to: '/admin/productos?estado=visibles',
      titulo: 'Repuestos visibles',
      valor: visibles.length,
      nota: `${productos.length - visibles.length} ocultos · ${productos.length} en total`,
    },
    {
      to: '/admin/productos?estado=oferta',
      titulo: 'Ofertas activas',
      valor: ofertas.length,
      rojo: true,
      nota: ofertas.length ? [...new Set(ofertas.map((p) => p.marca))].join(' · ') : 'Ningún repuesto en oferta',
    },
    {
      to: '/admin/productos?estado=agotados',
      titulo: 'Agotados',
      valor: agotados.length,
      rojo: agotados.length > 0,
      nota: `${productos.length - agotados.length} disponibles`,
    },
    {
      to: '/admin/pedidos',
      titulo: 'Pedidos nuevos',
      valor: nuevos.length,
      rojo: nuevos.length > 0,
      nota: `${pedidos.length} en total`,
    },
  ];

  return (
    <>
      <Topbar ruta="RESUMEN" titulo="Resumen" />

      <div className="adm-pagina adm-entra">
        <header className="adm-saludo">
          <div>
            <p className="adm-mono adm-rojo">Resumen</p>
            <h2 className="adm-saludo__titulo">
              Hola, <span className="adm-rojo">{nombre}</span>
            </h2>
            <p className="adm-texto-2">Así está la tienda ahora mismo.</p>
          </div>
          <div className="adm-saludo__acciones">
            <BotonLink to="/admin/tienda#whatsapp">
              <i className="bi bi-whatsapp" aria-hidden="true" /> Cambiar WhatsApp
            </BotonLink>
            <BotonLink to="/admin/productos/nuevo" rojo>
              <i className="bi bi-plus-lg" aria-hidden="true" /> Nuevo repuesto
            </BotonLink>
          </div>
        </header>

        <div className="adm-stats">
          {tarjetas.map((t) => (
            <Link key={t.titulo} to={t.to} className="adm-tarjeta adm-stat">
              <span className="adm-mono">{t.titulo}</span>
              <strong className={`adm-stat__valor ${t.rojo ? 'adm-rojo' : ''}`}>{t.valor}</strong>
              <span className="adm-stat__nota">{t.nota}</span>
              <i className="bi bi-arrow-up-right adm-stat__flecha" aria-hidden="true" />
            </Link>
          ))}
        </div>

        <div className="adm-columnas-resumen">
          <section className="adm-tarjeta" aria-labelledby="por-completar">
            <div className="adm-tarjeta__cabeza">
              <h3 id="por-completar">Por completar</h3>
              {faltan > 0 ? <Pastilla color="ambar">{faltan}</Pastilla> : <Pastilla color="verde">Listo</Pastilla>}
            </div>
            <ul className="adm-pendientes">
              {porHacer.map((p) => (
                <li key={p.clave}>
                  <Link to={p.ruta} className={p.listo ? 'is-listo' : ''}>
                    <span className={`adm-pendientes__icono ${p.listo ? 'is-listo' : ''}`} aria-hidden="true">
                      {p.listo ? <i className="bi bi-check-lg" /> : '!'}
                    </span>
                    <span className="adm-pendientes__texto">
                      <strong>{p.texto}</strong>
                      {!p.listo && p.nota && <span>{p.nota}</span>}
                    </span>
                    <span className="adm-oculto">{p.listo ? 'listo' : 'pendiente'}</span>
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="adm-tarjeta" aria-labelledby="por-categoria">
            <div className="adm-tarjeta__cabeza">
              <h3 id="por-categoria">Repuestos por categoría</h3>
              <span className="adm-mono">Visibles</span>
            </div>
            <ul className="adm-barras">
              {porCategoria.map((c, i) => (
                <li key={c.id}>
                  <Link to={`/admin/productos?categoria=${c.id}`}>
                    <span className="adm-barras__nombre">{c.nombre}</span>
                    <span className="adm-barras__pista" aria-hidden="true">
                      <span style={{ width: `${(c.n / maxCat) * 100}%`, animationDelay: `${i * 60}ms` }} />
                    </span>
                    <span className="adm-barras__n">{c.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="adm-columnas-resumen">
          <section className="adm-tarjeta" aria-labelledby="precios">
            <div className="adm-tarjeta__cabeza">
              <h3 id="precios">Precios</h3>
              <span className="adm-mono">De lo visible</span>
            </div>
            {ordenados.length ? (
              <dl className="adm-precios">
                <div>
                  <dt className="adm-mono">Más barato</dt>
                  <dd>
                    <strong>{formatearPrecio(ordenados[0].precio)}</strong>
                    <span>{ordenados[0].nombre}</span>
                  </dd>
                </div>
                <div>
                  <dt className="adm-mono">Promedio</dt>
                  <dd>
                    <strong>{formatearPrecio(promedio)}</strong>
                    <span>{visibles.length} repuestos</span>
                  </dd>
                </div>
                <div>
                  <dt className="adm-mono">Más caro</dt>
                  <dd>
                    <strong>{formatearPrecio(ordenados.at(-1).precio)}</strong>
                    <span>{ordenados.at(-1).nombre}</span>
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="adm-texto-2">Todavía no hay repuestos visibles.</p>
            )}
          </section>

          <section className="adm-tarjeta" aria-labelledby="ultimos-pedidos">
            <div className="adm-tarjeta__cabeza">
              <h3 id="ultimos-pedidos">Últimos pedidos</h3>
              <Link to="/admin/pedidos" className="adm-enlace">
                Ver todos →
              </Link>
            </div>
            {pedidos.length ? (
              <ul className="adm-mini-pedidos">
                {pedidos.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <span className="adm-mono">#{String(p.id).padStart(4, '0')}</span>
                    <span>{p.clienteNombre || 'Sin nombre'}</span>
                    <span className="adm-texto-2">{fechaRelativa(p.creado)}</span>
                    <strong>{formatearPrecio(p.total)}</strong>
                    <EstadoPedido estado={p.estado} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="adm-texto-2">
                Aún no hay pedidos. Llegan aquí cuando un cliente toca “Pedir por WhatsApp” en el carrito.
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

const ESTADOS = {
  nuevo: ['rojo', 'Nuevo'],
  confirmado: ['ambar', 'Confirmado'],
  entregado: ['verde', 'Entregado'],
  cancelado: ['gris', 'Cancelado'],
};

export function EstadoPedido({ estado }) {
  const [color, texto] = ESTADOS[estado] ?? ['gris', estado];
  return <Pastilla color={color}>{texto}</Pastilla>;
}
