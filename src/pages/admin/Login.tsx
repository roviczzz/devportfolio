import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../utils/supabase';
import { FadeInUp } from '../../components/admin/Animations';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="admin-login-wrapper">
      <FadeInUp>
        <div className="admin-login-card">
          <h1>Admin</h1>
          <p className="admin-login-subtitle">Sign in to manage your portfolio</p>

          <form onSubmit={handleLogin}>
            {error && <div className="admin-alert-error">{error}</div>}

            <div style={{ marginBottom: '1rem' }}>
              <label className="admin-label">Email</label>
              <input
                className="admin-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="admin-label">Password</label>
              <input
                className="admin-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="admin-btn admin-btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.65rem 1rem' }}>
              Sign In
            </button>
          </form>

          <div className="admin-login-back">
            <a href="/">&larr; Back to portfolio</a>
          </div>
        </div>
      </FadeInUp>
    </div>
  );
}
