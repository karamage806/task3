import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import FormField, { Input, Textarea } from '../components/ui/FormField';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', location: user?.location || '' });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const BASE = process.env.REACT_APP_API_URL?.replace('/api', '');

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('bio', form.bio);
      fd.append('location', form.location);
      if (avatar) fd.append('avatar', avatar);
      await api.put('/auth/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="profile-page">
      <div className="container">
        <h1 className="profile-title">My Profile</h1>

        <div className="profile-grid">
          {/* Avatar & info */}
          <div className="profile-card">
            <div className="profile-avatar-wrap">
              <div className="avatar avatar--lg profile-avatar">
                {preview || user?.avatar
                  ? <img src={preview || `${BASE}${user.avatar}`} alt="avatar" />
                  : user?.name?.[0]
                }
              </div>
              <label className="avatar-upload-label">
                Change photo
                <input type="file" accept="image/*" hidden onChange={handleAvatarChange} />
              </label>
            </div>
            <div className="profile-role-badge">{user?.role}</div>
          </div>

          {/* Edit form */}
          <form className="profile-form" onSubmit={handleProfileSave} noValidate>
            <FormField label="Full name">
              <Input value={form.name} onChange={set('name')} />
            </FormField>
            <FormField label="Location" hint="e.g. Kigali, Rwanda">
              <Input placeholder="Your neighbourhood or city" value={form.location} onChange={set('location')} />
            </FormField>
            <FormField label="Bio" hint="Tell neighbours a bit about yourself">
              <Textarea placeholder="I love gardening and have 5 years of experience…" value={form.bio} onChange={set('bio')} />
            </FormField>
            <button type="submit" className="btn btn--primary btn--md" disabled={loading}>
              {loading ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
