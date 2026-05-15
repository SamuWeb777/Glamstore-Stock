import { useEffect, useState } from 'react';
import { productosService, categoriasService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Productos() {
  const { user } = useAuth();
  const isAdmin = user?.rol === 'admin';
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState(null);
  const [filtro, setFiltro] = useState({ search: '', categoriaId: '' });

  const [form, setForm] = useState({
    nombre: '', descripcion: '', sku: '', precioCosto: 0, precioVenta: 0,
    stockActual: 0, stockMinimo: 5, categoriaId: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [prods, cats] = await Promise.all([
        productosService.getAll(),
        categoriasService.getAll()
      ]);
      setProductos(prods.data);
      setCategorias(cats.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const { data } = await productosService.getAll(filtro);
      setProductos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, categoriaId: form.categoriaId || null };
      if (editando) {
        await productosService.update(editando, data);
      } else {
        await productosService.create(data);
      }
      setShowForm(false);
      setEditando(null);
      setForm({ nombre: '', descripcion: '', sku: '', precioCosto: 0, precioVenta: 0, stockActual: 0, stockMinimo: 5, categoriaId: '' });
      cargarDatos();
    } catch (err) {
      alert('Error al guardar producto');
    }
  };

  const handleEdit = (prod) => {
    setEditando(prod.id);
    setForm({ ...prod, categoriaId: prod.categoriaId || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar producto?')) {
      try {
        await productosService.delete(id);
        cargarDatos();
      } catch (err) {
        alert('Error al eliminar');
      }
    }
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <div style={styles.header}>
        <h1>Productos</h1>
        <button onClick={() => { setShowForm(true); setEditando(null); setForm({ nombre: '', descripcion: '', sku: '', precioCosto: 0, precioVenta: 0, stockActual: 0, stockMinimo: 5, categoriaId: '' }); }} style={styles.btnPrimary}>
          + Nuevo producto
        </button>
      </div>

      <div style={styles.filtros}>
        <input
          placeholder="Buscar..."
          value={filtro.search}
          onChange={(e) => setFiltro({ ...filtro, search: e.target.value })}
          style={styles.input}
        />
        <select
          value={filtro.categoriaId}
          onChange={(e) => setFiltro({ ...filtro, categoriaId: e.target.value })}
          style={styles.select}
        >
          <option value="">Todas las categorías</option>
          {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <button onClick={handleSearch} style={styles.btn}>Buscar</button>
      </div>

      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2>{editando ? 'Editar' : 'Nuevo'} producto</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
              <input placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({...form, nombre: e.target.value})} style={styles.input} required />
              <input placeholder="Descripción" value={form.descripcion} onChange={(e) => setForm({...form, descripcion: e.target.value})} style={styles.input} />
              <input placeholder="SKU" value={form.sku} onChange={(e) => setForm({...form, sku: e.target.value})} style={styles.input} />
              <div style={styles.row}>
                <input type="number" placeholder="Precio costo" value={form.precioCosto} onChange={(e) => setForm({...form, precioCosto: parseFloat(e.target.value)})} style={styles.input} />
                <input type="number" placeholder="Precio venta" value={form.precioVenta} onChange={(e) => setForm({...form, precioVenta: parseFloat(e.target.value)})} style={styles.input} required />
              </div>
              <div style={styles.row}>
                <input type="number" placeholder="Stock actual" value={form.stockActual} onChange={(e) => setForm({...form, stockActual: parseInt(e.target.value)})} style={styles.input} />
                <input type="number" placeholder="Stock mínimo" value={form.stockMinimo} onChange={(e) => setForm({...form, stockMinimo: parseInt(e.target.value)})} style={styles.input} />
              </div>
              <select value={form.categoriaId} onChange={(e) => setForm({...form, categoriaId: e.target.value})} style={styles.input}>
                <option value="">Sin categoría</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
              <div style={styles.acciones}>
                <button type="button" onClick={() => setShowForm(false)} style={styles.btnCancel}>Cancelar</button>
                <button type="submit" style={styles.btnPrimary}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>SKU</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map(p => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{p.sku || '-'}</td>
              <td>{p.categoria?.nombre || '-'}</td>
              <td>${p.precioVenta}</td>
              <td style={{ color: p.stockActual <= p.stockMinimo ? 'red' : 'inherit' }}>{p.stockActual}</td>
              <td>
                <button onClick={() => handleEdit(p)} style={styles.btnSmall}>Editar</button>
                <button onClick={() => handleDelete(p.id)} style={styles.btnDelete}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  btnPrimary: { background: '#d63384', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' },
  filtros: { display: 'flex', gap: '0.5rem', marginBottom: '1rem' },
  input: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px', flex: 1 },
  select: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' },
  btn: { padding: '0.5rem 1rem', background: '#4a5568', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  table: { width: '100%', background: 'white', borderCollapse: 'collapse', borderRadius: '8px', overflow: 'hidden' },
  btnSmall: { padding: '0.25rem 0.5rem', background: '#4a5568', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '0.25rem' },
  btnDelete: { padding: '0.25rem 0.5rem', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalContent: { background: 'white', padding: '2rem', borderRadius: '8px', width: '400px', maxHeight: '80vh', overflowY: 'auto' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  row: { display: 'flex', gap: '0.5rem' },
  acciones: { display: 'flex', gap: '0.5rem', marginTop: '1rem' },
  btnCancel: { padding: '0.5rem 1rem', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' },
};