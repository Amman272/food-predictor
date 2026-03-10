import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const API = 'http://localhost:8000';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TIMES = ['Breakfast', 'Lunch', 'Dinner'];
const FOOD_ITEMS = [
  'Idli', 'Dosa', 'Vada', 'Poha', 'Upma', 'Meals', 'Biryani',
  'Curd Rice', 'Sambar Rice', 'Chapati', 'Parotta', 'Fried Rice',
  'Paneer Butter Masala', 'Chicken Curry', 'Pongal'
];
const WEATHERS = ['Sunny', 'Rainy', 'Cloudy'];

function Dashboard() {
  const navigate = useNavigate();

  // Form state
  const [form, setForm] = useState({
    day: 'Monday',
    meal_time: 'Lunch',
    food_item: 'Biryani',
    weather: 'Sunny',
    temp: 30,
    event: 0,
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  // Chart data
  const [trends, setTrends] = useState(null);
  const [popular, setPopular] = useState(null);
  const [mealComp, setMealComp] = useState(null);

  useEffect(() => {
    fetchChartData();
  }, []);

  const fetchChartData = async () => {
    try {
      const [t, p, m] = await Promise.all([
        axios.get(`${API}/trends`),
        axios.get(`${API}/popular`),
        axios.get(`${API}/meal-comparison`),
      ]);
      setTrends(t.data);
      setPopular(p.data);
      setMealComp(m.data);
    } catch (err) {
      console.error('Failed to fetch chart data:', err);
    }
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);
    try {
      const res = await axios.post(`${API}/predict`, form);
      setPrediction(res.data.predicted_quantity);
    } catch (err) {
      console.error('Prediction error:', err);
      alert('Prediction failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'temp' ? parseFloat(value) : name === 'event' ? parseInt(value) : value,
    }));
  };

  // Chart configs
  const orangePalette = [
    '#FF6B35', '#FF8C42', '#FFB347', '#E85D04', '#DC2F02',
    '#D00000', '#9D0208', '#F48C06', '#FFBA08', '#FAA307',
    '#F4845F', '#F7B267', '#F25C54', '#F27059', '#FF9770'
  ];

  const trendChartData = trends ? {
    labels: trends.labels,
    datasets: [{
      label: 'Avg. Quantity Sold',
      data: trends.values,
      backgroundColor: orangePalette.slice(0, trends.labels.length),
      borderRadius: 8,
      borderSkipped: false,
    }],
  } : null;

  const popularChartData = popular ? {
    labels: popular.labels,
    datasets: [{
      label: 'Total Quantity Sold',
      data: popular.values,
      backgroundColor: orangePalette.slice(0, popular.labels.length),
      borderRadius: 6,
      borderSkipped: false,
    }],
  } : null;

  const mealChartData = mealComp ? {
    labels: mealComp.labels,
    datasets: [{
      data: mealComp.values,
      backgroundColor: ['#FF6B35', '#E85D04', '#FFB347'],
      borderWidth: 3,
      borderColor: '#fff',
    }],
  } : null;

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#fff',
        bodyColor: '#fff',
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#666', font: { size: 12 } },
      },
      y: {
        grid: { color: '#f0f0f0' },
        ticks: { color: '#666', font: { size: 12 } },
      },
    },
  };

  const horizontalBarOptions = {
    ...barOptions,
    indexAxis: 'y',
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#444', font: { size: 13 }, padding: 16 },
      },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#fff',
        bodyColor: '#fff',
        cornerRadius: 8,
        padding: 12,
      },
    },
  };

  return (
    <div className="page dashboard-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="nav-icon">🍛</span>
          <span className="nav-title">Smart Canteen</span>
        </div>
        <div className="nav-links">
          <span className="nav-user">👤 Manager</span>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/')}>
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        {/* Prediction Section */}
        <section className="predict-section">
          <div className="predict-form-card">
            <h2>🔮 Predict Demand</h2>
            <p className="card-desc">Enter conditions to predict how many plates to prepare</p>
            <form onSubmit={handlePredict}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="day">Day</label>
                  <select id="day" name="day" value={form.day} onChange={handleChange}>
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="meal_time">Meal Time</label>
                  <select id="meal_time" name="meal_time" value={form.meal_time} onChange={handleChange}>
                    {MEAL_TIMES.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="food_item">Food Item</label>
                  <select id="food_item" name="food_item" value={form.food_item} onChange={handleChange}>
                    {FOOD_ITEMS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="weather">Weather</label>
                  <select id="weather" name="weather" value={form.weather} onChange={handleChange}>
                    {WEATHERS.map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="temp">Temperature (°C)</label>
                  <input
                    id="temp"
                    type="number"
                    name="temp"
                    value={form.temp}
                    onChange={handleChange}
                    min={0}
                    max={50}
                    step={0.5}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="event">Special Event</label>
                  <select id="event" name="event" value={form.event} onChange={handleChange}>
                    <option value={0}>No</option>
                    <option value={1}>Yes</option>
                  </select>
                </div>
              </div>
              <button type="submit" className={`btn btn-primary btn-block ${loading ? 'btn-loading' : ''}`} disabled={loading}>
                {loading ? <span className="spinner"></span> : 'Predict Quantity →'}
              </button>
            </form>
          </div>

          <div className="predict-result-card">
            {prediction !== null ? (
              <div className="result-display animate-in">
                <div className="result-icon">🍽️</div>
                <div className="result-qty">{prediction}</div>
                <div className="result-label">plates to prepare</div>
                <div className="result-details">
                  <span>{form.food_item}</span>
                  <span>•</span>
                  <span>{form.meal_time}</span>
                  <span>•</span>
                  <span>{form.day}</span>
                </div>
              </div>
            ) : (
              <div className="result-placeholder">
                <div className="placeholder-icon">📋</div>
                <p>Fill in the form and click <strong>Predict</strong> to see the estimated demand.</p>
              </div>
            )}
          </div>
        </section>

        {/* Charts Section */}
        <section className="charts-section">
          <div className="chart-card">
            <h3>📅 Demand Trends by Day</h3>
            <div className="chart-container">
              {trendChartData ? <Bar data={trendChartData} options={barOptions} /> : <p>Loading...</p>}
            </div>
          </div>
          <div className="chart-card">
            <h3>🏆 Most Popular Items</h3>
            <div className="chart-container chart-tall">
              {popularChartData ? <Bar data={popularChartData} options={horizontalBarOptions} /> : <p>Loading...</p>}
            </div>
          </div>
          <div className="chart-card">
            <h3>🍽️ Demand by Meal Time</h3>
            <div className="chart-container">
              {mealChartData ? <Doughnut data={mealChartData} options={doughnutOptions} /> : <p>Loading...</p>}
            </div>
          </div>
        </section>

        {/* Algorithm Explanation */}
        <section className="algo-section">
          <div className="algo-card">
            <h2>🌲 How Random Forest Works</h2>
            <div className="algo-content">
              <div className="algo-text">
                <p>
                  <strong>Random Forest</strong> is an ensemble machine learning algorithm that builds
                  <strong> multiple decision trees</strong> from random subsets of the training data.
                </p>
                <div className="algo-steps">
                  <div className="algo-step">
                    <div className="algo-step-num">1</div>
                    <div>
                      <strong>Bootstrap Sampling</strong> — Random subsets of the 10,000+ data points are
                      drawn (with replacement) to create diverse training sets.
                    </div>
                  </div>
                  <div className="algo-step">
                    <div className="algo-step-num">2</div>
                    <div>
                      <strong>Tree Building</strong> — Each subset trains an independent decision tree using
                      random feature subsets, ensuring diversity among trees.
                    </div>
                  </div>
                  <div className="algo-step">
                    <div className="algo-step-num">3</div>
                    <div>
                      <strong>Aggregation</strong> — For regression, all tree predictions are <strong>averaged</strong> to
                      produce the final demand estimate, reducing overfitting and variance.
                    </div>
                  </div>
                </div>
                <p className="algo-benefit">
                  ✅ This approach gives us <strong>stable, accurate predictions</strong> that are robust
                  against noise in the data — perfect for fluctuating canteen demand.
                </p>
              </div>
              <div className="algo-visual">
                <div className="tree-diagram">
                  <div className="tree-root">🌳 Forest (200 Trees)</div>
                  <div className="tree-branches">
                    <div className="tree-node">🌿 Tree 1<br /><small>Pred: 142</small></div>
                    <div className="tree-node">🌿 Tree 2<br /><small>Pred: 156</small></div>
                    <div className="tree-node">🌿 Tree 3<br /><small>Pred: 138</small></div>
                    <div className="tree-node tree-more">... 197 more</div>
                  </div>
                  <div className="tree-result">📊 Average → <strong>145 plates</strong></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>Smart Canteen Demand Predictor • Built with ❤️ using React, FastAPI & Random Forest</p>
      </footer>
    </div>
  );
}

export default Dashboard;
