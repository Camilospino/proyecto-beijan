import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Cargando, useTemblor } from '../ui';

const CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function Entrar() {
  const { admin, entrar, errorConexion } = useAuth();
  const navegar = useNavigate();
  const { state } = useLocation();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [errores, setErrores] = useState({});
  const [general, setGeneral] = useState('');
  const [olvido, setOlvido] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [temblor, setTemblor] = useState('');
  const siguienteTemblor = useTemblor();

  if (admin) return <Navigate to={state?.desde ?? '/admin'} replace />;

  const enviar = async (e) => {
    e.preventDefault();
    const nuevos = {};
    if (!correo.trim()) nuevos.correo = 'Escribe tu correo';
    else if (!CORREO.test(correo.trim())) nuevos.correo = 'Ese correo no parece válido';
    if (!clave) nuevos.clave = 'Escribe tu contraseña';
    setErrores(nuevos);
    setGeneral('');
    if (Object.keys(nuevos).length) {
      setTemblor(siguienteTemblor());
      document.getElementById(nuevos.correo ? 'entrar-correo' : 'entrar-clave')?.focus();
      return;
    }
    setEnviando(true);
    try {
      await entrar(correo.trim(), clave);
      navegar(state?.desde ?? '/admin', { replace: true });
    } catch (error) {
      setGeneral(error.message);
      setTemblor(siguienteTemblor());
      setEnviando(false);
    }
  };

  return (
    <div className="adm-entrar">
      <div className="adm-entrar__fondo" aria-hidden="true">
        <span>ADMIN</span>
      </div>

      <header className="adm-entrar__cabeza">
        <Link to="/admin" className="adm-marca">
          <img src="/image/beijian2.0.png" alt="" width="44" height="26" />
          <span>Beijian Parts</span>
          <span className="adm-pill adm-pill--gris">Panel</span>
        </Link>
        {/* Enlace normal (no de React): la tienda carga sus datos al abrirse. */}
        <a href="/" className="adm-enlace-suave">
          ← Volver a la tienda
        </a>
      </header>

      <main className="adm-entrar__centro">
        <form className={`adm-entrar__tarjeta ${temblor}`} onSubmit={enviar} noValidate>
          <span className="adm-entrar__candado" aria-hidden="true">
            <i className="bi bi-lock-fill" />
          </span>
          <p className="adm-mono">Panel de administración</p>
          <h1 className="adm-entrar__titulo">
            Entra al <span className="adm-rojo">panel</span>
          </h1>
          <p className="adm-entrar__texto">Maneja el catálogo, los precios y los datos de la tienda.</p>

          {(general || errorConexion) && (
            <p className="adm-aviso adm-aviso--rojo" role="alert">
              <i className="bi bi-exclamation-circle" aria-hidden="true" /> {general || errorConexion}
            </p>
          )}

          <div className={`adm-campo ${errores.correo ? 'is-error' : ''}`}>
            <div className="adm-campo__cabeza">
              <label htmlFor="entrar-correo">Correo</label>
            </div>
            <input
              id="entrar-correo"
              className="adm-input"
              type="email"
              autoComplete="username"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              aria-invalid={Boolean(errores.correo)}
              aria-describedby={errores.correo ? 'entrar-correo-error' : undefined}
              autoFocus
            />
            {errores.correo && (
              <p id="entrar-correo-error" className="adm-campo__error" role="alert">
                {errores.correo}
              </p>
            )}
          </div>

          <div className={`adm-campo ${errores.clave ? 'is-error' : ''}`}>
            <div className="adm-campo__cabeza">
              <label htmlFor="entrar-clave">Contraseña</label>
              <button type="button" className="adm-enlace-suave adm-campo__extra" onClick={() => setOlvido((v) => !v)} aria-expanded={olvido}>
                ¿Olvidaste tu contraseña?
              </button>
            </div>
            <div className="adm-con-boton">
              <input
                id="entrar-clave"
                className="adm-input"
                type={ver ? 'text' : 'password'}
                autoComplete="current-password"
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                aria-invalid={Boolean(errores.clave)}
                aria-describedby={errores.clave ? 'entrar-clave-error' : undefined}
              />
              <button type="button" className="adm-icono" onClick={() => setVer((v) => !v)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver}>
                <i className={`bi ${ver ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
              </button>
            </div>
            {errores.clave && (
              <p id="entrar-clave-error" className="adm-campo__error" role="alert">
                {errores.clave}
              </p>
            )}
          </div>

          {olvido && (
            <p className="adm-aviso adm-aviso--verde">
              Pídele al otro administrador que te la cambie, o córrelo en el servidor:
              <code>cd server && npm run admin:clave</code>
            </p>
          )}

          <button type="submit" className="adm-btn adm-btn--rojo adm-entrar__boton" disabled={enviando}>
            {enviando ? (
              <>
                <Cargando /> Entrando…
              </>
            ) : (
              'Entrar'
            )}
          </button>

          <p className="adm-entrar__nota">
            <i className="bi bi-info-circle" aria-hidden="true" /> Aquí no hay registro. Las cuentas de administrador se crean
            a mano.
          </p>
        </form>
      </main>
    </div>
  );
}
