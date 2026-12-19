// Panel de administrador. Se carga aparte (React.lazy en App.jsx): quien solo
// compra en la tienda nunca descarga este código.
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import '../styles/admin.css';
import { AuthProvider, RutaAdmin } from './auth';
import { DatosAdminProvider } from './datos';
import { ToastProvider } from './toast';
import Layout from './Layout';
import Entrar from './paginas/Entrar';
import Resumen from './paginas/Resumen';

const Productos = lazy(() => import('./paginas/Productos'));
const ProductoForm = lazy(() => import('./paginas/ProductoForm'));
const Categorias = lazy(() => import('./paginas/Categorias'));
const Tienda = lazy(() => import('./paginas/Tienda'));
const Puntos = lazy(() => import('./paginas/Puntos'));
const Pedidos = lazy(() => import('./paginas/Pedidos'));

const Cargando = () => <div className="adm-cargando" aria-label="Cargando" />;

export default function AdminApp() {
  return (
    <div className="adm">
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="entrar" element={<Entrar />} />
            <Route
              element={
                <RutaAdmin>
                  <DatosAdminProvider>
                    <Suspense fallback={<Cargando />}>
                      <Layout />
                    </Suspense>
                  </DatosAdminProvider>
                </RutaAdmin>
              }
            >
              <Route index element={<Resumen />} />
              <Route path="productos" element={<Suspense fallback={<Cargando />}><Productos /></Suspense>} />
              <Route path="productos/nuevo" element={<Suspense fallback={<Cargando />}><ProductoForm /></Suspense>} />
              <Route path="productos/:id" element={<Suspense fallback={<Cargando />}><ProductoForm /></Suspense>} />
              <Route path="categorias" element={<Suspense fallback={<Cargando />}><Categorias /></Suspense>} />
              <Route path="tienda" element={<Suspense fallback={<Cargando />}><Tienda /></Suspense>} />
              <Route path="puntos" element={<Suspense fallback={<Cargando />}><Puntos /></Suspense>} />
              <Route path="pedidos" element={<Suspense fallback={<Cargando />}><Pedidos /></Suspense>} />
              <Route path="*" element={<Resumen />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </div>
  );
}
