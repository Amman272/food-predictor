import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    // Fake login — just simulate a delay
    setTimeout(() => {
      setLoading(false);
      navigate('/dashboard');
    }, 1200);
  };

  return (
    <div className="page login-page">
      <div className="login-container">
        <div className="login-left">
          <div className="login-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <span className="nav-icon">🍛</span>
            <span className="nav-title">Smart Canteen</span>
          </div>
          <h1>Welcome Back</h1>
          <p className="login-subtitle">
            Sign in to access the demand prediction dashboard and analytics.
          </p>

          <form className="login-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {error && <div className="form-error">{error}</div>}

            <button
              type="submit"
              className={`btn btn-primary btn-block ${loading ? 'btn-loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <span className="spinner"></span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="login-hint">
            💡 This is a demo — use any username and password to continue.
          </p>
        </div>

        <div className="login-right">
          <div className="login-illustration">
            <div className="floating-card card-1">
              <span>📊</span>
              <p>Demand Analytics</p>
            </div>
            <div className="floating-card card-2">
              <span>🤖</span>
              <p>ML Predictions</p>
            </div>
            <div className="floating-card card-3">
              <span>🍛</span>
              <p>15 Indian Dishes</p>
            </div>
            <div className="floating-card card-4">
              <span>♻️</span>
              <p>Zero Waste</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
