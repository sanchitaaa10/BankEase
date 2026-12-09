import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Profile() {
  const { refreshUser, addToast } = useAuth();
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await authService.getProfile();
        if (active) {
          setProfile(res.profile);
          setFullName(res.profile.fullName);
          setPhone(res.profile.phone);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load profile.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }

    setSaving(true);
    try {
      const res = await authService.updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      setProfile((prev) => ({ ...prev, ...res.profile }));
      setSuccessMsg('Your profile information has been updated.');
      addToast('Profile updated successfully.', 'success');
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page-fade" style={{ maxWidth: 620 }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ fontSize: 18 }}>
              Personal Profile
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Update your permitted contact details.
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success">
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="profile-name">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="profile-email">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              className="form-input"
              value={profile?.email || ''}
              disabled
              style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
            />
            <span className="form-hint">Email address cannot be changed directly.</span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="profile-phone">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          {profile?.accountNumber && (
            <div className="form-group">
              <label className="form-label" htmlFor="profile-account">
                Account Number
              </label>
              <input
                id="profile-account"
                type="text"
                className="form-input mono-text"
                value={profile.accountNumber}
                disabled
                style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
