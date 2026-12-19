import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import { useAdmin } from './datos';
import { Cargando, SucioContexto } from './ui';
import { iniciales, pendientes } from './util';

export default function Layout() {
  const { admin, salir } = useAuth();
  const datos = useAdmin();
  const [sucio, setSucio] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMenu(false), [pathname]);

  const faltan = datos.cargado ? pendientes(datos.tienda, datos.puntos).filter((p) => !p.listo && p.clave !== 'puntos').length : 0;
  const nuevos = datos.pedidos?.filter((p) => p.estado === 'nuevo').length ?? 0;

  const enlaces = [
    { to: '/admin', icono: 'bi-grid-1x2', texto: 'Resumen', fin: true },
    { to: '/admin/productos', icono: 'bi-box-seam', texto: 'Productos', n: datos.productos?.length },
    { to: '/admin/categorias', icono: 'bi-tags', texto: 'Categorías', n: datos.categorias?.length },
    { to: '/admin/tienda', icono: 'bi-shop', texto: 'Datos de la tienda', pill: faltan ? ['ambar', faltan] : null },
    { to: '/admin/puntos', icono: 'bi-geo-alt', texto: 'Sedes y talleres', n: datos.puntos?.length },
    { to: '/admin/pedidos', icono: 'bi-receipt', texto: 'Pedidos', pill: nuevos ? ['rojo', nuevos] : null },
  ];

  // Si hay cambios sin guardar, se pregunta antes de cambiar de página.
  const alSalir = (e) => {
    if (sucio && !window.confirm('Tienes cambios sin guardar. ¿Salir sin guardar?')) e.preventDefault();
  };

  return (
    <SucioContexto.Provider value={{ sucio, setSucio }}>
      <div className={`adm-layout ${menu ? 'menu-abierto' : ''}`}>
        <button type="button" className="adm-hamburguesa" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Menú del panel">
          <i className={`bi ${menu ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
        </button>

        <aside className="adm-lateral" aria-label="Menú del panel">
          <NavLink to="/admin" className="adm-marca" onClick={alSalir}>
            <img src="/image/beijian2.0.png" alt="" width="44" height="26" />
            <span>Beijian Parts</span>
          </NavLink>
          <p className="adm-mono adm-lateral__etiqueta">Panel</p>
          <nav>
            <ul className="adm-menu">
              {enlaces.map((e) => (
                <li key={e.to}>
                  <NavLink to={e.to} end={e.fin} onClick={alSalir} className={({ isActive }) => (isActive ? 'is-activo' : '')}>
                    <i className={`bi ${e.icono}`} aria-hidden="true" />
                    <span className="adm-menu__texto">{e.texto}</span>
                    {e.pill ? (
                      <span className={`adm-pill adm-pill--${e.pill[0]}`}>{e.pill[1]}</span>
                    ) : (
                      e.n !== undefined && <span className="adm-menu__n">{e.n}</span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="adm-lateral__pie">
            <div className="adm-estado-guardado" aria-live="polite">
              {datos.guardando ? (
                <>
                  <Cargando texto="Guardando" /> <strong>Guardando…</strong>
                </>
              ) : (
                <>
                  <span className="adm-punto adm-punto--verde" aria-hidden="true" /> <strong>Todo guardado</strong>
                </>
              )}
              <span>Los cambios se ven en la tienda al recargarla</span>
            </div>
            <div className="adm-usuario">
              <span className="adm-avatar" aria-hidden="true">
                {iniciales(admin?.nombre)}
              </span>
              <span className="adm-usuario__texto">
                <strong>{admin?.nombre}</strong>
                <span>Administrador</span>
              </span>
              <button type="button" className="adm-icono" onClick={salir} aria-label="Cerrar sesión" title="Cerrar sesión">
                <i className="bi bi-box-arrow-right" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>

        <main className="adm-contenido">
          {datos.error ? (
            <div className="adm-error-carga" role="alert">
              <i className="bi bi-wifi-off" aria-hidden="true" />
              <h2>No se pudieron cargar los datos</h2>
              <p>{datos.error}</p>
              <button type="button" className="adm-btn adm-btn--rojo" onClick={datos.recargar}>
                Intentar otra vez
              </button>
            </div>
          ) : datos.cargado ? (
            <Outlet />
          ) : (
            <div className="adm-cargando" aria-label="Cargando datos" />
          )}
        </main>
      </div>
    </SucioContexto.Provider>
  );
}
