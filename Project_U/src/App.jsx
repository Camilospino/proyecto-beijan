import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import CartProvider from './context/CartProvider';
import CustomNavbar from './components/Navbar';
import Footer from './components/Footer';
import CartPanel from './components/CartPanel';
import WhatsAppButton from './components/WhatsAppButton';
import Home from './pages/Home';
import Products from './pages/Products';
import { buscarProducto } from './data/productos';
import ProductDetail from './pages/ProductDetail';
import SearchResults from './components/SearchResult';
import Nosotros from './pages/Nosotros';
import Proximamente from './pages/Proximamente';
import NoEncontrada from './pages/NoEncontrada';
import AvisoTienda from './components/AvisoTienda';

// El panel de administrador se descarga solo al entrar a /admin.
const AdminApp = lazy(() => import('./admin/AdminApp'));

// Secciones que aparecen en el menú pero todavía no están hechas.
const PROXIMAMENTE = {
  '/perfil': 'Mi perfil',
  '/pedidos': 'Mis pedidos',
  '/favoritos': 'Lista de deseos',
  '/direcciones': 'Mis direcciones',
  '/terminos': 'Términos y condiciones',
  '/privacidad': 'Política de privacidad',
  '/envios': 'Envíos y devoluciones',
};

// Al cambiar de página, volver arriba (si no, se abre a mitad de la página).
function VolverArriba() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// La portada, el catálogo y la ficha de producto traen su propio encabezado y pie (diseño K). Las
// demás páginas usan la barra y el pie de siempre.
function Estructura() {
  const { pathname } = useLocation();

  // El panel trae su propia estructura: sin barra, pie, carrito ni WhatsApp.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh', background: '#07080b' }} />}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    );
  }

  // Páginas con el diseño K: traen su propio encabezado y pie.
  // La ficha de producto solo si el producto existe; si no, sale la página
  // "no encontrada" con la barra de siempre.
  const ficha = pathname.match(/^\/producto\/([^/]+)\/?$/);
  const esK = pathname === '/' || pathname === '/products' || Boolean(ficha && buscarProducto(ficha[1]));

  const rutas = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/producto/:id" element={<ProductDetail />} />
      <Route path="/search" element={<SearchResults />} />
      <Route path="/nosotros" element={<Nosotros />} />
      {Object.entries(PROXIMAMENTE).map(([ruta, titulo]) => (
        <Route key={ruta} path={ruta} element={<Proximamente titulo={titulo} />} />
      ))}
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  );

  return (
    <>
      <VolverArriba />
      <AvisoTienda />
      {esK ? (
        rutas
      ) : (
        <>
          <CustomNavbar />
          <main>{rutas}</main>
          <Footer />
        </>
      )}
      <CartPanel />
      <WhatsAppButton k={esK} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Estructura />
      </CartProvider>
    </BrowserRouter>
  );
}
