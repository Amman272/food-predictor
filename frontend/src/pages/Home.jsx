import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="page home-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span className="nav-icon">🍛</span>
          <span className="nav-title">Smart Canteen</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
            Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🤖 AI-Powered Prediction</div>
          <h1>
            Smart Canteen<br />
            <span className="gradient-text">Demand Predictor</span>
          </h1>
          <p className="hero-subtitle">
            Predict how many plates of food to prepare each day using Machine Learning.
            Reduce food waste, optimize resources, and keep your canteen running efficiently.
          </p>
          <div className="hero-buttons">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>
              Get Started →
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}>
              Learn More
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-value">10K+</span>
              <span className="stat-label">Data Points</span>
            </div>
            <div className="stat">
              <span className="stat-value">15</span>
              <span className="stat-label">Indian Dishes</span>
            </div>
            <div className="stat">
              <span className="stat-value">95%</span>
              <span className="stat-label">Accuracy</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card">
            <div className="card-header-mini">Today's Prediction</div>
            <div className="prediction-preview">
              <div className="preview-item">
                <span>🍚 Biryani (Lunch)</span>
                <span className="preview-value">185 plates</span>
              </div>
              <div className="preview-item">
                <span>🥘 Meals (Lunch)</span>
                <span className="preview-value">210 plates</span>
              </div>
              <div className="preview-item">
                <span>🫓 Dosa (Breakfast)</span>
                <span className="preview-value">145 plates</span>
              </div>
              <div className="preview-item">
                <span>🍛 Paneer (Dinner)</span>
                <span className="preview-value">120 plates</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <h2 className="section-title">Why Smart Canteen?</h2>
        <p className="section-subtitle">Leveraging AI to transform canteen management</p>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Demand Forecasting</h3>
            <p>Predict exactly how many plates to prepare for each meal using Random Forest ML models.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌤️</div>
            <h3>Weather-Aware</h3>
            <p>Factor in weather conditions and temperature to adjust predictions for rainy or sunny days.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎉</div>
            <h3>Event Detection</h3>
            <p>Automatically boost predictions during special events when demand spikes significantly.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">♻️</div>
            <h3>Reduce Waste</h3>
            <p>Minimize food waste by preparing the right quantity, saving costs and the environment.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Analytics Dashboard</h3>
            <p>Visualize trends by day, meal time, and food item with interactive charts.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🍛</div>
            <h3>Indian Cuisine Focus</h3>
            <p>Trained on 15 popular Indian dishes — Idli, Dosa, Biryani, Meals, Chapati, and more.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="how-section">
        <h2 className="section-title">How It Works</h2>
        <p className="section-subtitle">Three simple steps to smarter canteen management</p>
        <div className="steps-container">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Input Conditions</h3>
            <p>Select the day, meal time, food item, weather, temperature, and whether there's a special event.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>AI Predicts</h3>
            <p>Our Random Forest model analyzes 10,000+ historical data points to forecast demand.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Plan & Prepare</h3>
            <p>Get the predicted quantity and prepare exactly the right amount of food.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>Smart Canteen Demand Predictor • Built with ❤️ using React, FastAPI & Random Forest</p>
      </footer>
    </div>
  );
}

export default Home;
