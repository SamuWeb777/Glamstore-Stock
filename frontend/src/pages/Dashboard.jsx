import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.rol === 'admin';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar} className="sidebar">
        <h2 style={styles.logo}>GlamStock</h2>
        <nav style={styles.nav}>
          <Link to="/" style={location.pathname === '/' ? {...styles.link, ...styles.linkActive} : styles.link}>📊 Inicio</Link>
          <Link to="/productos" style={location.pathname === '/productos' ? {...styles.link, ...styles.linkActive} : styles.link}>📦 Productos</Link>
          <Link to="/ventas" style={location.pathname === '/ventas' ? {...styles.link, ...styles.linkActive} : styles.link}>💰 Ventas</Link>
          {isAdmin && (
            <Link to="/categorias" style={location.pathname === '/categorias' ? {...styles.link, ...styles.linkActive} : styles.link}>🏷️ Categorías</Link>
          )}
          {isAdmin && (
            <Link to="/usuarios" style={location.pathname === '/usuarios' ? {...styles.link, ...styles.linkActive} : styles.link}>👥 Usuarios</Link>
          )}
        </nav>
        <div style={styles.user}>
          <p style={styles.userName}>{user?.nombre}</p>
          <p style={styles.rol}>{isAdmin ? '👑 Administrador' : '🛒 Vendedor'}</p>
          <button onClick={handleLogout} style={styles.logout}>Cerrar sesión</button>
        </div>
      </aside>
      <main style={styles.content} className="content">
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
  },
  sidebar: {
    width: '250px',
    background: '#2d3748',
    color: 'white',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
  },
  logo: {
    color: '#d63384',
    marginBottom: '2rem',
    textAlign: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
  },
  link: {
    padding: '0.75rem',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
    transition: 'background 0.2s',
  },
  linkActive: {
    background: '#d63384',
  },
  user: {
    borderTop: '1px solid #4a5568',
    paddingTop: '1rem',
  },
  userName: {
    margin: '0 0 0.25rem 0',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  rol: {
    margin: '0 0 0.5rem 0',
    fontSize: '0.8rem',
    color: '#a0aec0',
  },
  logout: {
    background: '#e53e3e',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    width: '100%',
  },
  content: {
    flex: 1,
    padding: '2rem',
    background: '#f5f5f5',
    overflowY: 'auto',
  },
};