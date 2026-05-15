import { useEffect, useState } from 'react';
import { authService } from '../services/api';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', nombre: '', rol: 'vendedor' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const { data } = await authService.getUsuarios();
      setUsuarios(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await authService.crearUsuario(form);
      setSuccess('Usuario creado correctamente');
      setShowForm(false);
      setForm({ email: '', password: '', nombre: '', rol: 'vendedor' });
      cargarUsuarios();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear usuario');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <div style={styles.header}>
        <h1>Usuarios</h1>
        <button onClick={() => setShowForm(true)} style={styles.btnPrimary}>
          + Nuevo usuario
        </button>
      </div>

      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2>Nuevo usuario</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
              <input
                type="text"
                placeholder="Nombre completo"
                value={form.nombre}
                onChange={(e) => setForm({...form, nombre: e.target.value})}
                style={styles.input}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                style={styles.input}
                required
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                style={styles.input}
                required
                minLength={4}
              />
              <select
                value={form.rol}
                onChange={(e) => setForm({...form, rol: e.target.value})}
                style={styles.input}
              >
                <option value="vendedor">Vendedor</option>
                <option value="admin">Administrador</option>
              </select>
              {error && <p style={styles.error}>{error}</p>}
              {success && <p style={styles.success}>{success}</p>}
              <div style={styles.acciones}>
                <button type="button" onClick={() => { setShowForm(false); setError(''); }} style={styles.btnCancel}>Cancelar</button>
                <button type="submit" style={styles.btnPrimary}>Crear</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={styles.grid}>
        {usuarios.map(u => (
          <div key={u.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={u.rol === 'admin' ? styles.badgeAdmin : styles.badgeVendedor}>
                {u.rol === 'admin' ? '👑 Admin' : '🛒 Vendedor'}
              </span>
            </div>
            <h3 style={styles.nombre}>{u.nombre}</h3>
            <p style={styles.email}>{u.email}</p>
            <p style={styles.fecha}>Creado: {formatDate(u.createdAt)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  btnPrimary: { background: '#d63384', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' },
  card: { background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
  cardHeader: { marginBottom: '0.5rem' },
  badgeAdmin: { background: '#d63384', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' },
  badgeVendedor: { background: '#4a5568', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' },
  nombre: { margin: '0.5rem 0', fontSize: '1.1rem' },
  email: { color: '#718096', margin: '0 0 0.5rem 0' },
  fecha: { color: '#a0aec0', fontSize: '0.8rem', margin: 0 },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalContent: { background: 'white', padding: '2rem', borderRadius: '8px', width: '400px' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  input: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' },
  error: { color: 'red', margin: 0 },
  success: { color: 'green', margin: 0 },
  acciones: { display: 'flex', gap: '0.5rem', marginTop: '0.5rem' },
  btnCancel: { padding: '0.5rem 1rem', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' },
};