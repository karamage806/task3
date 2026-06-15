import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import FormField, { Input, Textarea, Select } from '../../components/ui/FormField';
import './Services.css';

const CATEGORIES = ['Gardening','Tutoring','Cooking','Repairs','Pet care','Cleaning','Fitness','Music'];

export default function EditServicePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/services/${id}`).then(({ data }) => setForm({
      title: data.title, description: data.description,
      category: data.category, price: data.price,
      duration_minutes: data.duration_minutes, is_active: data.is_active,
    }));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);
      await api.put(`/services/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Service updated!');
      navigate(`/services/${id}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setLoading(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this service? This cannot be undone.')) return;
    try {
      await api.delete(`/services/${id}`);
      toast.success('Service deleted');
      navigate('/dashboard');
    } catch { toast.error('Delete failed'); }
  };

  if (!form) return <div className="container" style={{ padding: '3rem 0' }}>Loading…</div>;
  const set = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}));

  return (
    <div className="form-page">
      <div className="container">
        <h1 className="form-page__title">Edit service</h1>
        <form onSubmit={handleSubmit} className="form-card">
          <FormField label="Title"><Input value={form.title} onChange={set('title')} /></FormField>
          <FormField label="Description"><Textarea value={form.description} onChange={set('description')} style={{ minHeight: 120 }} /></FormField>
          <div className="form-row">
            <FormField label="Category">
              <Select value={form.category} onChange={set('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</Select>
            </FormField>
            <FormField label="Price ($)"><Input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} /></FormField>
            <FormField label="Duration (min)"><Input type="number" min="15" value={form.duration_minutes} onChange={set('duration_minutes')} /></FormField>
          </div>
          <FormField label="New image (optional)">
            <input type="file" accept="image/*" className="form-input" onChange={e => setImage(e.target.files[0])} />
          </FormField>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn--primary btn--md" disabled={loading}>{loading ? 'Saving…' : 'Save changes'}</button>
            <button type="button" className="btn btn--danger btn--md" onClick={handleDelete}>Delete service</button>
          </div>
        </form>
      </div>
    </div>
  );
}
