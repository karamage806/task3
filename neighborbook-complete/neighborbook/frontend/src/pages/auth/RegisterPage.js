import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import FormField, { Input, Select } from '../../components/ui/FormField';
import './Auth.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) return setErrors(e2);
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const set = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}));

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Create account</h1>
        <p className="auth-sub">Join your local NeighborBook community</p>
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <FormField label="Full name" error={errors.name}>
            <Input type="text" placeholder="Jane Smith" value={form.name} onChange={set('name')} />
          </FormField>
          <FormField label="Email" error={errors.email}>
            <Input type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
          </FormField>
          <FormField label="Password" error={errors.password} hint="At least 6 characters">
            <Input type="password" placeholder="••••••••" value={form.password} onChange={set('password')} />
          </FormField>
          <FormField label="I want to…">
            <Select value={form.role} onChange={set('role')}>
              <option value="client">Book services (client)</option>
              <option value="provider">Offer services (provider)</option>
            </Select>
          </FormField>
          <button type="submit" className="btn btn--primary btn--md btn--full" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  );
}
