import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import FormField, { Input } from '../../components/ui/FormField';
import './Auth.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Enter your email');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch { toast.error('Something went wrong'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Reset password</h1>
        {sent ? (
          <div className="auth-success">
            <p>✅ If that email exists, a reset link has been sent. Check your inbox.</p>
            <Link to="/login" className="btn btn--ghost btn--sm" style={{marginTop:'1rem'}}>Back to login</Link>
          </div>
        ) : (
          <>
            <p className="auth-sub">Enter your email and we'll send you a reset link.</p>
            <form onSubmit={handleSubmit} className="auth-form">
              <FormField label="Email">
                <Input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
              </FormField>
              <button type="submit" className="btn btn--primary btn--md btn--full" disabled={loading}>{loading ? 'Sending…' : 'Send reset link'}</button>
            </form>
            <p className="auth-switch"><Link to="/login">Back to login</Link></p>
          </>
        )}
      </div>
    </div>
  );
}
