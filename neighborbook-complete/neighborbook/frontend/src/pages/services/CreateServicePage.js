import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import FormField, { Input, Textarea, Select } from '../../components/ui/FormField';
import './Services.css';

const CATEGORIES = ['Gardening','Tutoring','Cooking','Repairs','Pet care','Cleaning','Fitness','Music'];

export default function CreateServicePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: 'Gardening', price: '', duration_minutes: '60' });
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.price || isNaN(form.price) || Number(form.price) < 0) e.price = 'Enter a valid price';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) return setErrors(e2);
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);
      const { data } = await api.post('/services', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Service listed!');
      navigate(`/services/${data.id}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create service'); }
    finally { setLoading(false); }
  };

  const set = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}));

  return (
    <div className="form-page">
      <div className="container">
        <h1 className="form-page__title">List a new service</h1>
        <form onSubmit={handleSubmit} className="form-card" noValidate>
          <FormField label="Title" error={errors.title}>
            <Input placeholder="e.g. Weekend garden tidying" value={form.title} onChange={set('title')} />
          </FormField>
          <FormField label="Description" error={errors.description}>
            <Textarea placeholder="Describe what you offer, your experience, what clients can expect…" value={form.description} onChange={set('description')} style={{ minHeight: 120 }} />
          </FormField>
          <div className="form-row">
            <FormField label="Category">
              <Select value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </Select>
            </FormField>
            <FormField label="Price ($)" error={errors.price}>
              <Input type="number" placeholder="25.00" min="0" step="0.01" value={form.price} onChange={set('price')} />
            </FormField>
            <FormField label="Duration (minutes)">
              <Input type="number" placeholder="60" min="15" value={form.duration_minutes} onChange={set('duration_minutes')} />
            </FormField>
          </div>
          <FormField label="Service image (optional)">
            <input type="file" accept="image/*" className="form-input" onChange={e => setImage(e.target.files[0])} />
          </FormField>
          <button type="submit" className="btn btn--primary btn--md" disabled={loading}>{loading ? 'Saving…' : 'Publish service'}</button>
        </form>
      </div>
    </div>
  );
}
