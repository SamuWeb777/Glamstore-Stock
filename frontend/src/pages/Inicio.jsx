import { useEffect, useState } from 'react';
import { ventasService } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Inicio() {
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ventasSemana, setVentasSemana] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const { data } = await ventasService.getResumen();
      setResumen(data);
      await cargarVentasSemana();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cargarVentasSemana = async () => {
    const dias = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      dias.push(fecha.toISOString().split('T')[0]);
    }
    try {
      const { data } = await ventasService.getAll({ desde: dias[0], hasta: dias[6] });
      const porDia = dias.map(dia => {
        const delDia = data.filter(v => v.fecha.startsWith(dia));
        return {
          dia: new Date(dia).toLocaleDateString('es-AR', { weekday: 'short' }),
          total: delDia.reduce((acc, v) => acc + v.total, 0),
          cantidad: delDia.length
        };
      });
      setVentasSemana(porDia);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p>Cargando...</p>;

  const COLORS = ['#d63384', '#6f42c1', '#20c997', '#fd7e14'];

  return (
    <div>
      <h1>Dashboard</h1>
      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>Ventas de hoy</h3>
          <p style={styles.monto}>${resumen?.ventasHoy?.toFixed(2) || '0.00'}</p>
          <p style={styles.sub}>{resumen?.cantidadVentasHoy || 0} ventas</p>
        </div>
        <div style={styles.card}>
          <h3>Total stock</h3>
          <p style={styles.monto}>{resumen?.totalStock || 0}</p>
          <p style={styles.sub}>unidades en inventario</p>
        </div>
        <div style={{...styles.card, background: '#fff3cd'}}>
          <h3>Productos bajo stock</h3>
          <p style={styles.monto}>{resumen?.productosBajoStock?.length || 0}</p>
          <p style={styles.sub}>revisar</p>
        </div>
      </div>

      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3>Ventas de la semana</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={ventasSemana}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dia" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#d63384" name="Ventas $" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={styles.chartCard}>
          <h3>Estado del stock</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Normal', value: (resumen?.totalStock || 0) - (resumen?.productosBajoStock?.reduce((a, b) => a + b.stockActual, 0) || 0) },
                  { name: 'Bajo', value: resumen?.productosBajoStock?.reduce((a, b) => a + b.stockActual, 0) || 0 }
                ]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                dataKey="value"
                label
              >
                <Cell fill="#20c997" />
                <Cell fill="#fd7e14" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {resumen?.productosBajoStock?.length > 0 && (
        <div style={styles.alert}>
          <h3>⚠️ Productos con stock bajo</h3>
          <ul>
            {resumen.productosBajoStock.map(p => (
              <li key={p.id}>{p.nombre} - Stock: {p.stockActual} (mín: {p.stockMinimo})</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginTop: '1rem',
    marginBottom: '2rem',
  },
  card: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem',
  },
  chartCard: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  monto: {
    fontSize: '2rem',
    fontWeight: 'bold',
    margin: '0.5rem 0',
    color: '#2d3748',
  },
  sub: {
    color: '#718096',
    margin: 0,
    fontSize: '0.9rem',
  },
  alert: {
    padding: '1rem',
    background: '#fff3cd',
    borderRadius: '8px',
    border: '1px solid #ffc107',
  },
};