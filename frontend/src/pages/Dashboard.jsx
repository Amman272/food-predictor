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

// ── Emoji maps ──────────────────────────────────────────────────
const DAY_EMOJI = {
  Monday: '📅', Tuesday: '🔥', Wednesday: '💪', Thursday: '⭐',
  Friday: '🎉', Saturday: '🌟', Sunday: '☀️'
};
const MEAL_EMOJI = { Breakfast: '🌅', Lunch: '☀️', Dinner: '🌙' };
const FOOD_EMOJI = {
  'Idli': '🫓', 'Dosa': '🥞', 'Vada': '🍩', 'Poha': '🍚', 'Upma': '🥣',
  'Meals': '🍽️', 'Biryani': '🍚', 'Curd Rice': '🥛', 'Sambar Rice': '🍛',
  'Chapati': '🫓', 'Parotta': '🥙', 'Fried Rice': '🍳',
  'Paneer Butter Masala': '🧈', 'Chicken Curry': '🍗', 'Pongal': '🍲'
};
const WEATHER_EMOJI = { Sunny: '☀️', Rainy: '🌧️', Cloudy: '☁️' };
const EVENT_EMOJI = { 0: '❌ No', 1: '🎊 Yes' };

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

  // All-foods state
  const [bulkForm, setBulkForm] = useState({
    day: 'Monday',
    meal_time: 'Lunch',
    weather: 'Sunny',
    temp: 30,
    event: 0,
  });
  const [allFoodsPrediction, setAllFoodsPrediction] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);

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

  const handlePredictAll = async (e) => {
    e.preventDefault();
    setBulkLoading(true);
    setAllFoodsPrediction(null);
    try {
      const res = await axios.post(`${API}/predict-all`, bulkForm);
      setAllFoodsPrediction(res.data.predictions);
    } catch (err) {
      console.error('Bulk prediction error:', err);
      alert('Prediction failed. Is the backend running?');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'temp' ? parseFloat(value) : name === 'event' ? parseInt(value) : value,
    }));
  };

  const handleBulkChange = (e) => {
    const { name, value } = e.target;
    setBulkForm((prev) => ({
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
    labels: trends.labels.map(d => `${DAY_EMOJI[d]} ${d}`),
    datasets: [{
      label: 'Avg. Quantity Sold',
      data: trends.values,
      backgroundColor: orangePalette.slice(0, trends.labels.length),
      borderRadius: 8,
      borderSkipped: false,
    }],
  } : null;

  const popularChartData = popular ? {
    labels: popular.labels.map(f => `${FOOD_EMOJI[f] || '🍽️'} ${f}`),
    datasets: [{
      label: 'Total Quantity Sold',
      data: popular.values,
      backgroundColor: orangePalette.slice(0, popular.labels.length),
      borderRadius: 6,
      borderSkipped: false,
    }],
  } : null;

  const mealChartData = mealComp ? {
    labels: mealComp.labels.map(m => `${MEAL_EMOJI[m] || ''} ${m}`),
    datasets: [{
      data: mealComp.values,
      backgroundColor: ['#FF6B35', '#E85D04', '#FFB347'],
      borderWidth: 3,
      borderColor: '#fff',
    }],
  } : null;

  const filteredAllFoods = allFoodsPrediction
    ? allFoodsPrediction.filter(p => p.food_item !== 'Meals')
    : null;

  const allFoodsChartData = filteredAllFoods ? {
    labels: filteredAllFoods.map(p => `${FOOD_EMOJI[p.food_item] || '🍽️'} ${p.food_item}`),
    datasets: [{
      label: 'Predicted Plates',
      data: filteredAllFoods.map(p => p.predicted_quantity),
      backgroundColor: orangePalette.slice(0, filteredAllFoods.length),
      borderRadius: 8,
      borderSkipped: false,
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
    layout: {
      padding: { right: 40 } // extra space for labels
    },
    scales: {
      x: {
        grid: { color: '#f0f0f0' },
        ticks: { color: '#666', font: { size: 12 } },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#444', font: { size: 13, weight: '600' } },
      },
    },
  };

  const dataLabelPlugin = {
    id: 'dataLabelPlugin',
    afterDatasetsDraw(chart) {
      const { ctx, data } = chart;
      ctx.save();
      chart.getDatasetMeta(0).data.forEach((datapoint, index) => {
        const value = data.datasets[0].data[index];
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.fillStyle = '#444';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(value, datapoint.x + 10, datapoint.y);
      });
      ctx.restore();
    }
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
                  <label htmlFor="day">📅 Day</label>
                  <select id="day" name="day" value={form.day} onChange={handleChange}>
                    {DAYS.map((d) => <option key={d} value={d}>{DAY_EMOJI[d]} {d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="meal_time">🍽️ Meal Time</label>
                  <select id="meal_time" name="meal_time" value={form.meal_time} onChange={handleChange}>
                    {MEAL_TIMES.map((m) => <option key={m} value={m}>{MEAL_EMOJI[m]} {m}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="food_item">🍛 Food Item</label>
                  <select id="food_item" name="food_item" value={form.food_item} onChange={handleChange}>
                    {FOOD_ITEMS.map((f) => <option key={f} value={f}>{FOOD_EMOJI[f]} {f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="weather">🌤️ Weather</label>
                  <select id="weather" name="weather" value={form.weather} onChange={handleChange}>
                    {WEATHERS.map((w) => <option key={w} value={w}>{WEATHER_EMOJI[w]} {w}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="temp">🌡️ Temperature: <span className="temp-value">{form.temp}°C</span></label>
                  <div className="slider-container">
                    <span className="slider-label">20°</span>
                    <input
                      id="temp"
                      type="range"
                      name="temp"
                      className="temp-slider"
                      value={form.temp}
                      onChange={handleChange}
                      min={20}
                      max={45}
                      step={0.5}
                    />
                    <span className="slider-label">45°</span>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="event">🎊 Special Event</label>
                  <select id="event" name="event" value={form.event} onChange={handleChange}>
                    <option value={0}>{EVENT_EMOJI[0]}</option>
                    <option value={1}>{EVENT_EMOJI[1]}</option>
                  </select>
                </div>
              </div>
              <button type="submit" className={`btn btn-primary btn-block ${loading ? 'btn-loading' : ''}`} disabled={loading}>
                {loading ? <span className="spinner"></span> : '🔮 Predict Quantity →'}
              </button>
            </form>
          </div>

          <div className="predict-result-card">
            {prediction !== null ? (
              <div className="result-display animate-in">
                <div className="result-icon">{FOOD_EMOJI[form.food_item] || '🍽️'}</div>
                <div className="result-qty">{prediction}</div>
                <div className="result-label">plates to prepare</div>
                <div className="result-details">
                  <span>{FOOD_EMOJI[form.food_item]} {form.food_item}</span>
                  <span>•</span>
                  <span>{MEAL_EMOJI[form.meal_time]} {form.meal_time}</span>
                  <span>•</span>
                  <span>{DAY_EMOJI[form.day]} {form.day}</span>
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

        {/* ── All Foods Demand Section ──────────────────────────── */}
        <section className="all-foods-section">
          <div className="all-foods-card">
            <h2>📊 All Foods Demand Forecast</h2>
            <p className="card-desc">See predicted demand for all 15 items at once for a specific scenario</p>
            <form className="all-foods-form" onSubmit={handlePredictAll}>
              <div className="form-row-inline">
                <div className="form-group-mini">
                  <label>📅 Day</label>
                  <select name="day" value={bulkForm.day} onChange={handleBulkChange}>
                    {DAYS.map((d) => <option key={d} value={d}>{DAY_EMOJI[d]} {d}</option>)}
                  </select>
                </div>
                <div className="form-group-mini">
                  <label>🍽️ Meal</label>
                  <select name="meal_time" value={bulkForm.meal_time} onChange={handleBulkChange}>
                    {MEAL_TIMES.map((m) => <option key={m} value={m}>{MEAL_EMOJI[m]} {m}</option>)}
                  </select>
                </div>
                <div className="form-group-mini">
                  <label>🌤️ Weather</label>
                  <select name="weather" value={bulkForm.weather} onChange={handleBulkChange}>
                    {WEATHERS.map((w) => <option key={w} value={w}>{WEATHER_EMOJI[w]} {w}</option>)}
                  </select>
                </div>
                <div className="form-group-mini">
                  <label>🌡️ {bulkForm.temp}°C</label>
                  <input
                    type="range"
                    name="temp"
                    className="temp-slider"
                    value={bulkForm.temp}
                    onChange={handleBulkChange}
                    min={20}
                    max={45}
                    step={0.5}
                  />
                </div>
                <div className="form-group-mini">
                  <label>🎊 Event</label>
                  <select name="event" value={bulkForm.event} onChange={handleBulkChange}>
                    <option value={0}>❌ No</option>
                    <option value={1}>🎊 Yes</option>
                  </select>
                </div>
                <button type="submit" className={`btn btn-primary btn-predict-all ${bulkLoading ? 'btn-loading' : ''}`} disabled={bulkLoading}>
                  {bulkLoading ? <span className="spinner"></span> : '⚡ Predict All'}
                </button>
              </div>
            </form>

            {allFoodsChartData && (
              <div className="all-foods-chart-wrapper animate-in">
                <div className="chart-container chart-extra-tall">
                  <Bar data={allFoodsChartData} options={horizontalBarOptions} plugins={[dataLabelPlugin]} />
                </div>
              </div>
            )}

            {!allFoodsPrediction && (
              <div className="all-foods-placeholder">
                <span>🍛</span>
                <p>Select conditions above and click <strong>Predict All</strong> to see demand for every food item</p>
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
              {popularChartData ? <Bar data={popularChartData} options={horizontalBarOptions} plugins={[dataLabelPlugin]} /> : <p>Loading...</p>}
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
