import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Services.css';

export default function ServiceDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/services/${id}`),
      api.get(`/reviews/service/${id}`),
    ]).then(([s, r]) => { setService(s.data); setReviews(r.data); })
      .catch(() => toast.error('Service not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login', { state: { from: `/services/${id}` } });
    if (!scheduledAt) return toast.error('Pick a date and time');
    setBooking(true);
    try {
      await api.post('/bookings', { service_id: id, scheduled_at: scheduledAt, notes });
      toast.success('Booking requested!');
      navigate('/bookings');
    } catch (err) { toast.error(err.response?.data?.message || 'Booking failed'); }
    finally { setBooking(false); }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading…</div>;
  if (!service) return <div className="container" style={{ padding: '4rem 0' }}>Service not found.</div>;

  const BASE = process.env.REACT_APP_API_URL?.replace('/api', '');

  return (
    <div className="detail-page">
      <div className="container">
        <div className="detail-grid">
          <div className="detail-main">
            {service.image && <img src={`${BASE}${service.image}`} alt={service.title} className="detail-img" />}
            <span className="service-card__cat">{service.category}</span>
            <h1 className="detail-title">{service.title}</h1>
            <div className="detail-meta">
              <span>⏱ {service.duration_minutes} min</span>
              <span>⭐ {Number(service.avg_rating).toFixed(1)} ({service.review_count} reviews)</span>
            </div>
            <p className="detail-desc">{service.description}</p>

            <div className="detail-provider">
              <div className="avatar avatar--md">{service.provider_avatar ? <img src={`${BASE}${service.provider_avatar}`} alt={service.provider_name} /> : service.provider_name?.[0]}</div>
              <div>
                <strong>{service.provider_name}</strong>
                {service.provider_location && <p style={{ fontSize: '.85rem', color: 'var(--text-muted)' }}>📍 {service.provider_location}</p>}
                {service.provider_bio && <p style={{ fontSize: '.85rem', marginTop: '.25rem' }}>{service.provider_bio}</p>}
              </div>
            </div>

            {reviews.length > 0 && (
              <div className="detail-reviews">
                <h2>Reviews</h2>
                {reviews.map(r => (
                  <div key={r.id} className="review-card">
                    <div className="review-header">
                      <div className="avatar avatar--sm">{r.reviewer_avatar ? <img src={`${BASE}${r.reviewer_avatar}`} alt={r.reviewer_name} /> : r.reviewer_name?.[0]}</div>
                      <strong>{r.reviewer_name}</strong>
                      <span style={{ color: 'var(--amber-400)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    </div>
                    {r.comment && <p>{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="detail-aside">
            <div className="booking-card">
              <div className="booking-card__price">${service.price} <span>/ session</span></div>
              {user?.id === service.provider_id ? (
                <Link to={`/services/${id}/edit`} className="btn btn--ghost btn--md btn--full">Edit your listing</Link>
              ) : (
                <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                  <label style={{ fontSize: '.875rem', fontWeight: 500 }}>Pick a date & time</label>
                  <input type="datetime-local" className="form-input" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} min={new Date().toISOString().slice(0, 16)} />
                  <textarea className="form-input form-textarea" placeholder="Any notes for the provider? (optional)" value={notes} onChange={e => setNotes(e.target.value)} style={{ minHeight: 70 }} />
                  <button type="submit" className="btn btn--primary btn--md btn--full" disabled={booking}>{booking ? 'Requesting…' : 'Request booking'}</button>
                  {!user && <p style={{ fontSize: '.8rem', textAlign: 'center', color: 'var(--text-muted)' }}>You'll be asked to log in</p>}
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
