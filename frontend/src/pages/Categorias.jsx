import { useEffect, useState } from 'react';
import { categoriasService } from '../services/api';

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ nombre: '', descripcion: '' });

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      const { data } = await categoriasService.getAll();
      setCategorias(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editando) {
        await categoriasService.update(editando, form);
      } else {
        await categoriasService.create(form);
      }
      setShowForm(false);
      setEditando(null);
      setForm({ nombre: '', descripcion: '' });
      cargarCategorias();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al guardar');
    }
  };

  const handleEdit = (cat) => {
    setEditando(cat.id);
    setForm({ nombre: cat.nombre, descripcion: cat.descripcion || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar categoría?')) {
      try {
        await categoriasService.delete(id);
        cargarCategorias();
      } catch (err) {
        alert('Error al eliminar');
      }
    }
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <div style={styles.header}>
        <h1>Categorías</h1>
        <button onClick={() => { setShowForm(true); setEditando(null); setForm({ nombre: '', descripcion: '' }); }} style={styles.btnPrimary}>
          + Nueva categoría
        </button>
      </div>

      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2>{editando ? 'Editar' : 'Nueva'} categoría</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
              <input
                placeholder="Nombre"
                value={form.nombre}
                onChange={(e) => setForm({...form, nombre: e.target.value})}
                style={styles.input}
                required
              />
              <input
                placeholder="Descripción"
                value={form.descripcion}
                onChange={(e) => setForm({...form, descripcion: e.target.value})}
                style={styles.input}
              />
              <div style={styles.acciones}>
                <button type="button" onClick={() => setShowForm(false)} style={styles.btnCancel}>Cancelar</button>
                <button type="submit" style={styles.btnPrimary}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={styles.grid}>
        {categorias.map(cat => (
          <div key={cat.id} style={styles.card}>
            <h3>{cat.nombre}</h3>
            <p>{cat.descripcion || 'Sin descripción'}</p>
            <p style={styles.sub}>{cat._count?.productos || 0} productos</p>
            <div style={styles.acciones}>
              <button onClick={() => handleEdit(cat)} style={styles.btnSmall}>Editar</button>
              <button onClick={() => handleDelete(cat.id)} style={styles.btnDelete}>Eliminar</button>
            </div>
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
  sub: { color: '#718096', fontSize: '0.9rem', margin: '0.5rem 0' },
  acciones: { display: 'flex', gap: '0.5rem', marginTop: '0.5rem' },
  btnSmall: { padding: '0.25rem 0.5rem', background: '#4a5568', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  btnDelete: { padding: '0.25rem 0.5rem', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalContent: { background: 'white', padding: '2rem', borderRadius: '8px', width: '400px' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  input: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' },
  btnCancel: { padding: '0.5rem 1rem', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' },
};