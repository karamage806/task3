import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { exportToCSV } from '../../utils/export';
import './Dashboard.css';

const COLORS = ['#f5a623', '#1a6b4a', '#2dbd7f', '#ef4444'];
const STATUS_LABELS = ['pending', 'confirmed', 'completed', 'cancelled'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [myServices, setMyServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calls = [api.get('/bookings/stats'), api.get('/bookings?limit=50')];
    if (user?.role === 'provider') calls.push(api.get('/services/my'));
    Promise.all(calls).then(([s, b, sv]) => {
      setStats(s.data);
      setBookings(b.data);
      if (sv) setMyServices(sv.data);
    }).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="container dash-loading">Loading…</div>;

  const pieData = STATUS_LABELS.map((s, i) => ({ name: s, value: Number(stats?.totals?.[s] || 0), color: COLORS[i] })).filter(d => d.value > 0);
  const barData = (stats?.monthly || []).map(m => ({ month: m.month.slice(5), count: Number(m.count) }));

  const handleExport = () => {
    exportToCSV(bookings.map(b => ({
      id: b.id, service: b.service_title, provider: b.provider_name,
      client: b.client_name, status: b.status, date: b.scheduled_at, price: b.price,
    })), 'my-bookings.csv');
  };

  return (
    <div className="dash-page">
      <div className="container">
        <div className="dash-header">
          <div>
            <h1>Welcome back, {user.name.split(' ')[0]} 👋</h1>
            <p style={{ color: 'var(--text-muted)' }}>Here's what's happening with your bookings</p>
          </div>
          <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
            <button className="btn btn--ghost btn--sm" onClick={handleExport}>⬇ Export CSV</button>
            {user.role === 'provider' && <Link to="/services/new" className="btn btn--primary btn--sm">+ New service</Link>}
          </div>
        </div>

        {/* Stat cards */}
        <div className="dash-stats">
          {STATUS_LABELS.map((s, i) => (
            <div key={s} className="stat-card" style={{ '--accent-color': COLORS[i] }}>
              <div className="stat-card__value">{stats?.totals?.[s] || 0}</div>
              <div className="stat-card__label">{s}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="dash-charts">
          <div className="chart-card">
            <h2>Bookings over 6 months</h2>
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData}>
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  <Bar dataKey="count" fill="var(--accent)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ color: 'var(--text-muted)', paddingTop: '1rem' }}>No data yet</p>}
          </div>

          <div className="chart-card">
            <h2>Booking status</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Legend iconType="circle" />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ color: 'var(--text-muted)', paddingTop: '1rem' }}>No bookings yet</p>}
          </div>
        </div>

        {/* Provider's services */}
        {user.role === 'provider' && myServices.length > 0 && (
          <div className="dash-section">
            <h2>Your listings</h2>
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead><tr><th>Title</th><th>Category</th><th>Price</th><th>Rating</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {myServices.map(s => (
                    <tr key={s.id}>
                      <td>{s.title}</td><td>{s.category}</td><td>${s.price}</td>
                      <td>⭐ {Number(s.avg_rating).toFixed(1)}</td>
                      <td><span className={`badge badge--${s.is_active ? 'success' : 'neutral'}`}>{s.is_active ? 'active' : 'paused'}</span></td>
                      <td><Link to={`/services/${s.id}/edit`} style={{ color: 'var(--accent)', fontSize: '.85rem' }}>Edit</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent bookings */}
        <div className="dash-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Recent bookings</h2>
            <Link to="/bookings" style={{ color: 'var(--accent)', fontSize: '.875rem' }}>View all →</Link>
          </div>
          {bookings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No bookings yet. <Link to="/services" style={{ color: 'var(--accent)' }}>Browse services</Link></p>
          ) : (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead><tr><th>Service</th><th>Provider</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  {bookings.slice(0, 5).map(b => (
                    <tr key={b.id}>
                      <td>{b.service_title}</td>
                      <td>{b.provider_name}</td>
                      <td>{new Date(b.scheduled_at).toLocaleDateString()}</td>
                      <td><span className={`badge badge--${b.status}`}>{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
