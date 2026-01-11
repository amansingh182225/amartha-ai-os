import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HealthOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    report_text: '',
    age: '',
    weight: '',
    height: '',
    gender: 'male',
    medical_conditions: ''
  });
  const [uploadedFile, setUploadedFile] = useState(null);
  const [feedback, setFeedback] = useState({ rating: 0, comment: '' });
  const [showFeedback, setShowFeedback] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/healthos/analyze`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
      setShowFeedback(true);
    } catch (err) {
      alert(err.response?.data?.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API}/feedback/submit`,
        { module: 'healthos', ...feedback },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Feedback submitted! Thank you!');
      setShowFeedback(false);
    } catch (err) {
      alert('Feedback submission failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-pink-900 to-purple-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 text-white hover:opacity-80" data-testid="healthos-back-btn">
            <span>←</span>
            <div className="flex items-center space-x-2">
              <div className="text-3xl">🏥</div>
              <span className="text-xl font-bold">HealthOS</span>
            </div>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4" data-testid="healthos-title">AI Health Analysis</h1>
          <p className="text-gray-300 mb-8">Upload your health report and get personalized diet & recovery plan</p>

          {/* Input Form */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white mb-2">Health Report / Lab Results</label>
                <div className="mb-3">
                  <label className="px-4 py-2 bg-white/20 rounded-lg text-white cursor-pointer hover:bg-white/30 transition inline-block">
                    📎 Upload Report (PDF/Image)
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setUploadedFile(file);
                          setFormData({...formData, report_text: `Uploaded: ${file.name}. Will be processed by AI.`});
                        }
                      }}
                      className="hidden"
                      data-testid="healthos-file-input"
                    />
                  </label>
                  {uploadedFile && (
                    <span className="ml-3 text-green-300">✓ {uploadedFile.name}</span>
                  )}
                </div>
                <textarea
                  required
                  value={formData.report_text}
                  onChange={(e) => setFormData({ ...formData, report_text: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 h-32"
                  placeholder="Paste your health report, blood test results, or describe your symptoms..."
                  data-testid="healthos-report-input"
                />
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white mb-2">Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                    placeholder="25"
                    data-testid="healthos-age-input"
                  />
                </div>
                <div>
                  <label className="block text-white mb-2">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                    data-testid="healthos-gender-select"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white mb-2">Weight (kg)</label>
                  <input
                    type="text"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                    placeholder="70"
                    data-testid="healthos-weight-input"
                  />
                </div>
                <div>
                  <label className="block text-white mb-2">Height (cm)</label>
                  <input
                    type="text"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                    placeholder="170"
                    data-testid="healthos-height-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white mb-2">Medical Conditions (Optional)</label>
                <input
                  type="text"
                  value={formData.medical_conditions}
                  onChange={(e) => setFormData({ ...formData, medical_conditions: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  placeholder="Diabetes, Hypertension, etc."
                  data-testid="healthos-conditions-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-pink-500 to-red-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                data-testid="healthos-analyze-btn"
              >
                {loading ? '🧠 AI Analyzing...' : '🏥 Analyze Health Report'}
              </button>
            </form>
          </div>

          {/* Results */}
          {result && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8" data-testid="healthos-results">
              {result.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial Mode: Showing 25% output. Upgrade for complete 7-day plan!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">📊 Health Analysis Results</h2>
              
              {result.data.risk_score && (
                <div className="mb-6">
                  <p className="text-white mb-2">Health Risk Score</p>
                  <div className="flex items-center space-x-4">
                    <div className="flex-1 h-4 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${result.data.risk_score < 30 ? 'bg-green-500' : result.data.risk_score < 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${result.data.risk_score}%` }}
                      />
                    </div>
                    <span className="text-2xl font-bold text-white">{result.data.risk_score}</span>
                  </div>
                </div>
              )}

              {result.data.diet_plan && result.data.diet_plan.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-4">🍽️ Diet Plan</h3>
                  <div className="space-y-4">
                    {result.data.diet_plan.map((day, idx) => (
                      <div key={idx} className="bg-white/10 rounded-lg p-4">
                        <p className="text-white font-semibold mb-2">{day.day}</p>
                        <div className="grid md:grid-cols-3 gap-4 text-sm">
                          {day.breakfast && (
                            <div>
                              <p className="text-gray-300">Breakfast ({day.breakfast.time})</p>
                              <p className="text-white">{day.breakfast.meal}</p>
                            </div>
                          )}
                          {day.lunch && (
                            <div>
                              <p className="text-gray-300">Lunch ({day.lunch.time})</p>
                              <p className="text-white">{day.lunch.meal}</p>
                            </div>
                          )}
                          {day.dinner && (
                            <div>
                              <p className="text-gray-300">Dinner ({day.dinner.time})</p>
                              <p className="text-white">{day.dinner.meal}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.data.exercise_plan && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">🏃 Exercise Plan</h3>
                  <p className="text-gray-300">{result.data.exercise_plan}</p>
                </div>
              )}

              {result.data.warnings && result.data.warnings.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">⚠️ Important Warnings</h3>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    {result.data.warnings.map((warning, idx) => (
                      <li key={idx}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Feedback Widget */}
          {showFeedback && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              <h3 className="text-xl font-bold text-white mb-4">💬 How was the analysis?</h3>
              <div className="flex space-x-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setFeedback({ ...feedback, rating: star })}
                    className={`text-3xl ${feedback.rating >= star ? 'text-yellow-400' : 'text-gray-500'}`}
                    data-testid={`healthos-rating-${star}`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              <textarea
                value={feedback.comment}
                onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 h-24 mb-4"
                placeholder="Your feedback helps us improve..."
                data-testid="healthos-feedback-comment"
              />
              <button
                onClick={submitFeedback}
                className="px-6 py-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg text-white hover:opacity-90"
                data-testid="healthos-feedback-submit"
              >
                Submit Feedback
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HealthOS;