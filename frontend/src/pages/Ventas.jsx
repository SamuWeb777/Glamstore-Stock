import { useEffect, useState } from 'react';
import { ventasService, productosService } from '../services/api';

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNueva, setShowNueva] = useState(false);
  const [carrito, setCarrito] = useState([]);
  const [filtros, setFiltros] = useState({ desde: '', hasta: '' });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [v, p] = await Promise.all([
        ventasService.getAll(filtros),
        productosService.getAll()
      ]);
      setVentas(v.data);
      setProductos(p.data.filter(prod => prod.stockActual > 0));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const agregarAlCarrito = (producto) => {
    const existente = carrito.find(c => c.productoId === producto.id);
    if (existente) {
      setCarrito(carrito.map(c => c.productoId === producto.id ? { ...c, cantidad: c.cantidad + 1 } : c));
    } else {
      setCarrito([...carrito, { productoId: producto.id, nombre: producto.nombre, precioUnitario: producto.precioVenta, cantidad: 1 }]);
    }
  };

  const actualizarCantidad = (productoId, cantidad) => {
    if (cantidad <= 0) {
      setCarrito(carrito.filter(c => c.productoId !== productoId));
    } else {
      setCarrito(carrito.map(c => c.productoId === productoId ? { ...c, cantidad } : c));
    }
  };

  const total = carrito.reduce((acc, item) => acc + (item.cantidad * item.precioUnitario), 0);

  const registrarVenta = async () => {
    if (carrito.length === 0) return;
    try {
      await ventasService.create({ items: carrito });
      setShowNueva(false);
      setCarrito([]);
      cargarDatos();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al registrar venta');
    }
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <div style={styles.header}>
        <h1>Ventas</h1>
        <button onClick={() => setShowNueva(true)} style={styles.btnPrimary}>
          + Nueva venta
        </button>
      </div>

      <div style={styles.filtros}>
        <input type="date" value={filtros.desde} onChange={(e) => setFiltros({...filtros, desde: e.target.value})} style={styles.input} />
        <input type="date" value={filtros.hasta} onChange={(e) => setFiltros({...filtros, hasta: e.target.value})} style={styles.input} />
        <button onClick={cargarDatos} style={styles.btn}>Filtrar</button>
      </div>

      {showNueva && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2>Nueva venta</h2>
            <div style={styles.gridModal}>
              <div>
                <h4>Productos</h4>
                <div style={styles.productosGrid}>
                  {productos.map(p => (
                    <button key={p.id} onClick={() => agregarAlCarrito(p)} style={styles.productoBtn}>
                      {p.nombre}<br/>${p.precioVenta}<br/>Stock: {p.stockActual}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4>Carrito</h4>
                {carrito.length === 0 ? <p>Sin productos</p> : (
                  <ul style={styles.carrito}>
                    {carrito.map(item => (
                      <li key={item.productoId} style={styles.carritoItem}>
                        <span>{item.nombre}</span>
                        <div style={styles.cantidadControl}>
                          <button onClick={() => actualizarCantidad(item.productoId, item.cantidad - 1)}>-</button>
                          <span>{item.cantidad}</span>
                          <button onClick={() => actualizarCantidad(item.productoId, item.cantidad + 1)}>+</button>
                        </div>
                        <span>${(item.cantidad * item.precioUnitario).toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p style={styles.total}>Total: ${total.toFixed(2)}</p>
                <div style={styles.acciones}>
                  <button onClick={() => { setShowNueva(false); setCarrito([]); }} style={styles.btnCancel}>Cancelar</button>
                  <button onClick={registrarVenta} disabled={carrito.length === 0} style={styles.btnPrimary}>Registrar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Método</th>
            <th>Cliente</th>
            <th>Items</th>
          </tr>
        </thead>
        <tbody>
          {ventas.map(v => (
            <tr key={v.id}>
              <td>#{v.id}</td>
              <td>{new Date(v.fecha).toLocaleString()}</td>
              <td>${v.total.toFixed(2)}</td>
              <td>{v.metodoPago}</td>
              <td>{v.cliente || '-'}</td>
              <td>{v.items.length} productos</td>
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
  input: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' },
  btn: { padding: '0.5rem 1rem', background: '#4a5568', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  table: { width: '100%', background: 'white', borderCollapse: 'collapse', borderRadius: '8px', overflow: 'hidden' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalContent: { background: 'white', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '900px', maxHeight: '80vh', overflowY: 'auto' },
  gridModal: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  productosGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' },
  productoBtn: { padding: '0.5rem', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', textAlign: 'left' },
  carrito: { listStyle: 'none', padding: 0, margin: 0 },
  carritoItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', borderBottom: '1px solid #eee' },
  cantidadControl: { display: 'flex', alignItems: 'center', gap: '0.25rem' },
  total: { fontWeight: 'bold', fontSize: '1.2rem', margin: '1rem 0', textAlign: 'right' },
  acciones: { display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' },
  btnCancel: { padding: '0.5rem 1rem', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' },
};