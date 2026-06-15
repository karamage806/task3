import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { exportToCSV } from '../../utils/export';
import './Bookings.css';

const STATUSES = ['', 'pending', 'confirmed', 'completed', 'cancelled'];

export default function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const load = async () => {
    setLoading(true);
    try {
      const q = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/bookings${q}`);
      setBookings(data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      toast.success(`Booking ${status}`);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const deleteBooking = async (id) => {
    if (!window.confirm('Delete this booking?')) return;
    try {
      await api.delete(`/bookings/${id}`);
      toast.success('Booking deleted');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const submitReview = async () => {
    try {
      await api.post('/reviews', { booking_id: reviewModal, ...reviewForm });
      toast.success('Review submitted!');
      setReviewModal(null);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const BASE = process.env.REACT_APP_API_URL?.replace('/api', '');

  return (
    <div className="bookings-page">
      <div className="container">
        <div className="bookings-header">
          <h1>My bookings</h1>
          <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
            <select className="form-input" style={{ width: 160 }} value={filter} onChange={e => setFilter(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s || 'All statuses'}</option>)}
            </select>
            <button className="btn btn--ghost btn--sm" onClick={() => exportToCSV(bookings.map(b => ({
              service: b.service_title, provider: b.provider_name, client: b.client_name,
              date: b.scheduled_at, status: b.status, price: b.price,
            })), 'bookings.csv')}>⬇ Export CSV</button>
          </div>
        </div>

        {loading ? (
          <div className="bookings-loading">Loading…</div>
        ) : bookings.length === 0 ? (
          <div className="bookings-empty">No bookings found.</div>
        ) : (
          <div className="bookings-list">
            {bookings.map(b => {
              const isClient = b.client_id === user.id;
              const isProvider = b.provider_id === user.id;
              return (
                <div key={b.id} className="booking-item">
                  <div className="booking-item__info">
                    <div className="booking-item__service">{b.service_title}</div>
                    <div className="booking-item__meta">
                      <span>📅 {new Date(b.scheduled_at).toLocaleString()}</span>
                      <span>⏱ {b.duration_minutes}min</span>
                      <span>💰 ${b.price}</span>
                      {isClient && <span>Provider: <strong>{b.provider_name}</strong></span>}
                      {isProvider && <span>Client: <strong>{b.client_name}</strong></span>}
                    </div>
                    {b.notes && <div className="booking-item__notes">"{b.notes}"</div>}
                  </div>
                  <div className="booking-item__actions">
                    <span className={`badge badge--${b.status}`}>{b.status}</span>
                    {isProvider && b.status === 'pending' && (
                      <button className="btn btn--primary btn--sm" onClick={() => updateStatus(b.id, 'confirmed')}>Confirm</button>
                    )}
                    {isProvider && b.status === 'confirmed' && (
                      <button className="btn btn--primary btn--sm" onClick={() => updateStatus(b.id, 'completed')}>Mark complete</button>
                    )}
                    {b.status !== 'cancelled' && b.status !== 'completed' && (
                      <button className="btn btn--ghost btn--sm" onClick={() => updateStatus(b.id, 'cancelled')}>Cancel</button>
                    )}
                    {isClient && b.status === 'pending' && (
                      <button className="btn btn--ghost btn--sm" onClick={() => deleteBooking(b.id)}>Delete</button>
                    )}
                    {isClient && b.status === 'completed' && (
                      <button className="btn btn--ghost btn--sm" onClick={() => setReviewModal(b.id)}>Leave review</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {reviewModal && (
        <div className="modal-overlay" onClick={() => setReviewModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Leave a review</h2>
            <div className="star-picker">
              {[1,2,3,4,5].map(n => (
                <button key={n} className={`star ${n <= reviewForm.rating ? 'star--active' : ''}`} onClick={() => setReviewForm(f => ({...f, rating: n}))}>★</button>
              ))}
            </div>
            <textarea className="form-input form-textarea" placeholder="Your comment (optional)" value={reviewForm.comment} onChange={e => setReviewForm(f => ({...f, comment: e.target.value}))} />
            <div style={{ display: 'flex', gap: '.75rem', marginTop: '.75rem' }}>
              <button className="btn btn--primary btn--md" onClick={submitReview}>Submit</button>
              <button className="btn btn--ghost btn--md" onClick={() => setReviewModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
